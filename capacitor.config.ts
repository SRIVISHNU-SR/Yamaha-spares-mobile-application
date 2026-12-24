import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yamahashop.pos',
  appName: 'Yamaha Spares POS',
  webDir: 'dist',
  backgroundColor: '#061E4A',
  plugins: {
    SystemBars: { style: 'DARK' },
  },
};

export default config;
