import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.pontoprogestao.app",
  appName: "Ponto Pro Gestão",
  webDir: "capacitor-shell",
  backgroundColor: "#03446C",
  server: {
    url: "https://vippontopro.app/quiosque",
    cleartext: false,
  },
};

export default config;