import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ShoppingCart,
  Package,
  History,
  Plus,
  Minus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Printer,
  Edit3,
  Bike,
  Wrench,
  IndianRupee,
  X,
  Layers,
  Tag,
  MapPin,
  FileText,
  Truck,
  ArrowDownLeft,
  Download,
  Upload,
  ShieldCheck,
  Lock,
  Unlock,
  Barcode,
  Wallet,
  TrendingUp,
  Copy,
  Check,
  Users,
  Receipt,
  Settings
} from 'lucide-react';
import { App as NativeApp } from '@capacitor/app';
import { isNative, saveValue, saveFile, shareText, receiptPng, parseCSV, DATA_NAMES } from './native.js';

const DEFAULT_SHOP = { name: 'YAMAHA GENUINE SPARES', gstin: '', ownerPin: '1234' };

// Initial realistic Yamaha Genuine Parts catalog (with Purchase Cost & Selling MRP)
const INITIAL_YAMAHA_SPARES = [
  {
    id: 'YM-001',
    partNo: '90793-AD415',
    category: 'Oils & Lubricants',
    name: 'Yamalube 10W40 Semi-Synthetic (1L)',
    model: 'All Yamaha Bikes (R15 / MT-15 / FZ)',
    rack: 'Rack A1',
    costPrice: 390,
    price: 510,
    stock: 24,
    minStock: 6
  },
  {
    id: 'YM-002',
    partNo: '90793-AD804',
    category: 'Oils & Lubricants',
    name: 'Yamalube Scooter 10W40 (800ml)',
    model: 'Fascino 125 / RayZR 125 / Aerox',
    rack: 'Rack A1',
    costPrice: 315,
    price: 410,
    stock: 18,
    minStock: 5
  },
  {
    id: 'YM-003',
    partNo: 'B7J-E4451-00',
    category: 'Filters',
    name: 'Air Filter Element Assy',
    model: 'R15 V3 / R15 V4 / MT-15',
    rack: 'Rack A2',
    costPrice: 235,
    price: 320,
    stock: 12,
    minStock: 4
  },
  {
    id: 'YM-004',
    partNo: '1S7-E3440-00',
    category: 'Filters',
    name: 'Engine Oil Filter Element',
    model: 'R15 V3 / V4 / MT-15 / FZ25',
    rack: 'Rack A2',
    costPrice: 115,
    price: 165,
    stock: 20,
    minStock: 5
  },
  {
    id: 'YM-005',
    partNo: '1GC-F5805-00',
    category: 'Brake System',
    name: 'Front Disc Brake Pad Set',
    model: 'FZ / FZ-S V2 / V3 / V4',
    rack: 'Rack B1',
    costPrice: 330,
    price: 450,
    stock: 9,
    minStock: 4
  },
  {
    id: 'YM-006',
    partNo: 'B97-F5806-00',
    category: 'Brake System',
    name: 'Rear Disc Brake Pad Set',
    model: 'R15 V3 / R15 V4 / MT-15',
    rack: 'Rack B1',
    costPrice: 380,
    price: 520,
    stock: 3,
    minStock: 4
  },
  {
    id: 'YM-007',
    partNo: 'B7J-WE63A-00',
    category: 'Clutch & Transmission',
    name: 'Clutch Friction Plate Kit',
    model: 'R15 V3 / V4 / MT-15',
    rack: 'Rack B2',
    costPrice: 880,
    price: 1150,
    stock: 6,
    minStock: 2
  },
  {
    id: 'YM-008',
    partNo: 'B44-W001A-00',
    category: 'Chain & Sprocket',
    name: 'Drive Chain & Sprocket Kit',
    model: 'FZ-S V3 / FZ V3',
    rack: 'Rack C1',
    costPrice: 1140,
    price: 1480,
    stock: 7,
    minStock: 3
  },
  {
    id: 'YM-009',
    partNo: '21C-F6335-00',
    category: 'Cables',
    name: 'Clutch Cable Assembly',
    model: 'FZ / FZ-S V2 / V3',
    rack: 'Rack C2',
    costPrice: 130,
    price: 185,
    stock: 15,
    minStock: 5
  },
  {
    id: 'YM-010',
    partNo: 'B7J-F6311-00',
    category: 'Cables',
    name: 'Accelerator Throttle Cable',
    model: 'R15 V3 / R15 V4',
    rack: 'Rack C2',
    costPrice: 170,
    price: 240,
    stock: 10,
    minStock: 4
  },
  {
    id: 'YM-011',
    partNo: '94700-00884',
    category: 'Electricals',
    name: 'NGK Spark Plug (CPR8EA-9)',
    model: 'All Yamaha Models',
    rack: 'Rack D1',
    costPrice: 150,
    price: 210,
    stock: 22,
    minStock: 6
  },
  {
    id: 'YM-012',
    partNo: 'B63-H1410-00',
    category: 'Electricals',
    name: 'Stator Coil / Magneto Assembly',
    model: 'R15 V3 / MT-15',
    rack: 'Rack D1',
    costPrice: 1890,
    price: 2450,
    stock: 2,
    minStock: 2
  },
  {
    id: 'YM-013',
    partNo: '1GC-F3145-00',
    category: 'Suspension',
    name: 'Front Fork Oil Seal & Dust Seal Set',
    model: 'FZ / FZ-S V2 / V3 / MT-15',
    rack: 'Rack D2',
    costPrice: 205,
    price: 290,
    stock: 14,
    minStock: 4
  },
  {
    id: 'YM-014',
    partNo: 'B9E-F6280-00',
    category: 'Body & Mirrors',
    name: 'Rear View Mirror Set (L & R)',
    model: 'MT-15 / FZ-S V3',
    rack: 'Rack E1',
    costPrice: 510,
    price: 680,
    stock: 8,
    minStock: 3
  },
  {
    id: 'YM-015',
    partNo: 'B5D-E7641-00',
    category: 'Scooter CVT',
    name: 'V-Belt Drive Belt',
    model: 'RayZR 125 / Fascino 125 Hybrid',
    rack: 'Rack E2',
    costPrice: 590,
    price: 790,
    stock: 9,
    minStock: 3
  }
];

const INITIAL_SALES = [
  {
    invoiceNo: 'YMH-2026-1001',
    timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    customerName: 'Suresh Auto Works (Mechanic)',
    customerPhone: '9842211045',
    customerType: 'mechanic',
    bikeRegNo: 'TN 38 BQ 4521',
    paymentMode: 'Credit',
    paymentStatus: 'Credit Due',
    amountPaid: 0,
    dueAmount: 1561,
    items: [
      { id: 'YM-001', partNo: '90793-AD415', name: 'Yamalube 10W40 Semi-Synthetic (1L)', price: 510, costPrice: 390, qty: 2 },
      { id: 'YM-005', partNo: '1GC-F5805-00', name: 'Front Disc Brake Pad Set', price: 450, costPrice: 330, qty: 1 }
    ],
    subTotal: 1470,
    discountAmount: 147,
    gstRate: 18,
    gstAmount: 238,
    grandTotal: 1561,
    totalCost: 1110,
    billedBy: 'Owner'
  },
  {
    invoiceNo: 'YMH-2026-1002',
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    customerName: 'Prakash R',
    customerPhone: '9790123498',
    customerType: 'retail',
    bikeRegNo: 'TN 37 CX 8812',
    paymentMode: 'UPI',
    paymentStatus: 'Paid',
    amountPaid: 1003,
    dueAmount: 0,
    items: [
      { id: 'YM-003', partNo: 'B7J-E4451-00', name: 'Air Filter Element Assy', price: 320, costPrice: 235, qty: 1 },
      { id: 'YM-006', partNo: 'B97-F5806-00', name: 'Rear Disc Brake Pad Set', price: 520, costPrice: 380, qty: 1 }
    ],
    subTotal: 840,
    discountAmount: 0,
    gstRate: 18,
    gstAmount: 151,
    grandTotal: 991,
    totalCost: 615,
    billedBy: 'Counter Staff'
  }
];

const INITIAL_CREDIT_LEDGER = [
  {
    id: 'CRD-101',
    partyName: 'Suresh Auto Works (Mechanic)',
    phone: '9842211045',
    partyType: 'Mechanic',
    invoiceNo: 'YMH-2026-1001',
    date: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    totalBill: 1561,
    paidAmount: 0,
    dueAmount: 1561,
    payments: []
  },
  {
    id: 'CRD-102',
    partyName: 'Bala Two Wheeler Garage',
    phone: '9443298761',
    partyType: 'Mechanic',
    invoiceNo: 'YMH-2026-0994',
    date: new Date(Date.now() - 86400 * 1000 * 3).toISOString(),
    totalBill: 3250,
    paidAmount: 1500,
    dueAmount: 1750,
    payments: [
      {
        date: new Date(Date.now() - 86400 * 1000 * 1).toISOString(),
        amount: 1500,
        mode: 'UPI'
      }
    ]
  }
];

const INITIAL_PURCHASES = [
  {
    id: 'PUR-501',
    supplierName: 'India Yamaha Motor Pvt Ltd (Regional Hub)',
    supplierInvoice: 'IYM-INV-88412',
    date: new Date(Date.now() - 86400 * 1000 * 4).toISOString(),
    items: [
      { partNo: '90793-AD415', name: 'Yamalube 10W40 Semi-Synthetic (1L)', qty: 20, costPrice: 390 },
      { partNo: 'B7J-E4451-00', name: 'Air Filter Element Assy', qty: 10, costPrice: 235 }
    ],
    totalCost: 10150
  }
];

const INITIAL_ADJUSTMENTS = [
  {
    id: 'ADJ-201',
    date: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
    partNo: 'B9E-F6280-00',
    name: 'Rear View Mirror Set (L & R)',
    type: 'Damaged / Defective',
    qtyChange: -1,
    reason: 'Left mirror glass cracked during transit unloading',
    recordedBy: 'Owner'
  }
];

const INITIAL_EXPENSES = [
  {
    id: 'EXP-301',
    date: new Date().toISOString(),
    category: 'Tea & Refreshments',
    description: 'Morning & evening tea for staff and visiting mechanics',
    amount: 140,
    recordedBy: 'Counter Staff'
  },
  {
    id: 'EXP-302',
    date: new Date(Date.now() - 86400 * 1000 * 1).toISOString(),
    category: 'Transport & Courier',
    description: 'Yamaha parcel auto freight charges',
    amount: 350,
    recordedBy: 'Owner'
  }
];

const CATEGORIES = [
  'All',
  'Oils & Lubricants',
  'Filters',
  'Brake System',
  'Clutch & Transmission',
  'Chain & Sprocket',
  'Cables',
  'Electricals',
  'Suspension',
  'Body & Mirrors',
  'Scooter CVT'
];

const STORAGE_KEYS = {
  SPARES: 'yamaha_pos_v3_spares',
  SALES: 'yamaha_pos_v3_sales',
  CREDIT: 'yamaha_pos_v3_credit',
  PURCHASES: 'yamaha_pos_v3_purchases',
  ADJUSTMENTS: 'yamaha_pos_v3_adjustments',
  EXPENSES: 'yamaha_pos_v3_expenses',
  ROLE: 'yamaha_pos_v3_role',
  SHOP: 'yamaha_pos_v3_shop'
};

export default function App() {
  // Role-Based Access State ('owner' | 'staff')
  const [userRole, setUserRole] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ROLE) || 'owner';
    } catch {
      return 'owner';
    }
  });
  const [pinModalTargetRole, setPinModalTargetRole] = useState(null);
  const [pinInput, setPinInput] = useState('');

  // Navigation State ('pos' | 'inventory' | 'purchases' | 'credit' | 'reports')
  const [activeTab, setActiveTab] = useState('pos');

  // Core Persistent States
  const [spares, setSpares] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SPARES);
      return saved ? JSON.parse(saved) : INITIAL_YAMAHA_SPARES;
    } catch {
      return INITIAL_YAMAHA_SPARES;
    }
  });

  const [salesHistory, setSalesHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SALES);
      return saved ? JSON.parse(saved) : INITIAL_SALES;
    } catch {
      return INITIAL_SALES;
    }
  });

  const [creditLedger, setCreditLedger] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CREDIT);
      return saved ? JSON.parse(saved) : INITIAL_CREDIT_LEDGER;
    } catch {
      return INITIAL_CREDIT_LEDGER;
    }
  });

  const [purchases, setPurchases] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PURCHASES);
      return saved ? JSON.parse(saved) : INITIAL_PURCHASES;
    } catch {
      return INITIAL_PURCHASES;
    }
  });

  const [adjustments, setAdjustments] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADJUSTMENTS);
      return saved ? JSON.parse(saved) : INITIAL_ADJUSTMENTS;
    } catch {
      return INITIAL_ADJUSTMENTS;
    }
  });

  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [shop, setShop] = useState(() => {
    try {
      return { ...DEFAULT_SHOP, ...JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOP)) };
    } catch {
      return DEFAULT_SHOP;
    }
  });
  const [confirmErase, setConfirmErase] = useState(false);

  // Persist states on the device
  useEffect(() => {
    saveValue(STORAGE_KEYS.SPARES, JSON.stringify(spares));
    saveValue(STORAGE_KEYS.SALES, JSON.stringify(salesHistory));
    saveValue(STORAGE_KEYS.CREDIT, JSON.stringify(creditLedger));
    saveValue(STORAGE_KEYS.PURCHASES, JSON.stringify(purchases));
    saveValue(STORAGE_KEYS.ADJUSTMENTS, JSON.stringify(adjustments));
    saveValue(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
    saveValue(STORAGE_KEYS.ROLE, userRole);
    saveValue(STORAGE_KEYS.SHOP, JSON.stringify(shop));
  }, [spares, salesHistory, creditLedger, purchases, adjustments, expenses, userRole, shop]);

  // Redirect Staff away from Owner-only tabs
  useEffect(() => {
    if (userRole === 'staff' && (activeTab === 'purchases' || activeTab === 'reports')) {
      setActiveTab('pos');
    }
  }, [userRole, activeTab]);

  // POS & Billing Suite States
  const [barcodeInput, setBarcodeInput] = useState('');
  const barcodeRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);

  const [customerType, setCustomerType] = useState('retail'); // 'retail' | 'mechanic'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [bikeRegNo, setBikeRegNo] = useState('');
  const [discountMode, setDiscountMode] = useState('percent'); // 'percent' | 'flat'
  const [discountValue, setDiscountValue] = useState('0');
  const [gstRate, setGstRate] = useState(18); // 0 | 18 | 28
  const [labourCharge, setLabourCharge] = useState(''); // Labour / Service Charge (₹)
  const [paymentMode, setPaymentMode] = useState('Cash'); // 'Cash' | 'UPI' | 'Card' | 'Credit'
  const [showLabourPrompt, setShowLabourPrompt] = useState(false);

  // Switch Customer Type helper (Auto-applies 10% default mechanic discount)
  const handleCustomerTypeChange = (type) => {
    setCustomerType(type);
    if (type === 'mechanic') {
      setDiscountMode('percent');
      setDiscountValue('10');
    } else {
      setDiscountMode('percent');
      setDiscountValue('0');
    }
  };

  // Inventory & Stock Modal States
  const [invSearch, setInvSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [isSpareModalOpen, setIsSpareModalOpen] = useState(false);
  const [editingSpare, setEditingSpare] = useState(null);
  const [spareForm, setSpareForm] = useState({
    partNo: '',
    category: '',
    name: '',
    model: '',
    rack: '',
    costPrice: '',
    price: '',
    stock: '',
    minStock: '3'
  });

  // Return / Damage Adjustment Modal State
  const [adjustModalSpare, setAdjustModalSpare] = useState(null);
  const [adjustType, setAdjustType] = useState('Damaged / Defective'); // 'Customer Return' | 'Damaged / Defective'
  const [adjustQty, setAdjustQty] = useState('1');
  const [adjustReason, setAdjustReason] = useState('');

  // Supplier Purchase Entry (Stock Inward) States
  const [supplierName, setSupplierName] = useState('India Yamaha Motor Pvt Ltd');
  const [supplierInvoice, setSupplierInvoice] = useState('');
  const [purchaseDraftItems, setPurchaseDraftItems] = useState([]);
  const [selectedPurchasePartId, setSelectedPurchasePartId] = useState('');
  const [purchaseItemQty, setPurchaseItemQty] = useState('5');
  const [purchaseItemCost, setPurchaseItemCost] = useState('');

  // Credit Ledger Settle Modal State
  const [settleCreditItem, setSettleCreditItem] = useState(null);
  const [settleAmount, setSettleAmount] = useState('');
  const [settleMode, setSettleMode] = useState('Cash');

  // Expense Form State
  const [expenseCategory, setExpenseCategory] = useState('Tea & Refreshments');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');

  // Month-End Excel Export State (Defaults to current YYYY-MM)
  const [selectedExportMonth, setSelectedExportMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Receipt & Utility Modals
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [receiptFormat, setReceiptFormat] = useState('80mm'); // '80mm' | 'a4'
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  };
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Dashboard & Financial KPI Metrics
  const metrics = useMemo(() => {
    const totalSkus = spares.length;
    const lowStockCount = spares.filter((s) => s.stock <= s.minStock).length;
    const totalStockCostValue = spares.reduce((sum, s) => sum + (s.costPrice || 0) * s.stock, 0);
    const totalStockMrpValue = spares.reduce((sum, s) => sum + s.price * s.stock, 0);

    const todayStr = new Date().toLocaleDateString('en-IN');
    const todaySales = salesHistory.filter(
      (s) => new Date(s.timestamp).toLocaleDateString('en-IN') === todayStr
    );
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.grandTotal, 0);

    const totalRevenue = salesHistory.reduce((sum, s) => sum + s.grandTotal, 0);
    const totalCogs = salesHistory.reduce((sum, s) => sum + (s.totalCost || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalGst = salesHistory.reduce((sum, s) => sum + (s.gstAmount || 0), 0);
    const netProfit = totalRevenue - totalGst - totalCogs - totalExpenses;

    const totalPendingCredit = creditLedger.reduce((sum, c) => sum + c.dueAmount, 0);

    return {
      totalSkus,
      lowStockCount,
      totalStockCostValue,
      totalStockMrpValue,
      todayRevenue,
      totalRevenue,
      totalCogs,
      totalExpenses,
      netProfit,
      totalPendingCredit
    };
  }, [spares, salesHistory, expenses, creditLedger]);

  // Filtered Spares for POS
  const filteredPosSpares = useMemo(() => {
    return spares.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.partNo.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.rack.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [spares, selectedCategory, searchQuery]);

  // Filtered Spares for Inventory Table
  const filteredInventory = useMemo(() => {
    return spares.filter((item) => {
      const matchesLowStock = !lowStockOnly || item.stock <= item.minStock;
      const q = invSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.partNo.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.rack.toLowerCase().includes(q);
      return matchesLowStock && matchesSearch;
    });
  }, [spares, lowStockOnly, invSearch]);

  // Cart Calculations (Subtotal, Discount, CGST/SGST Split, Grand Total)
  const cartTotals = useMemo(() => {
    const subTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const totalCost = cart.reduce((sum, item) => sum + (item.costPrice || 0) * item.qty, 0);
    const totalUnits = cart.reduce((sum, item) => sum + item.qty, 0);

    const parsedDisc = Math.max(0, Number(discountValue) || 0);
    let discountAmount = 0;
    if (discountMode === 'percent') {
      const cappedPct = Math.min(100, parsedDisc);
      discountAmount = Math.round((subTotal * cappedPct) / 100);
    } else {
      discountAmount = Math.min(subTotal, Math.round(parsedDisc));
    }

    const taxableAmount = Math.max(0, subTotal - discountAmount);
    const gstAmount = gstRate > 0 ? Math.round((taxableAmount * gstRate) / 100) : 0;
    const cgstAmount = Math.floor(gstAmount / 2);
    const sgstAmount = gstAmount - cgstAmount;
    const labourAmount = Math.max(0, Math.round(Number(labourCharge) || 0));
    const grandTotal = taxableAmount + gstAmount + labourAmount;

    return {
      subTotal,
      totalCost,
      totalUnits,
      discountAmount,
      taxableAmount,
      gstAmount,
      cgstAmount,
      sgstAmount,
      labourAmount,
      grandTotal
    };
  }, [cart, discountMode, discountValue, gstRate, labourCharge]);

  // Add item to Cart
  const handleAddToCart = (spare) => {
    if (spare.stock <= 0) {
      showToast(`Out of stock: ${spare.name}`, 'error');
      return false;
    }

    const existing = cart.find((c) => c.id === spare.id);
    if (existing && existing.qty >= spare.stock) {
      showToast(`Max available stock (${spare.stock}) reached for ${spare.partNo}`, 'warning');
      return false;
    }
    setCart((prev) =>
      prev.some((c) => c.id === spare.id)
        ? prev.map((c) => (c.id === spare.id ? { ...c, qty: Math.min(spare.stock, c.qty + 1) } : c))
        : [
            ...prev,
            {
              id: spare.id,
              partNo: spare.partNo,
              name: spare.name,
              model: spare.model,
              price: spare.price,
              costPrice: spare.costPrice || 0,
              qty: 1
            }
          ]
    );
    return true;
  };

  // Barcode Scanner Submit (Auto-adds item on Enter)
  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim().toLowerCase();
    if (!code) return;

    const matched = spares.find(
      (s) => s.partNo.toLowerCase() === code || s.id.toLowerCase() === code
    );

    if (!matched) {
      showToast(`Barcode / Part No "${barcodeInput.trim()}" not found!`, 'error');
      setBarcodeInput('');
      return;
    }

    const ok = handleAddToCart(matched);
    if (ok) {
      showToast(`Scanned & Added: ${matched.name} (${matched.partNo})`, 'success');
    }
    setBarcodeInput('');
  };

  // Update Cart Item Quantity
  const handleUpdateCartQty = (id, delta) => {
    const liveSpare = spares.find((s) => s.id === id);
    const maxStock = liveSpare ? liveSpare.stock : 0;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (nextQty > maxStock) {
            showToast(`Only ${maxStock} units available in stock!`, 'warning');
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter(Boolean)
    );
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Complete Sale, Deduct Stock & Record Credit if applicable
  const handleCompleteSale = (skipLabourCheck = false, noLabour = false) => {
    if (cart.length === 0) {
      showToast('Bill cart is empty! Scan or add Yamaha spares first.', 'error');
      return;
    }

    if (paymentMode === 'Credit' && !customerName.trim()) {
      showToast('Customer / Mechanic Name is required for Credit (Kadai) bills!', 'error');
      return;
    }

    if (!skipLabourCheck && labourCharge === '') {
      setShowLabourPrompt(true);
      return;
    }

    for (const cartItem of cart) {
      const stockItem = spares.find((s) => s.id === cartItem.id);
      if (!stockItem || stockItem.stock < cartItem.qty) {
        showToast(
          `Insufficient stock for ${cartItem.partNo}. Available: ${stockItem ? stockItem.stock : 0}`,
          'error'
        );
        return;
      }
    }

    const labourAmount = noLabour ? 0 : cartTotals.labourAmount;
    const grandTotal = cartTotals.grandTotal - cartTotals.labourAmount + labourAmount;

    // Deduct stock quantities
    const updatedSpares = spares.map((spare) => {
      const soldItem = cart.find((c) => c.id === spare.id);
      if (!soldItem) return spare;
      return {
        ...spare,
        stock: Math.max(0, spare.stock - soldItem.qty)
      };
    });

    const lastNo = [...salesHistory, ...creditLedger].reduce(
      (max, r) => Math.max(max, Number(String(r.invoiceNo).split('-').pop()) || 0),
      1000
    );
    const invoiceNumber = `YMH-${new Date().getFullYear()}-${String(lastNo + 1).padStart(4, '0')}`;
    const isCredit = paymentMode === 'Credit';
    const finalCustomerName =
      customerName.trim() ||
      (customerType === 'mechanic' ? 'Walk-in Mechanic' : 'Walk-in Retail Customer');

    const newSale = {
      invoiceNo: invoiceNumber,
      timestamp: new Date().toISOString(),
      customerName: finalCustomerName,
      customerPhone: customerPhone.trim() || 'N/A',
      customerType,
      bikeRegNo: bikeRegNo.trim().toUpperCase() || 'N/A',
      paymentMode,
      paymentStatus: isCredit ? 'Credit Due' : 'Paid',
      amountPaid: isCredit ? 0 : grandTotal,
      dueAmount: isCredit ? grandTotal : 0,
      items: cart.map((c) => ({ ...c })),
      subTotal: cartTotals.subTotal,
      discountAmount: cartTotals.discountAmount,
      gstRate,
      gstAmount: cartTotals.gstAmount,
      labourCharge: labourAmount,
      grandTotal: grandTotal,
      totalCost: cartTotals.totalCost,
      billedBy: userRole === 'owner' ? 'Owner' : 'Counter Staff'
    };

    setSpares(updatedSpares);
    setSalesHistory((prev) => [newSale, ...prev]);

    // If Credit (Kadai), add to Credit Ledger
    if (isCredit) {
      const newCreditEntry = {
        id: `CRD-${Date.now()}`,
        partyName: finalCustomerName,
        phone: customerPhone.trim() || 'N/A',
        partyType: customerType === 'mechanic' ? 'Mechanic' : 'Retail Customer',
        invoiceNo: invoiceNumber,
        date: new Date().toISOString(),
        totalBill: grandTotal,
        paidAmount: 0,
        dueAmount: grandTotal,
        payments: []
      };
      setCreditLedger((prev) => [newCreditEntry, ...prev]);
    }

    // Reset Cart & Fields
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setBikeRegNo('');
    setLabourCharge('');
    setShowLabourPrompt(false);
    if (customerType === 'retail') setDiscountValue('0');
    setPaymentMode('Cash');
    setActiveReceipt(newSale);
    setCopiedWhatsApp(false);

    showToast(
      isCredit
        ? `Credit Bill ${invoiceNumber} saved to Kadai Ledger & stock deducted!`
        : `Paid Bill ${invoiceNumber} completed & stock deducted!`,
      'success'
    );
  };

  // Copy WhatsApp Summary Text
  const handleCopyWhatsApp = (receipt) => {
    const lines = [
      `*${shop.name} - INVOICE*`,
      `Invoice: *${receipt.invoiceNo}*`,
      `Date: ${new Date(receipt.timestamp).toLocaleDateString('en-IN')}`,
      `Customer: ${receipt.customerName} (${receipt.bikeRegNo})`,
      `----------------------------`,
      ...receipt.items.map(
        (it) => `• ${it.name} (${it.partNo}) x${it.qty} = ₹${(it.price * it.qty).toLocaleString('en-IN')}`
      ),
      `----------------------------`,
      `Subtotal: ₹${receipt.subTotal.toLocaleString('en-IN')}`,
      receipt.discountAmount > 0 ? `Discount: -₹${receipt.discountAmount.toLocaleString('en-IN')}` : null,
      receipt.gstRate > 0 ? `GST (${receipt.gstRate}%): ₹${receipt.gstAmount.toLocaleString('en-IN')}` : null,
      (receipt.labourCharge || 0) > 0 ? `Labour Charge: ₹${receipt.labourCharge.toLocaleString('en-IN')}` : null,
      `*Grand Total: ₹${receipt.grandTotal.toLocaleString('en-IN')}*`,
      `Payment: ${receipt.paymentMode} (${receipt.paymentStatus})`,
      `Thank you for riding Yamaha!`
    ].filter(Boolean);

    shareText(lines.join('\n'))
      .then((result) => {
        if (result !== 'copied') return;
        setCopiedWhatsApp(true);
        showToast('Bill summary copied! Ready to paste in WhatsApp.', 'success');
        setTimeout(() => setCopiedWhatsApp(false), 3000);
      })
      .catch(() => {});
  };

  const exportFile = (name, data, mime, message, isBase64) => {
    saveFile(name, data, mime, isBase64)
      .then(() => showToast(message, 'success'))
      .catch((err) => {
        if (!/cancel/i.test(err?.message || '')) showToast('Could not save the file.', 'error');
      });
  };

  // Add / Edit Spare Modal handlers
  const openAddModal = () => {
    setEditingSpare(null);
    setSpareForm({
      partNo: '',
      category: '',
      name: '',
      model: '',
      rack: '',
      costPrice: '',
      price: '',
      stock: '',
      minStock: '3'
    });
    setIsSpareModalOpen(true);
  };

  const openEditModal = (spare) => {
    setEditingSpare(spare);
    setSpareForm({
      partNo: spare.partNo,
      category: spare.category,
      name: spare.name,
      model: spare.model,
      rack: spare.rack,
      costPrice: String(spare.costPrice || 0),
      price: String(spare.price),
      stock: String(spare.stock),
      minStock: String(spare.minStock)
    });
    setIsSpareModalOpen(true);
  };

  const handleSaveSpare = (e) => {
    e.preventDefault();
    const partNoClean = spareForm.partNo.trim().toUpperCase();
    const nameClean = spareForm.name.trim();
    const categoryClean = spareForm.category.trim() || 'General Spares';
    const modelClean = spareForm.model.trim() || 'All Yamaha Models';
    const rackClean = spareForm.rack.trim() || 'Main Rack';
    const priceNum = Number(spareForm.price);
    const costNum = editingSpare
      ? userRole === 'owner'
        ? Number(spareForm.costPrice) || 0
        : editingSpare.costPrice || 0
      : Number(spareForm.costPrice) || Math.round(priceNum * 0.75);
    const stockNum = Number(spareForm.stock);
    const minStockNum = Math.max(0, Number(spareForm.minStock) || 3);

    if (!partNoClean || !nameClean) {
      showToast('Yamaha Part No. and Spare Name are required!', 'error');
      return;
    }

    if (spares.some((s) => s.id !== editingSpare?.id && s.partNo.toLowerCase() === partNoClean.toLowerCase())) {
      showToast(`Part No. ${partNoClean} already exists!`, 'error');
      return;
    }

    if (editingSpare) {
      setSpares((prev) =>
        prev.map((s) =>
          s.id === editingSpare.id
            ? {
                ...s,
                partNo: partNoClean,
                category: categoryClean,
                name: nameClean,
                model: modelClean,
                rack: rackClean,
                costPrice: costNum,
                price: priceNum,
                stock: Math.floor(stockNum),
                minStock: Math.floor(minStockNum)
              }
            : s
        )
      );
      showToast(`Updated ${partNoClean} successfully!`, 'success');
    } else {
      setSpares((prev) => [
        {
          id: `YM-${Date.now()}`,
          partNo: partNoClean,
          category: categoryClean,
          name: nameClean,
          model: modelClean,
          rack: rackClean,
          costPrice: costNum,
          price: priceNum,
          stock: Math.floor(stockNum),
          minStock: Math.floor(minStockNum)
        },
        ...prev
      ]);
      showToast(`Added ${partNoClean} to inventory!`, 'success');
    }
    setIsSpareModalOpen(false);
  };

  // Return / Damage Adjustment Submit
  const handleConfirmAdjustment = (e) => {
    e.preventDefault();
    if (!adjustModalSpare) return;
    const qty = Math.floor(Number(adjustQty));
    if (isNaN(qty) || qty <= 0) {
      showToast('Enter a valid positive quantity.', 'error');
      return;
    }
    const isReturn = adjustType === 'Customer Return';
    if (!isReturn && adjustModalSpare.stock < qty) {
      showToast(`Cannot deduct ${qty}; only ${adjustModalSpare.stock} in stock.`, 'error');
      return;
    }

    const delta = isReturn ? qty : -qty;
    setSpares((prev) =>
      prev.map((s) => (s.id === adjustModalSpare.id ? { ...s, stock: s.stock + delta } : s))
    );

    setAdjustments((prev) => [
      {
        id: `ADJ-${Date.now()}`,
        date: new Date().toISOString(),
        partNo: adjustModalSpare.partNo,
        name: adjustModalSpare.name,
        type: adjustType,
        qtyChange: delta,
        reason: adjustReason.trim() || (isReturn ? 'Customer returned unused part' : 'Damaged / defective unit'),
        recordedBy: userRole === 'owner' ? 'Owner' : 'Counter Staff'
      },
      ...prev
    ]);

    showToast(
      `${isReturn ? 'Customer Return (+' : 'Damage/Defect (-'}${qty}) recorded for ${adjustModalSpare.partNo}`,
      'success'
    );
    setAdjustModalSpare(null);
    setAdjustQty('1');
    setAdjustReason('');
  };

  // Supplier Purchase Entry Handlers
  const handleAddPurchaseDraftItem = () => {
    if (!selectedPurchasePartId) {
      showToast('Select a Yamaha spare part first.', 'error');
      return;
    }
    const spare = spares.find((s) => s.id === selectedPurchasePartId);
    if (!spare) return;

    const qty = Math.floor(Number(purchaseItemQty));
    const cost = Number(purchaseItemCost) || spare.costPrice || 0;
    if (qty <= 0 || cost < 0) {
      showToast('Enter valid quantity and unit purchase cost.', 'error');
      return;
    }

    setPurchaseDraftItems((prev) => {
      const existing = prev.find((i) => i.id === spare.id);
      if (existing) {
        return prev.map((i) =>
          i.id === spare.id ? { ...i, qty: i.qty + qty, costPrice: cost } : i
        );
      }
      return [
        ...prev,
        {
          id: spare.id,
          partNo: spare.partNo,
          name: spare.name,
          qty,
          costPrice: cost
        }
      ];
    });
    setPurchaseItemQty('5');
  };

  const handleSavePurchaseInvoice = (e) => {
    e.preventDefault();
    if (purchaseDraftItems.length === 0) {
      showToast('Add at least one spare item to the purchase bill.', 'error');
      return;
    }
    if (!supplierName.trim()) {
      showToast('Enter Supplier / Distributor Name.', 'error');
      return;
    }

    // Increase stock & update latest costPrice
    setSpares((prev) =>
      prev.map((s) => {
        const incoming = purchaseDraftItems.find((p) => p.id === s.id);
        if (!incoming) return s;
        return {
          ...s,
          stock: s.stock + incoming.qty,
          costPrice: incoming.costPrice
        };
      })
    );

    const totalCost = purchaseDraftItems.reduce((sum, i) => sum + i.costPrice * i.qty, 0);
    const newPurchase = {
      id: `PUR-${Date.now()}`,
      supplierName: supplierName.trim(),
      supplierInvoice: supplierInvoice.trim() || `SUP-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toISOString(),
      items: purchaseDraftItems,
      totalCost
    };

    setPurchases((prev) => [newPurchase, ...prev]);
    setPurchaseDraftItems([]);
    setSupplierInvoice('');
    showToast(`Stock Inward saved! Inventory increased for ${newPurchase.items.length} part(s).`, 'success');
  };

  // CSV Export (Stock & Sales)
  const handleExportStockCSV = () => {
    const headers = [
      'Part No',
      'Category',
      'Spare Name',
      'Compatible Model',
      'Rack',
      ...(userRole === 'owner' ? ['Cost Price'] : []),
      'Selling Price',
      'Available Stock',
      'Min Stock'
    ];
    const rows = spares.map((s) => [
      `"${s.partNo}"`,
      `"${s.category}"`,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.model.replace(/"/g, '""')}"`,
      `"${s.rack}"`,
      ...(userRole === 'owner' ? [s.costPrice || 0] : []),
      s.price,
      s.stock,
      s.minStock
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    exportFile(`Yamaha_Spares_Stock_${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + csv, 'text/csv', 'Stock exported to CSV!');
  };

  const handleExportSalesCSV = () => {
    const headers = [
      'Invoice No',
      'Date',
      'Customer Name',
      'Type',
      'Bike Reg',
      'Payment Mode',
      'Status',
      'Subtotal',
      'Discount',
      'GST',
      'Grand Total'
    ];
    const rows = salesHistory.map((s) => [
      `"${s.invoiceNo}"`,
      `"${new Date(s.timestamp).toLocaleString('en-IN')}"`,
      `"${s.customerName.replace(/"/g, '""')}"`,
      `"${s.customerType}"`,
      `"${s.bikeRegNo}"`,
      `"${s.paymentMode}"`,
      `"${s.paymentStatus}"`,
      s.subTotal,
      s.discountAmount || 0,
      s.gstAmount || 0,
      s.grandTotal
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    exportFile(`Yamaha_Sales_Report_${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + csv, 'text/csv', 'Sales report exported to CSV!');
  };

  // Month-End Microsoft Excel (.xls SpreadsheetML) Download Handler
  const handleExportMonthEndExcel = () => {
    const targetMonth = selectedExportMonth || new Date().toISOString().slice(0, 7);
    const [yrStr, moStr] = targetMonth.split('-');
    const yearNum = Number(yrStr);
    const monthNum = Number(moStr);

    const monthlySales = salesHistory.filter((s) => {
      const d = new Date(s.timestamp);
      return d.getFullYear() === yearNum && d.getMonth() + 1 === monthNum;
    });

    const monthlyExpenses = expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getFullYear() === yearNum && d.getMonth() + 1 === monthNum;
    });

    if (monthlySales.length === 0) {
      showToast(`No sales invoices found for ${targetMonth}.`, 'warning');
      return;
    }

    const escapeXml = (val) =>
      String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const monthDateObj = new Date(yearNum, monthNum - 1, 1);
    const monthLabel = monthDateObj.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric'
    });

    let sumSparesSubtotal = 0;
    let sumDiscount = 0;
    let sumGst = 0;
    let sumLabour = 0;
    let sumGrandTotal = 0;
    let sumCost = 0;
    let sumProfit = 0;

    const salesRowsXml = monthlySales
      .map((sale) => {
        const subTotal = Number(sale.subTotal) || 0;
        const discount = Number(sale.discountAmount) || 0;
        const gst = Number(sale.gstAmount) || 0;
        const labour = Number(sale.labourCharge) || 0;
        const grandTotal = Number(sale.grandTotal) || 0;
        const cost = Number(sale.totalCost) || 0;
        const profit = grandTotal - gst - cost;

        sumSparesSubtotal += subTotal;
        sumDiscount += discount;
        sumGst += gst;
        sumLabour += labour;
        sumGrandTotal += grandTotal;
        sumCost += cost;
        sumProfit += profit;

        const itemsSummary = (sale.items || [])
          .map((it) => `${it.name} (${it.partNo}) x${it.qty}`)
          .join('; ');

        return `
        <Row>
          <Cell><Data ss:Type="String">${escapeXml(sale.invoiceNo)}</Data></Cell>
          <Cell><Data ss:Type="String">${escapeXml(new Date(sale.timestamp).toLocaleString('en-IN'))}</Data></Cell>
          <Cell><Data ss:Type="String">${escapeXml(sale.customerName)}</Data></Cell>
          <Cell><Data ss:Type="String">${escapeXml(sale.customerPhone || 'N/A')}</Data></Cell>
          <Cell><Data ss:Type="String">${escapeXml(sale.customerType === 'mechanic' ? 'Mechanic' : 'Retail')}</Data></Cell>
          <Cell><Data ss:Type="String">${escapeXml(sale.paymentMode)}</Data></Cell>
          <Cell><Data ss:Type="String">${escapeXml(itemsSummary)}</Data></Cell>
          <Cell><Data ss:Type="Number">${subTotal}</Data></Cell>
          <Cell><Data ss:Type="Number">${discount}</Data></Cell>
          <Cell><Data ss:Type="Number">${gst}</Data></Cell>
          <Cell><Data ss:Type="Number">${labour}</Data></Cell>
          <Cell><Data ss:Type="Number">${grandTotal}</Data></Cell>
          <Cell><Data ss:Type="Number">${cost}</Data></Cell>
          <Cell><Data ss:Type="Number">${profit}</Data></Cell>
        </Row>`;
      })
      .join('');

    const totalMonthlyExpenses = monthlyExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const netMonthlyProfit = sumProfit - totalMonthlyExpenses;

    const excelXml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#0B3D91" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="TotalRow">
   <Font ss:Bold="1"/>
   <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Monthly Sales">
  <Table>
   <Row ss:StyleID="Header">
    <Cell><Data ss:Type="String">Invoice ID</Data></Cell>
    <Cell><Data ss:Type="String">Date &amp; Time</Data></Cell>
    <Cell><Data ss:Type="String">Customer Name</Data></Cell>
    <Cell><Data ss:Type="String">Phone</Data></Cell>
    <Cell><Data ss:Type="String">Customer Type</Data></Cell>
    <Cell><Data ss:Type="String">Payment Mode</Data></Cell>
    <Cell><Data ss:Type="String">Items Summary</Data></Cell>
    <Cell><Data ss:Type="String">Spares Subtotal (₹)</Data></Cell>
    <Cell><Data ss:Type="String">Discount (₹)</Data></Cell>
    <Cell><Data ss:Type="String">GST (₹)</Data></Cell>
    <Cell><Data ss:Type="String">Labour Charge (₹)</Data></Cell>
    <Cell><Data ss:Type="String">Grand Total (₹)</Data></Cell>
    <Cell><Data ss:Type="String">Cost (₹)</Data></Cell>
    <Cell><Data ss:Type="String">Net Profit (₹)</Data></Cell>
   </Row>
   ${salesRowsXml}
   <Row ss:StyleID="TotalRow">
    <Cell><Data ss:Type="String">TOTAL (${monthlySales.length} Invoices)</Data></Cell>
    <Cell><Data ss:Type="String"></Data></Cell>
    <Cell><Data ss:Type="String"></Data></Cell>
    <Cell><Data ss:Type="String"></Data></Cell>
    <Cell><Data ss:Type="String"></Data></Cell>
    <Cell><Data ss:Type="String"></Data></Cell>
    <Cell><Data ss:Type="String"></Data></Cell>
    <Cell><Data ss:Type="Number">${sumSparesSubtotal}</Data></Cell>
    <Cell><Data ss:Type="Number">${sumDiscount}</Data></Cell>
    <Cell><Data ss:Type="Number">${sumGst}</Data></Cell>
    <Cell><Data ss:Type="Number">${sumLabour}</Data></Cell>
    <Cell><Data ss:Type="Number">${sumGrandTotal}</Data></Cell>
    <Cell><Data ss:Type="Number">${sumCost}</Data></Cell>
    <Cell><Data ss:Type="Number">${sumProfit}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Month Summary">
  <Table>
   <Row ss:StyleID="Header">
    <Cell><Data ss:Type="String">Metric</Data></Cell>
    <Cell><Data ss:Type="String">Value</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Month</Data></Cell>
    <Cell><Data ss:Type="String">${escapeXml(monthLabel)}</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Total Invoices</Data></Cell>
    <Cell><Data ss:Type="Number">${monthlySales.length}</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Total Spares Revenue (₹)</Data></Cell>
    <Cell><Data ss:Type="Number">${sumSparesSubtotal - sumDiscount}</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Total Labour Charges (₹)</Data></Cell>
    <Cell><Data ss:Type="Number">${sumLabour}</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Total GST Collected (₹)</Data></Cell>
    <Cell><Data ss:Type="Number">${sumGst}</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Total Expenses (₹)</Data></Cell>
    <Cell><Data ss:Type="Number">${totalMonthlyExpenses}</Data></Cell>
   </Row>
   <Row ss:StyleID="TotalRow">
    <Cell><Data ss:Type="String">Net Profit (₹)</Data></Cell>
    <Cell><Data ss:Type="Number">${netMonthlyProfit}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>
</Workbook>`;

    exportFile(`Yamaha_MonthEnd_Sales_${targetMonth}.xls`, excelXml, 'application/vnd.ms-excel', `Month-End Excel (${monthLabel}) ready!`);
  };

  // CSV Bulk Import Handler
  const handleImportCSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const lines = parseCSV(String(evt.target?.result || ''));
        if (lines.length < 2) {
          showToast('CSV file must have a header row and at least 1 spare row.', 'error');
          return;
        }

        let importedCount = 0;
        let updatedCount = 0;
        const nextSpares = [...spares];
        const header = lines[0].map((h) => h.toLowerCase());
        const col = (word, fallback) => {
          const i = header.findIndex((h) => h.includes(word));
          return i >= 0 ? i : fallback;
        };
        const at = [
          col('part', 0), col('category', 1), col('name', 2), col('model', 3),
          col('rack', 4), col('selling', 5), col('available', col('stock', 6)), col('min', 7)
        ];
        const costAt = col('cost', -1);

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i];
          const [partNo, category, name, model, rack, priceStr, stockStr, minStr] = at.map((n) => cols[n] || '');
          const cost = Math.max(0, Number(cols[costAt]) || 0);
          if (!partNo || !name) continue;

          const price = Math.max(0, Number(priceStr) || 0);
          const stock = Math.max(0, Math.floor(Number(stockStr) || 0));
          const minStock = Math.max(1, Math.floor(Number(minStr) || 3));

          const existingIdx = nextSpares.findIndex(
            (s) => s.partNo.toLowerCase() === partNo.toLowerCase()
          );
          if (existingIdx >= 0) {
            nextSpares[existingIdx] = {
              ...nextSpares[existingIdx],
              category: category || nextSpares[existingIdx].category,
              name,
              model: model || nextSpares[existingIdx].model,
              rack: rack || nextSpares[existingIdx].rack,
              price: price || nextSpares[existingIdx].price,
              costPrice: cost || nextSpares[existingIdx].costPrice,
              stock: nextSpares[existingIdx].stock + stock
            };
            updatedCount++;
          } else {
            nextSpares.unshift({
              id: `YM-${Date.now()}-${i}`,
              partNo: partNo.toUpperCase(),
              category: category || 'General Spares',
              name,
              model: model || 'All Yamaha Models',
              rack: rack || 'Rack A1',
              costPrice: cost || Math.round(price * 0.75),
              price,
              stock,
              minStock
            });
            importedCount++;
          }
        }

        setSpares(nextSpares);
        showToast(`CSV Import complete: ${importedCount} added, ${updatedCount} updated!`, 'success');
      } catch {
        showToast('Error parsing CSV file. Check format.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Settle Credit Balance Handler
  const handleSettleCreditSubmit = (e) => {
    e.preventDefault();
    if (!settleCreditItem) return;
    const payAmt = Number(settleAmount);
    if (isNaN(payAmt) || payAmt <= 0 || payAmt > settleCreditItem.dueAmount) {
      showToast(`Enter an amount between ₹1 and ₹${settleCreditItem.dueAmount}`, 'error');
      return;
    }

    setCreditLedger((prev) =>
      prev.map((c) => {
        if (c.id !== settleCreditItem.id) return c;
        const nextPaid = c.paidAmount + payAmt;
        const nextDue = Math.max(0, c.dueAmount - payAmt);
        return {
          ...c,
          paidAmount: nextPaid,
          dueAmount: nextDue,
          payments: [
            ...c.payments,
            { date: new Date().toISOString(), amount: payAmt, mode: settleMode }
          ]
        };
      })
    );

    // Also update corresponding salesHistory invoice status if fully paid
    setSalesHistory((prev) =>
      prev.map((s) => {
        if (s.invoiceNo !== settleCreditItem.invoiceNo) return s;
        const nextPaid = (s.amountPaid || 0) + payAmt;
        const nextDue = Math.max(0, s.grandTotal - nextPaid);
        return {
          ...s,
          amountPaid: nextPaid,
          dueAmount: nextDue,
          paymentStatus: nextDue === 0 ? 'Paid' : 'Partial Due'
        };
      })
    );

    showToast(`Recorded ₹${payAmt.toLocaleString('en-IN')} payment from ${settleCreditItem.partyName}`, 'success');
    setSettleCreditItem(null);
    setSettleAmount('');
  };

  // Add Shop Expense Handler
  const handleAddExpense = (e) => {
    e.preventDefault();
    const amt = Number(expenseAmount);
    if (!expenseDesc.trim() || isNaN(amt) || amt <= 0) {
      showToast('Enter valid expense description and amount.', 'error');
      return;
    }

    setExpenses((prev) => [
      {
        id: `EXP-${Date.now()}`,
        date: new Date().toISOString(),
        category: expenseCategory,
        description: expenseDesc.trim(),
        amount: amt,
        recordedBy: userRole === 'owner' ? 'Owner' : 'Counter Staff'
      },
      ...prev
    ]);
    setExpenseDesc('');
    setExpenseAmount('');
    showToast(`Expense of ₹${amt} recorded!`, 'success');
  };

  // PIN Role Switcher Handler
  const handleVerifyPin = (e) => {
    e.preventDefault();
    const requiredPin = shop.ownerPin;
    if (pinInput === requiredPin) {
      setUserRole(pinModalTargetRole);
      showToast(
        `Switched to ${pinModalTargetRole === 'owner' ? 'Owner Mode (Full Access)' : 'Counter Staff Mode'}`,
        'success'
      );
      setPinModalTargetRole(null);
      setPinInput('');
    } else {
      showToast('Incorrect PIN!', 'error');
    }
  };

  // Reset All Demo Data
  const handleResetDemo = () => {
    setSpares(INITIAL_YAMAHA_SPARES);
    setSalesHistory(INITIAL_SALES);
    setCreditLedger(INITIAL_CREDIT_LEDGER);
    setPurchases(INITIAL_PURCHASES);
    setAdjustments(INITIAL_ADJUSTMENTS);
    setExpenses(INITIAL_EXPENSES);
    setCart([]);
    setShowResetConfirm(false);
    showToast('All Yamaha shop demo data restored!', 'info');
  };

  const handleEraseAll = () => {
    if (!confirmErase) {
      setConfirmErase(true);
      return;
    }
    [setSpares, setSalesHistory, setCreditLedger, setPurchases, setAdjustments, setExpenses, setCart].forEach((set) => set([]));
    setPurchaseDraftItems([]);
    setConfirmErase(false);
    setShowResetConfirm(false);
    showToast('All records erased. Add your own parts now.', 'info');
  };

  const dataSetters = {
    spares: [spares, setSpares],
    sales: [salesHistory, setSalesHistory],
    credit: [creditLedger, setCreditLedger],
    purchases: [purchases, setPurchases],
    adjustments: [adjustments, setAdjustments],
    expenses: [expenses, setExpenses],
    shop: [shop, setShop]
  };

  const handleBackup = () => {
    const data = Object.fromEntries(DATA_NAMES.filter((n) => dataSetters[n]).map((n) => [n, dataSetters[n][0]]));
    exportFile(`Yamaha_POS_Backup_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data), 'application/json', 'Backup ready!');
  };

  const handleRestore = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    file.text().then((text) => {
      try {
        const data = JSON.parse(text);
        const lists = Object.keys(dataSetters).filter((n) => n !== 'shop');
        if (!lists.every((n) => Array.isArray(data[n]))) throw new Error('invalid');
        lists.forEach((n) => dataSetters[n][1](data[n]));
        setShop({ ...DEFAULT_SHOP, ...data.shop });
        setCart([]);
        setShowResetConfirm(false);
        showToast('Backup restored!', 'success');
      } catch {
        showToast('This is not a valid backup file.', 'error');
      }
    });
  };

  // Android hardware back button: close popup, then go to billing, then exit
  const backRef = useRef(null);
  useEffect(() => {
    backRef.current = () => {
      const popups = [
        [showLabourPrompt, () => setShowLabourPrompt(false)],
        [pinModalTargetRole, () => setPinModalTargetRole(null)],
        [isSpareModalOpen, () => setIsSpareModalOpen(false)],
        [adjustModalSpare, () => setAdjustModalSpare(null)],
        [settleCreditItem, () => setSettleCreditItem(null)],
        [activeReceipt, () => setActiveReceipt(null)],
        [showResetConfirm, () => setShowResetConfirm(false)]
      ];
      const open = popups.find(([isOpen]) => isOpen);
      if (open) open[1]();
      else if (activeTab !== 'pos') setActiveTab('pos');
      else NativeApp.exitApp();
    };
  });
  useEffect(() => {
    if (!isNative) return;
    const listener = NativeApp.addListener('backButton', () => backRef.current());
    return () => {
      listener.then((l) => l.remove());
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div className="toast fixed bottom-5 right-5 z-50">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-red-950/95 border-red-500/60 text-red-100'
                : toast.type === 'warning'
                ? 'bg-amber-950/95 border-amber-500/60 text-amber-100'
                : 'bg-blue-950/95 border-blue-500/60 text-blue-100'
            }`}
          >
            {toast.type === 'error' || toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Header Bar — Yamaha Racing Blue Theme */}
      <header className="bg-gradient-to-r from-[#061E4A] via-[#0B3D91] to-[#003399] border-b border-blue-400/25 shadow-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Brand Logo & Title */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/25 flex items-center justify-center shadow-inner backdrop-blur-sm">
                  <Bike className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base sm:text-xl font-extrabold tracking-wide text-white uppercase">
                      YAMAHA GENUINE PARTS
                    </h1>
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-400/20 text-blue-100 border border-blue-300/30">
                      ERP & POS v3.0
                    </span>
                  </div>
                  <p className="text-xs text-blue-200/90 font-medium">
                    Authorized Yamaha Spares Billing, Stock & Accounts
                  </p>
                </div>
              </div>

              {/* Role Switcher Pill */}
              <div className="flex items-center gap-2">
                <div className="bg-slate-950/50 border border-white/20 rounded-xl p-1 flex items-center">
                  <button
                    onClick={() => {
                      if (userRole === 'owner') return;
                      setPinModalTargetRole('owner');
                      setPinInput('');
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      userRole === 'owner'
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-blue-200 hover:text-white'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Owner
                  </button>
                  <button
                    onClick={() => {
                      if (userRole === 'staff') return;
                      setUserRole('staff');
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      userRole === 'staff'
                        ? 'bg-blue-500 text-white shadow'
                        : 'text-blue-200 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    Staff
                  </button>
                </div>

                {userRole === 'owner' && <button
                  onClick={() => {
                    setConfirmErase(false);
                    setShowResetConfirm(true);
                  }}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-blue-100 border border-white/15 transition"
                  title="Settings"
                  aria-label="Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>}
              </div>
            </div>

            {/* Live KPI Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-slate-950/35 border border-white/15 rounded-xl px-3 py-1.5 backdrop-blur-sm">
                <div className="text-[11px] text-blue-200/80 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-blue-300" />
                  Total Parts
                </div>
                <div className="text-sm sm:text-base font-bold text-white">
                  {metrics.totalSkus} SKUs
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTab('inventory');
                  setLowStockOnly(true);
                }}
                className="text-left bg-slate-950/35 hover:bg-red-950/40 border border-white/15 hover:border-red-400/40 rounded-xl px-3 py-1.5 backdrop-blur-sm transition"
              >
                <div className="text-[11px] text-blue-200/80 flex items-center gap-1">
                  <AlertTriangle
                    className={`w-3.5 h-3.5 ${
                      metrics.lowStockCount > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'
                    }`}
                  />
                  Low Stock
                </div>
                <div
                  className={`text-sm sm:text-base font-bold ${
                    metrics.lowStockCount > 0 ? 'text-red-300' : 'text-emerald-300'
                  }`}
                >
                  {metrics.lowStockCount} Alerts
                </div>
              </button>

              <button
                onClick={() => setActiveTab('credit')}
                className="text-left bg-slate-950/35 hover:bg-amber-950/40 border border-white/15 hover:border-amber-400/40 rounded-xl px-3 py-1.5 backdrop-blur-sm transition"
              >
                <div className="text-[11px] text-blue-200/80 flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-amber-300" />
                  Credit Due
                </div>
                <div className="text-sm sm:text-base font-bold text-amber-300">
                  ₹{metrics.totalPendingCredit.toLocaleString('en-IN')}
                </div>
              </button>

              <div className="bg-slate-950/35 border border-white/15 rounded-xl px-3 py-1.5 backdrop-blur-sm">
                <div className="text-[11px] text-blue-200/80 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-300" />
                  {userRole === 'owner' ? 'Net Profit' : "Today's Sales"}
                </div>
                <div className="text-sm sm:text-base font-bold text-emerald-300">
                  ₹
                  {(userRole === 'owner' ? metrics.netProfit : metrics.todayRevenue).toLocaleString(
                    'en-IN'
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="flex items-center gap-2 mt-3 pt-2.5 border-t border-white/15 overflow-x-auto">
            <button
              onClick={() => setActiveTab('pos')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'pos'
                  ? 'bg-white text-[#0B3D91] shadow-lg'
                  : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              POS Billing
              {cartTotals.totalUnits > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full font-bold bg-emerald-500 text-white">
                  {cartTotals.totalUnits}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'inventory'
                  ? 'bg-white text-[#0B3D91] shadow-lg'
                  : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              <Package className="w-4 h-4" />
              Spares Stock
              {metrics.lowStockCount > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full font-bold bg-red-500 text-white">
                  {metrics.lowStockCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('credit')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'credit'
                  ? 'bg-white text-[#0B3D91] shadow-lg'
                  : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              <Wallet className="w-4 h-4" />
              Credit / Kadai Ledger
              {metrics.totalPendingCredit > 0 && (
                <span className="money px-2 py-0.5 text-xs rounded-full font-bold bg-amber-500 text-slate-950">
                  ₹{metrics.totalPendingCredit.toLocaleString('en-IN')}
                </span>
              )}
            </button>

            {userRole === 'owner' && (
              <>
                <button
                  onClick={() => setActiveTab('purchases')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                    activeTab === 'purchases'
                      ? 'bg-white text-[#0B3D91] shadow-lg'
                      : 'bg-white/10 text-blue-100 hover:bg-white/20'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  Purchase & Returns
                </button>

                <button
                  onClick={() => setActiveTab('reports')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                    activeTab === 'reports'
                      ? 'bg-white text-[#0B3D91] shadow-lg'
                      : 'bg-white/10 text-blue-100 hover:bg-white/20'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Profit & Expenses
                </button>
              </>
            )}

            {userRole === 'staff' && (
              <button
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  activeTab === 'reports'
                    ? 'bg-white text-[#0B3D91] shadow-lg'
                    : 'bg-white/10 text-blue-100 hover:bg-white/20'
                }`}
              >
                <History className="w-4 h-4" />
                Sales Log & Daily Expense
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        {/* ==================== TAB 1: POS BILLING & BARCODE COUNTER ==================== */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Panel: Barcode Scanner + Spares Catalog (7 Columns) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-4">
              {/* USB Barcode Scanner Auto-Billing Bar */}
              <form
                onSubmit={handleBarcodeSubmit}
                className="bg-gradient-to-r from-slate-900 to-blue-950/60 border border-blue-500/40 rounded-2xl p-3.5 shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase tracking-wider shrink-0">
                  <Barcode className="w-5 h-5 text-blue-400" />
                  Barcode Scan Mode:
                </div>
                <div className="relative flex-1">
                  <input
                    ref={barcodeRef}
                    type="text"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    placeholder="Scan barcode or type exact Part No. (e.g., 90793-AD415) + press Enter..."
                    className="w-full px-3.5 py-2 bg-slate-950 border border-blue-500/40 focus:border-blue-400 rounded-xl text-xs sm:text-sm font-mono text-white placeholder-slate-400 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold whitespace-nowrap transition"
                >
                  Quick Add ↵
                </button>
              </form>

              {/* Search & Category Filters */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
                <div className="relative">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Yamaha Part No., Spare Name, Bike Model (R15, MT-15, FZ, Fascino, RayZR)..."
                    className="w-full pl-11 pr-10 py-2.5 bg-slate-950 border border-slate-700/80 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-400 outline-none"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition ${
                        selectedCategory === cat
                          ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spares Grid */}
              {filteredPosSpares.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center">
                  <Wrench className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <h3 className="text-base font-semibold text-slate-300">No Yamaha spares found</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Try clearing the search query or selecting &ldquo;All&rdquo; categories.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {filteredPosSpares.map((spare) => {
                    const inCartItem = cart.find((c) => c.id === spare.id);
                    const inCartQty = inCartItem ? inCartItem.qty : 0;
                    const remainingSelectable = spare.stock - inCartQty;
                    const isOutOfStock = spare.stock <= 0;
                    const isLowStock = spare.stock > 0 && spare.stock <= spare.minStock;

                    return (
                      <div
                        key={spare.id}
                        className={`bg-slate-900/90 border rounded-2xl p-4 flex flex-col justify-between transition-all ${
                          isOutOfStock
                            ? 'border-slate-800/80 opacity-60'
                            : inCartQty > 0
                            ? 'border-blue-500/70 bg-blue-950/15 shadow-md'
                            : 'border-slate-800 hover:border-blue-500/50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-950/80 text-blue-300 border border-blue-800/60">
                              {spare.partNo}
                            </span>

                            {isOutOfStock ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400">
                                Out of Stock
                              </span>
                            ) : isLowStock ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-500/50 animate-pulse">
                                <AlertTriangle className="w-3 h-3" />
                                Low: {spare.stock} left
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-700/50">
                                Stock: {spare.stock}
                              </span>
                            )}
                          </div>

                          <h3 className="font-bold text-slate-100 text-sm leading-snug">
                            {spare.name}
                          </h3>

                          <div className="mt-2 space-y-1 text-xs text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <Bike className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                              <span className="truncate">{spare.model}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1">
                                <Tag className="w-3 h-3 text-slate-500" />
                                {spare.category}
                              </span>
                              <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                                <MapPin className="w-3 h-3" />
                                {spare.rack}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3.5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              MRP {userRole === 'owner' && `(Cost: ₹${spare.costPrice})`}
                            </span>
                            <span className="text-base font-extrabold text-white">
                              ₹{spare.price.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <button
                            onClick={() => handleAddToCart(spare)}
                            disabled={isOutOfStock || remainingSelectable <= 0}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                              isOutOfStock || remainingSelectable <= 0
                                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                : 'bg-[#0B3D91] hover:bg-blue-600 text-white active:scale-95'
                            }`}
                          >
                            <Plus className="w-4 h-4" />
                            {inCartQty > 0 ? `Added (${inCartQty})` : 'Add to Bill'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Panel: Billing & Tax Counter Cart (5 Columns) */}
            <div className="lg:col-span-5 xl:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden sticky top-28 bill-panel" id="bill">
              <div className="bg-gradient-to-r from-[#0B3D91] to-[#134EB5] px-4 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-white" />
                  <div>
                    <h2 className="text-sm font-bold text-white uppercase tracking-wide">
                      Tax Invoice & Billing
                    </h2>
                    <p className="text-[11px] text-blue-200">
                      Billed by: {userRole === 'owner' ? 'Owner' : 'Counter Staff'}
                    </p>
                  </div>
                </div>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="text-xs text-blue-200 hover:text-white underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="p-4 space-y-3.5">
                {/* Customer Type Toggle: Retail vs Mechanic */}
                <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleCustomerTypeChange('retail')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition ${
                      customerType === 'retail'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Retail Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCustomerTypeChange('mechanic')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition ${
                      customerType === 'mechanic'
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Mechanic / Workshop
                  </button>
                </div>

                {/* Customer Details */}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={
                      customerType === 'mechanic' ? 'Mechanic / Garage Name *' : 'Customer Name'
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg text-xs text-white placeholder-slate-500 outline-none"
                  />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (WhatsApp)"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={bikeRegNo}
                  onChange={(e) => setBikeRegNo(e.target.value)}
                  placeholder="Yamaha Bike Reg. No. (e.g., TN 38 AB 1234)"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg text-xs text-white uppercase placeholder-slate-500 outline-none"
                />

                {/* Cart Items */}
                <div className="border-t border-b border-slate-800 py-2.5 max-h-[240px] overflow-y-auto space-y-2">
                  {cart.length === 0 ? (
                    <div className="py-7 text-center">
                      <FileText className="w-8 h-8 text-slate-700 mx-auto mb-1.5" />
                      <p className="text-xs font-medium text-slate-400">
                        Scan barcode or click &ldquo;+ Add to Bill&rdquo;
                      </p>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const liveStock = spares.find((s) => s.id === item.id)?.stock ?? 0;
                      return (
                        <div
                          key={item.id}
                          className="bg-slate-950 border border-slate-800/90 rounded-xl p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-mono text-blue-400 font-bold">
                              {item.partNo}
                            </div>
                            <div className="text-xs font-bold text-slate-100 truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              ₹{item.price} × {item.qty} ={' '}
                              <span className="text-white font-bold">
                                ₹{(item.price * item.qty).toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => handleUpdateCartQty(item.id, -1)}
                              className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                            <button
                              onClick={() => handleUpdateCartQty(item.id, 1)}
                              disabled={item.qty >= liveStock}
                              className={`w-6 h-6 rounded-md flex items-center justify-center ${
                                item.qty >= liveStock
                                  ? 'bg-slate-900 text-slate-600'
                                  : 'bg-blue-600 hover:bg-blue-500 text-white'
                              }`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="p-1 text-slate-500 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Discount & GST Controls */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                    <label className="block text-[10px] text-slate-400 mb-1">
                      Discount ({customerType === 'mechanic' ? 'Mechanic' : 'Custom'})
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-xs font-bold text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDiscountMode(discountMode === 'percent' ? 'flat' : 'percent')
                        }
                        className="px-2 py-1 rounded-md bg-slate-800 text-amber-300 font-bold text-xs shrink-0"
                      >
                        {discountMode === 'percent' ? '%' : '₹'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                    <label className="block text-[10px] text-slate-400 mb-1">
                      GST Tax Slab
                    </label>
                    <select
                      value={gstRate}
                      onChange={(e) => setGstRate(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-xs font-bold text-white outline-none"
                    >
                      <option value={0}>No GST (0%)</option>
                      <option value={18}>GST 18% (9+9%)</option>
                      <option value={28}>GST 28% (14+14%)</option>
                    </select>
                  </div>
                </div>

                {/* Payment Mode Selector */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                    Payment Mode
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Cash', 'UPI', 'Card', 'Credit'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPaymentMode(mode)}
                        className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                          paymentMode === mode
                            ? mode === 'Credit'
                              ? 'bg-amber-500 border-amber-400 text-slate-950'
                              : 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode === 'Credit' ? 'Kadai/Due' : mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="space-y-1 text-xs pt-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal ({cartTotals.totalUnits} items)</span>
                    <span>₹{cartTotals.subTotal.toLocaleString('en-IN')}</span>
                  </div>
                  {cartTotals.discountAmount > 0 && (
                    <div className="flex justify-between text-amber-300">
                      <span>Discount Applied</span>
                      <span>-₹{cartTotals.discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {gstRate > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span>
                        CGST ({gstRate / 2}%) + SGST ({gstRate / 2}%)
                      </span>
                      <span>₹{cartTotals.gstAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label className="text-slate-300 font-semibold flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-amber-400" />
                      Labour Charge (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={labourCharge}
                      onChange={(e) => setLabourCharge(e.target.value)}
                      placeholder="0"
                      className="w-24 px-2.5 py-1 bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg text-right text-xs font-bold text-amber-300 outline-none"
                    />
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-sm font-bold text-white">Grand Total</span>
                    <span className="text-xl font-extrabold text-emerald-400">
                      ₹{cartTotals.grandTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Complete Sale Button */}
                <button
                  onClick={() => handleCompleteSale(false)}
                  disabled={cart.length === 0}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                    cart.length === 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : paymentMode === 'Credit'
                      ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 hover:from-amber-500 hover:to-amber-400'
                      : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {paymentMode === 'Credit'
                    ? 'Record Credit Sale & Deduct Stock'
                    : 'Complete Sale & Deduct Stock'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: SPARES STOCK & CSV IMPORT/EXPORT ==================== */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Filter stock by Part No., Name, Model, Rack..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-500 outline-none"
                  />
                </div>

                <button
                  onClick={() => setLowStockOnly(!lowStockOnly)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    lowStockOnly
                      ? 'bg-red-950 border-red-500 text-red-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  Low Stock ({metrics.lowStockCount})
                </button>
              </div>

              {/* CSV Import/Export + Add New Part */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportStockCSV}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  Export CSV
                </button>

                {userRole === 'owner' && (
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5 text-blue-400" />
                    Import CSV
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleImportCSV}
                      className="hidden"
                    />
                  </label>
                )}

                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3D91] hover:bg-blue-600 text-white text-xs font-bold shadow-lg transition"
                >
                  <Plus className="w-4 h-4" />
                  Add Yamaha Spare
                </button>
              </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="cards w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-4">Part No.</th>
                      <th className="py-3.5 px-4">Spare Name & Category</th>
                      <th className="py-3.5 px-4">Compatible Model</th>
                      <th className="py-3.5 px-4">Rack</th>
                      {userRole === 'owner' && <th className="py-3.5 px-4 text-right">Cost (₹)</th>}
                      <th className="py-3.5 px-4 text-right">MRP (₹)</th>
                      <th className="py-3.5 px-4 text-center">Available Stock</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-sm">
                    {filteredInventory.map((item) => {
                      const isOut = item.stock <= 0;
                      const isLow = item.stock > 0 && item.stock <= item.minStock;
                      return (
                        <tr
                          key={item.id}
                          className={
                            isOut
                              ? 'bg-red-950/15'
                              : isLow
                              ? 'bg-amber-950/10'
                              : 'hover:bg-slate-800/40'
                          }
                        >
                          <td data-label="Part No" className="py-3 px-4 font-mono text-xs font-bold text-blue-300 whitespace-nowrap">
                            {item.partNo}
                          </td>
                          <td data-label="Part" className="py-3 px-4">
                            <div className="font-semibold text-white">{item.name}</div>
                            <div className="text-xs text-slate-400">{item.category}</div>
                          </td>
                          <td data-label="Model" className="py-3 px-4 text-xs text-slate-300">{item.model}</td>
                          <td data-label="Rack" className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-amber-300 border border-slate-700">
                              {item.rack}
                            </span>
                          </td>
                          {userRole === 'owner' && (
                            <td data-label="Cost" className="py-3 px-4 text-right text-xs font-semibold text-slate-400">
                              ₹{(item.costPrice || 0).toLocaleString('en-IN')}
                            </td>
                          )}
                          <td data-label="MRP" className="py-3 px-4 text-right font-bold text-white">
                            ₹{item.price.toLocaleString('en-IN')}
                          </td>
                          <td data-label="Stock" className="py-3 px-4 text-center">
                            <span
                              className={`text-base font-extrabold ${
                                isOut
                                  ? 'text-red-400'
                                  : isLow
                                  ? 'text-amber-300'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {item.stock}
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              Min: {item.minStock}
                            </span>
                          </td>
                          <td data-label="" className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setAdjustModalSpare(item);
                                  setAdjustType('Customer Return');
                                  setAdjustQty('1');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition"
                                title="Log Return or Damaged Stock"
                              >
                                <ArrowDownLeft className="w-3.5 h-3.5" />
                                Return/Damage
                              </button>
                              <button
                                onClick={() => openEditModal(item)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition"
                                title="Edit Part"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {userRole === 'owner' &&
                                (deleteConfirmId === item.id ? (
                                  <div className="inline-flex items-center gap-1 bg-red-950 border border-red-500 rounded-lg px-2 py-1">
                                    <button
                                      onClick={() => {
                                        setSpares((prev) => prev.filter((s) => s.id !== item.id));
                                        handleRemoveFromCart(item.id);
                                        setDeleteConfirmId(null);
                                        showToast('Spare deleted.', 'info');
                                      }}
                                      className="text-xs font-bold text-red-300"
                                    >
                                      Yes
                                    </button>
                                    <button
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="text-xs text-slate-400 ml-1"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setDeleteConfirmId(item.id)}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white transition"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CREDIT / KADAI LEDGER ==================== */}
        {activeTab === 'credit' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Credit Ledger (Kadai / Pending Workshop Dues)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Track pending balances from mechanics & customers and record partial/full payments
                </p>
              </div>
              <div className="bg-amber-950/60 border border-amber-500/40 px-4 py-2.5 rounded-xl">
                <span className="text-xs text-amber-200 block">Total Pending Receivable</span>
                <span className="text-xl font-extrabold text-amber-300">
                  ₹{metrics.totalPendingCredit.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="cards w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-4">Customer / Mechanic</th>
                      <th className="py-3.5 px-4">Invoice & Date</th>
                      <th className="py-3.5 px-4 text-right">Total Bill</th>
                      <th className="py-3.5 px-4 text-right">Paid</th>
                      <th className="py-3.5 px-4 text-right">Pending Due</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-sm">
                    {creditLedger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-800/40">
                        <td data-label="Party" className="py-3.5 px-4">
                          <div className="font-bold text-white">{entry.partyName}</div>
                          <div className="text-xs text-slate-400">
                            {entry.partyType} • {entry.phone}
                          </div>
                        </td>
                        <td data-label="Invoice" className="py-3.5 px-4">
                          <div className="font-mono text-xs font-bold text-blue-300">
                            {entry.invoiceNo}
                          </div>
                          <div className="text-xs text-slate-400">
                            {new Date(entry.date).toLocaleDateString('en-IN')}
                          </div>
                        </td>
                        <td data-label="Total" className="py-3.5 px-4 text-right font-semibold text-slate-200">
                          ₹{entry.totalBill.toLocaleString('en-IN')}
                        </td>
                        <td data-label="Paid" className="py-3.5 px-4 text-right font-semibold text-emerald-400">
                          ₹{entry.paidAmount.toLocaleString('en-IN')}
                        </td>
                        <td data-label="Due" className="py-3.5 px-4 text-right">
                          {entry.dueAmount > 0 ? (
                            <span className="font-extrabold text-amber-300">
                              ₹{entry.dueAmount.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-600/40">
                              Settled
                            </span>
                          )}
                        </td>
                        <td data-label="" className="py-3.5 px-4 text-right">
                          {entry.dueAmount > 0 && (
                            <button
                              onClick={() => {
                                setSettleCreditItem(entry);
                                setSettleAmount(String(entry.dueAmount));
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition"
                            >
                              Collect Due
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: SUPPLIER PURCHASE INWARD & RETURNS (OWNER) ==================== */}
        {activeTab === 'purchases' && userRole === 'owner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Supplier Stock Inward Form */}
            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                <Truck className="w-5 h-5 text-blue-400" />
                <div>
                  <h2 className="text-base font-bold text-white">
                    Supplier Purchase Entry (Stock Inward)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Increases stock automatically & updates purchase cost price
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Supplier / Distributor Name
                  </label>
                  <input
                    type="text"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Supplier Invoice No.
                  </label>
                  <input
                    type="text"
                    value={supplierInvoice}
                    onChange={(e) => setSupplierInvoice(e.target.value)}
                    placeholder="e.g., IYM-INV-99210"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>

              {/* Add Item to Purchase Bill */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="text-xs font-bold text-blue-300">Add Incoming Yamaha Spares</div>
                <select
                  value={selectedPurchasePartId}
                  onChange={(e) => {
                    setSelectedPurchasePartId(e.target.value);
                    const found = spares.find((s) => s.id === e.target.value);
                    if (found) setPurchaseItemCost(String(found.costPrice || ''));
                  }}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white outline-none"
                >
                  <option value="">-- Select Yamaha Part --</option>
                  {spares.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.partNo} — {s.name} (Current Stock: {s.stock})
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Qty Received</label>
                    <input
                      type="number"
                      min="1"
                      value={purchaseItemQty}
                      onChange={(e) => setPurchaseItemQty(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Unit Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={purchaseItemCost}
                      onChange={(e) => setPurchaseItemCost(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleAddPurchaseDraftItem}
                      className="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                    >
                      + Add Line
                    </button>
                  </div>
                </div>
              </div>

              {/* Draft Purchase Items */}
              {purchaseDraftItems.length > 0 && (
                <div className="space-y-2">
                  {purchaseDraftItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 text-xs"
                    >
                      <div>
                        <span className="font-mono text-blue-300 font-bold">{item.partNo}</span> —{' '}
                        <span className="text-white">{item.name}</span>
                        <div className="text-slate-400">
                          +{item.qty} units @ ₹{item.costPrice} = ₹
                          {(item.qty * item.costPrice).toLocaleString('en-IN')}
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setPurchaseDraftItems((prev) => prev.filter((p) => p.id !== item.id))
                        }
                        className="text-slate-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={handleSavePurchaseInvoice}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg"
                  >
                    Confirm Stock Inward & Update Inventory (₹
                    {purchaseDraftItems
                      .reduce((s, i) => s + i.qty * i.costPrice, 0)
                      .toLocaleString('en-IN')}
                    )
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Recent Purchases & Return/Damage Audit Log */}
            <div className="lg:col-span-6 space-y-5">
              {/* Recent Purchase Invoices */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-3">Recent Supplier Stock Inwards</h3>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {purchases.map((pur) => (
                    <div
                      key={pur.id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold text-white">
                        <span>{pur.supplierName}</span>
                        <span className="text-emerald-400">
                          ₹{pur.totalCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="text-slate-400 mt-0.5">
                        Inv: {pur.supplierInvoice} • {new Date(pur.date).toLocaleDateString('en-IN')}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {pur.items.map((it, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] text-blue-200"
                          >
                            {it.partNo} (+{it.qty})
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Return / Damage Audit Log */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-3">
                  Return & Damage Adjustment Audit Log
                </h3>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {adjustments.map((adj) => (
                    <div
                      key={adj.id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs flex justify-between items-start gap-2"
                    >
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mb-1 ${
                            adj.qtyChange > 0
                              ? 'bg-emerald-950 text-emerald-300'
                              : 'bg-red-950 text-red-300'
                          }`}
                        >
                          {adj.type} ({adj.qtyChange > 0 ? `+${adj.qtyChange}` : adj.qtyChange})
                        </span>
                        <div className="font-bold text-white">
                          {adj.name} ({adj.partNo})
                        </div>
                        <div className="text-slate-400 mt-0.5">{adj.reason}</div>
                      </div>
                      <div className="text-right text-[10px] text-slate-500 shrink-0">
                        {new Date(adj.date).toLocaleDateString('en-IN')}
                        <div>by {adj.recordedBy}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: PROFIT, EXPENSES & SALES REPORTS ==================== */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            {/* Owner-Only Profit & Loss Breakdown */}
            {userRole === 'owner' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <span className="text-xs text-slate-400">Total Sales Revenue</span>
                  <div className="text-2xl font-extrabold text-white mt-1">
                    ₹{metrics.totalRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <span className="text-xs text-slate-400">Cost of Spares Sold (COGS)</span>
                  <div className="text-2xl font-extrabold text-blue-300 mt-1">
                    ₹{metrics.totalCogs.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <span className="text-xs text-slate-400">Shop Expenses</span>
                  <div className="text-2xl font-extrabold text-amber-300 mt-1">
                    ₹{metrics.totalExpenses.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-emerald-950 to-slate-900 border border-emerald-500/40 rounded-2xl p-4">
                  <span className="text-xs text-emerald-200">Net Shop Profit</span>
                  <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                    ₹{metrics.netProfit.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            )}

            {/* Expense Tracker + Sales Export */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Record Daily Expense */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-base font-bold text-white">Record Daily Shop Expense</h3>
                <form onSubmit={handleAddExpense} className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Expense Category</label>
                    <select
                      value={expenseCategory}
                      onChange={(e) => setExpenseCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    >
                      <option>Tea & Refreshments</option>
                      <option>Transport & Courier</option>
                      <option>Electricity & Internet</option>
                      <option>Staff Salary / Bata</option>
                      <option>Shop Maintenance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Description</label>
                    <input
                      type="text"
                      required
                      value={expenseDesc}
                      onChange={(e) => setExpenseDesc(e.target.value)}
                      placeholder="e.g., Parcel auto charges"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value)}
                      placeholder="150"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                  >
                    + Add Expense
                  </button>
                </form>

                <div className="pt-3 border-t border-slate-800 space-y-2 max-h-48 overflow-y-auto">
                  {expenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex justify-between items-center bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">{exp.description}</div>
                        <div className="text-[10px] text-slate-400">
                          {exp.category} • {new Date(exp.date).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                      <span className="font-bold text-amber-300">₹{exp.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Completed Invoices Table */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">Completed Sales Invoices</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="month"
                      value={selectedExportMonth}
                      onChange={(e) => setSelectedExportMonth(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white outline-none focus:border-blue-500"
                      title="Select Month for Excel Report"
                    />
                    <button
                      onClick={handleExportMonthEndExcel}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B3D91] hover:bg-blue-600 text-xs font-bold text-white border border-blue-400/40 shadow transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Month-End Excel
                    </button>
                    <button
                      onClick={handleExportSalesCSV}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 border border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Sales CSV
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[380px]">
                  <table className="cards w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase">
                        <th className="py-2.5 px-3">Invoice</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3">Mode</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                        <th className="py-2.5 px-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {salesHistory.map((sale) => (
                        <tr key={sale.invoiceNo} className="hover:bg-slate-800/40">
                          <td data-label="Invoice" className="py-2.5 px-3 font-mono font-bold text-blue-300">
                            {sale.invoiceNo}
                          </td>
                          <td data-label="Customer" className="py-2.5 px-3">
                            <div className="font-semibold text-white">{sale.customerName}</div>
                            <div className="text-[10px] text-slate-400">{sale.bikeRegNo}</div>
                          </td>
                          <td data-label="Mode" className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                sale.paymentStatus === 'Paid'
                                  ? 'bg-emerald-950 text-emerald-300'
                                  : 'bg-amber-950 text-amber-300'
                              }`}
                            >
                              {sale.paymentMode} ({sale.paymentStatus})
                            </span>
                          </td>
                          <td data-label="Total" className="py-2.5 px-3 text-right font-bold text-white">
                            ₹{sale.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td data-label="" className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => setActiveReceipt(sale)}
                              className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white font-bold"
                            >
                              Print / Share
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {activeTab === 'pos' && cart.length > 0 && (
        <button
          onClick={() => document.getElementById('bill')?.scrollIntoView({ behavior: 'smooth' })}
          className="view-bill justify-between items-center px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-2xl"
        >
          <span>View bill ({cartTotals.totalUnits})</span>
          <span>₹{cartTotals.grandTotal.toLocaleString('en-IN')}</span>
        </button>
      )}

      {/* ==================== MODAL: PIN VERIFICATION FOR ROLE SWITCH ==================== */}
      {pinModalTargetRole && (
        <div className="modal fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xs w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                Switch to {pinModalTargetRole === 'owner' ? 'Owner Mode' : 'Counter Staff'}
              </h3>
              <button
                onClick={() => setPinModalTargetRole(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">Enter the 4-digit Owner PIN</p>
            <form onSubmit={handleVerifyPin} className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-center text-lg font-mono tracking-widest text-white outline-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0B3D91] hover:bg-blue-600 text-white text-xs font-bold"
              >
                Unlock Mode
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT YAMAHA SPARE ==================== */}
      {isSpareModalOpen && (
        <div className="modal fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0B3D91] px-5 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingSpare ? 'Edit Yamaha Spare' : 'Add New Yamaha Genuine Spare'}
              </h3>
              <button
                onClick={() => setIsSpareModalOpen(false)}
                className="text-blue-200 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSpare} className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Yamaha Part No. *
                  </label>
                  <input
                    type="text"
                    required
                    value={spareForm.partNo}
                    onChange={(e) => setSpareForm({ ...spareForm, partNo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Category (Free Text)
                  </label>
                  <input
                    type="text"
                    value={spareForm.category}
                    onChange={(e) => setSpareForm({ ...spareForm, category: e.target.value })}
                    placeholder="e.g., Brake System"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Spare Part Name *
                </label>
                <input
                  type="text"
                  required
                  value={spareForm.name}
                  onChange={(e) => setSpareForm({ ...spareForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Compatible Model(s)
                  </label>
                  <input
                    type="text"
                    value={spareForm.model}
                    onChange={(e) => setSpareForm({ ...spareForm, model: e.target.value })}
                    placeholder="e.g., R15 V4 / MT-15"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Rack Location
                  </label>
                  <input
                    type="text"
                    value={spareForm.rack}
                    onChange={(e) => setSpareForm({ ...spareForm, rack: e.target.value })}
                    placeholder="e.g., Rack B1"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className={`grid ${userRole === 'owner' ? 'grid-cols-4' : 'grid-cols-3'} gap-2.5`}>
                {userRole === 'owner' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Cost Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={spareForm.costPrice}
                      onChange={(e) => setSpareForm({ ...spareForm, costPrice: e.target.value })}
                      className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Selling MRP (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={spareForm.price}
                    onChange={(e) => setSpareForm({ ...spareForm, price: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={spareForm.stock}
                    onChange={(e) => setSpareForm({ ...spareForm, stock: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Min Alert
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={spareForm.minStock}
                    onChange={(e) => setSpareForm({ ...spareForm, minStock: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSpareModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0B3D91] hover:bg-blue-600 text-xs font-bold text-white"
                >
                  {editingSpare ? 'Save Changes' : 'Add Spare'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: RETURN / DAMAGE STOCK ADJUSTMENT ==================== */}
      {adjustModalSpare && (
        <div className="modal fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Return / Damage Adjustment</h3>
              <button
                onClick={() => setAdjustModalSpare(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="font-mono text-blue-400 font-bold">{adjustModalSpare.partNo}</div>
              <div className="font-bold text-white">{adjustModalSpare.name}</div>
              <div className="text-slate-400 mt-1">Current Stock: {adjustModalSpare.stock}</div>
            </div>
            <form onSubmit={handleConfirmAdjustment} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustType('Customer Return')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    adjustType === 'Customer Return'
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  + Customer Return
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustType('Damaged / Defective')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    adjustType === 'Damaged / Defective'
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  - Damaged / Defect
                </button>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-bold"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Reason / Remark</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g., Wrong model ordered by mechanic"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0B3D91] hover:bg-blue-600 text-white text-xs font-bold"
              >
                Confirm Stock Adjustment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: COLLECT CREDIT / KADAI PAYMENT ==================== */}
      {settleCreditItem && (
        <div className="modal fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Collect Credit Due</h3>
              <button
                onClick={() => setSettleCreditItem(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="font-bold text-white">{settleCreditItem.partyName}</div>
              <div className="text-amber-300 font-bold mt-1">
                Pending Due: ₹{settleCreditItem.dueAmount.toLocaleString('en-IN')}
              </div>
            </div>
            <form onSubmit={handleSettleCreditSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Amount Received (₹)</label>
                <input
                  type="number"
                  min="1"
                  max={settleCreditItem.dueAmount}
                  required
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Payment Mode</label>
                <select
                  value={settleMode}
                  onChange={(e) => setSettleMode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                >
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Card</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                Record Payment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: THERMAL 80MM / A4 GST RECEIPT & WHATSAPP SHARE ==================== */}
      {activeReceipt && (
        <div className="modal fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`receipt bg-white text-slate-900 rounded-2xl w-full shadow-2xl overflow-hidden transition-all ${
              receiptFormat === '80mm' ? 'max-w-sm' : 'max-w-xl'
            }`}
          >
            {/* Format Switcher & Close */}
            <div className="no-print bg-[#0B3D91] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReceiptFormat('80mm')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    receiptFormat === '80mm' ? 'bg-white text-[#0B3D91]' : 'bg-white/15 text-white'
                  }`}
                >
                  80mm Thermal
                </button>
                <button
                  onClick={() => setReceiptFormat('a4')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    receiptFormat === 'a4' ? 'bg-white text-[#0B3D91]' : 'bg-white/15 text-white'
                  }`}
                >
                  A4 GST Invoice
                </button>
              </div>
              <button
                onClick={() => setActiveReceipt(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Receipt Content */}
            <div className="p-5 space-y-3 text-xs">
              <div className="text-center border-b border-dashed border-slate-300 pb-3">
                <div className="font-extrabold text-base tracking-wide text-[#0B3D91]">
                  {shop.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  Authorized Two-Wheeler Parts Counter{shop.gstin && ` • GSTIN: ${shop.gstin}`}
                </div>
              </div>

              <div className="flex justify-between text-[11px]">
                <div>
                  <span className="text-slate-500">Inv:</span>{' '}
                  <strong className="font-mono">{activeReceipt.invoiceNo}</strong>
                  <div>
                    <span className="text-slate-500">Customer:</span>{' '}
                    <strong>{activeReceipt.customerName}</strong>
                  </div>
                </div>
                <div className="text-right">
                  <div>{new Date(activeReceipt.timestamp).toLocaleDateString('en-IN')}</div>
                  <div className="font-mono font-bold">{activeReceipt.bikeRegNo}</div>
                </div>
              </div>

              <div className="border-t border-b border-slate-200 py-2 space-y-1.5 max-h-44 overflow-y-auto">
                {activeReceipt.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {item.partNo} • ₹{item.price} × {item.qty}
                      </div>
                    </div>
                    <div className="font-bold text-slate-900">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{activeReceipt.subTotal.toLocaleString('en-IN')}</span>
                </div>
                {activeReceipt.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Discount</span>
                    <span>-₹{activeReceipt.discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {activeReceipt.gstRate > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>
                      CGST ({activeReceipt.gstRate / 2}%) + SGST ({activeReceipt.gstRate / 2}%)
                    </span>
                    <span>₹{activeReceipt.gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {(activeReceipt.labourCharge || 0) > 0 && (
                  <div className="flex justify-between text-slate-700 font-semibold">
                    <span>Labour / Service Charge</span>
                    <span>₹{activeReceipt.labourCharge.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-[#0B3D91] pt-1 border-t border-slate-200">
                  <span>Grand Total</span>
                  <span>₹{activeReceipt.grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[11px] pt-1">
                  <span className="text-slate-500">Payment Mode: {activeReceipt.paymentMode}</span>
                  <span
                    className={`font-bold ${
                      activeReceipt.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {activeReceipt.paymentStatus.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Print & WhatsApp Share Footer */}
            <div className="no-print bg-slate-100 px-5 py-3 flex items-center justify-between gap-2 border-t border-slate-200">
              <button
                onClick={() => handleCopyWhatsApp(activeReceipt)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
              >
                {copiedWhatsApp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedWhatsApp ? 'Copied!' : isNative ? 'Share on WhatsApp' : 'Copy WhatsApp Bill'}
              </button>

              <button
                onClick={() =>
                  isNative
                    ? exportFile(`${activeReceipt.invoiceNo}.png`, receiptPng(activeReceipt, shop), 'image/png', 'Bill image shared', true)
                    : window.print()
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B3D91] hover:bg-blue-700 text-white text-xs font-bold transition"
              >
                <Printer className="w-3.5 h-3.5" />
                {isNative ? 'Print / Save' : 'Print'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: LABOUR CHARGE CONFIRMATION PROMPT ==================== */}
      {showLabourPrompt && (
        <div className="modal fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-400" />
                Labour Charge Evlo? (Service Charge)
              </h3>
              <button
                onClick={() => setShowLabourPrompt(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Indha bill-ku labour / fitting charge edhachum irundha enter pannunga (illana 0-oda
              continue pannalam):
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (labourCharge === '') setLabourCharge('0');
                handleCompleteSale(true);
              }}
              className="space-y-3"
            >
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  autoFocus
                  value={labourCharge}
                  onChange={(e) => setLabourCharge(e.target.value)}
                  placeholder="0"
                  className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-amber-500/50 focus:border-amber-400 rounded-xl text-base font-bold text-amber-300 outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    handleCompleteSale(true, true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
                >
                  No Labour (₹0)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                >
                  Add & Complete Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SHOP SETTINGS & BACKUP ==================== */}
      {showResetConfirm && (
        <div className="modal fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Shop Settings</h3>
              <button onClick={() => setShowResetConfirm(false)} className="p-2 text-slate-400" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            {[
              ['name', 'Shop name (printed on bills)'],
              ['gstin', 'GSTIN (leave empty if none)'],
              ['ownerPin', 'Owner PIN (4 digits)']
            ].map(([key, label]) => (
              <label key={key} className="block text-xs text-slate-300">
                {label}
                <input
                  value={shop[key]}
                  inputMode={key === 'ownerPin' ? 'numeric' : 'text'}
                  maxLength={key === 'ownerPin' ? 4 : 60}
                  onChange={(e) => setShop({ ...shop, [key]: e.target.value })}
                  onBlur={() => {
                    if (!/^\d{4}$/.test(shop.ownerPin)) setShop({ ...shop, ownerPin: DEFAULT_SHOP.ownerPin });
                  }}
                  className="mt-1 w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white"
                />
              </label>
            ))}
            <div className="grid grid-cols-2 gap-2 text-xs font-bold pt-2">
              <button onClick={handleBackup} className="py-2.5 rounded-xl bg-[#0B3D91] text-white">
                Back up data
              </button>
              <label className="py-2.5 rounded-xl bg-slate-800 text-slate-200 text-center">
                Restore backup
                <input type="file" accept=".json,application/json" onChange={handleRestore} className="hidden" />
              </label>
              <button onClick={handleResetDemo} className="py-2.5 rounded-xl bg-slate-800 text-slate-300">
                Load demo data
              </button>
              <button onClick={handleEraseAll} className="py-2.5 rounded-xl bg-red-600 text-white">
                {confirmErase ? 'Tap again to erase' : 'Erase all records'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}