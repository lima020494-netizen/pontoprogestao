import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pontoprogestao.gestor',
  appName: 'Ponto Pro Gestor',
  webDir: 'capacitor-shell',
  backgroundColor: '#03446C',
  server: {
    url: 'https://vippontopro.app/gestor',
    cleartext: false,
  },
};

export default config;
