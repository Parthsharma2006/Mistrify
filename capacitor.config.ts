import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.mistrify.app",
  appName: "Mistrify",
  webDir: "out",
  server: {
    // During mobile development against local Next.js backend, set url to your LAN IP e.g. http://192.168.1.x:3000
    androidScheme: "https",
    cleartext: true,
  },
  android: {
    backgroundColor: "#F8F7FC",
    allowMixedContent: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#5925DC",
      showSpinner: false,
    },
  },
};

export default config;
