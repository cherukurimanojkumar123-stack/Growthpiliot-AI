import type { CapacitorConfig } from '@capacitor/cli';

const serverUrl = process.env['CAPACITOR_SERVER_URL'];

if (!serverUrl || !serverUrl.startsWith('https://')) {
  throw new Error('CAPACITOR_SERVER_URL must be set to the deployed HTTPS GrowthPilot URL.');
}

const config: CapacitorConfig = {
  appId: 'com.growthpilot.ai',
  appName: 'GrowthPilot AI',
  webDir: 'dist',
  server: {
    // The APK loads the deployed application so API calls, login and database
    // access use the same production origin as the browser app.
    url: serverUrl,
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
