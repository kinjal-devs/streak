import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kinjal.streak',
  appName: 'Streak',
  webDir: 'www',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#0c1b15'
  }
};

export default config;
