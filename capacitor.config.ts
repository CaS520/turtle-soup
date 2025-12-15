import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.turtlesoup.ai',
  appName: '海龟汤幻境',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;