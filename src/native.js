import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const isNative = Capacitor.isNativePlatform();
const PREFIX = 'yamaha_pos_v3_';
export const DATA_NAMES = ['spares', 'sales', 'credit', 'purchases', 'adjustments', 'expenses', 'role', 'shop'];

// The phone OS may clear WebView storage, so every value is mirrored to native Preferences.
export async function restoreFromDevice() {
  if (!isNative) return;
  for (const name of DATA_NAMES) {
    const key = PREFIX + name;
    if (localStorage.getItem(key) !== null) continue;
    const { value } = await Preferences.get({ key });
    if (value !== null) localStorage.setItem(key, value);
  }
}

export function saveValue(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.error('Storage warning:', err);
  }
  if (isNative) Preferences.set({ key, value }).catch((err) => console.error(err));
}

// Native: write to cache and open the share sheet (WhatsApp, Drive, Files, Print...). Web: download.
export async function saveFile(name, data, mime, isBase64 = false) {
  if (isNative) {
    const { uri } = await Filesystem.writeFile({
      path: name,
      data,
      directory: Directory.Cache,
      ...(isBase64 ? {} : { encoding: Encoding.UTF8 })
    });
    await Share.share({ title: name, files: [uri] });
    return;
  }
  const body = isBase64 ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0)) : data;
  const url = URL.createObjectURL(new Blob([body], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareText(text) {
  if (isNative) {
    await Share.share({ text });
    return 'shared';
  }
  await navigator.clipboard.writeText(text);
  return 'copied';
}

// Draws the bill as a PNG (80mm printer width = 576px) so it can be printed or sent from a phone.
export function receiptPng(sale, shop) {
  const width = 576;
  const pad = 24;
  const rows = [];
  const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const add = (left, right = '', opts = {}) => rows.push({ left, right, ...opts });
  add(shop.name, '', { center: true, bold: true, size: 30 });
  if (shop.gstin) add(`GSTIN: ${shop.gstin}`, '', { center: true, size: 20 });
  add('-');
  add(`Invoice: ${sale.invoiceNo}`, new Date(sale.timestamp).toLocaleDateString('en-IN'));
  add(`Customer: ${sale.customerName}`);
  add(`Bike: ${sale.bikeRegNo}`);
  add('-');
  sale.items.forEach((it) => {
    add(it.name, '', { bold: true });
    add(`${it.partNo}  ${money(it.price)} × ${it.qty}`, money(it.price * it.qty), { size: 20 });
  });
  add('-');
  add('Subtotal', money(sale.subTotal));
  if (sale.discountAmount > 0) add('Discount', `-${money(sale.discountAmount)}`);
  if (sale.gstRate > 0) add(`GST (${sale.gstRate}%)`, money(sale.gstAmount));
  if (sale.labourCharge > 0) add('Labour Charge', money(sale.labourCharge));
  add('Grand Total', money(sale.grandTotal), { bold: true, size: 30 });
  add(`Payment: ${sale.paymentMode}`, sale.paymentStatus);
  add('-');
  add('Thank you for riding Yamaha!', '', { center: true });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = (r) => `${r.bold ? 'bold ' : ''}${r.size || 23}px sans-serif`;
  const lines = [];
  rows.forEach((r) => {
    if (r.left === '-') return lines.push({ rule: true });
    ctx.font = font(r);
    const max = width - pad * 2 - (r.right ? ctx.measureText(r.right).width + 16 : 0);
    let line = '';
    const out = [];
    for (const ch of String(r.left)) {
      if (ctx.measureText(line + ch).width > max) {
        const cut = line.lastIndexOf(' ');
        out.push(cut > 0 ? line.slice(0, cut) : line);
        line = cut > 0 ? line.slice(cut + 1) : '';
      }
      line += ch;
    }
    out.push(line);
    out.forEach((text, i) => lines.push({ ...r, left: text, right: i === 0 ? r.right : '' }));
  });
  const height = (l) => (l.rule ? 20 : (l.size || 23) + 12);
  canvas.width = width;
  canvas.height = lines.reduce((h, l) => h + height(l), pad * 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'top';
  let y = pad;
  lines.forEach((l) => {
    if (l.rule) {
      ctx.fillRect(pad, y + 9, width - pad * 2, 2);
    } else {
      ctx.font = font(l);
      ctx.textAlign = l.center ? 'center' : 'left';
      ctx.fillText(l.left, l.center ? width / 2 : pad, y);
      if (l.right) {
        ctx.textAlign = 'right';
        ctx.fillText(l.right, width - pad, y);
      }
    }
    y += height(l);
  });
  return canvas.toDataURL('image/png').split(',')[1];
}

export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell.trim()); cell = ''; }
    else if (c === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  row.push(cell.trim());
  rows.push(row);
  return rows.filter((r) => r.some(Boolean));
}
