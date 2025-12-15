import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    base: './',
    plugins: [react()],
    define: {
      // Injecting the user-provided API Key directly
      'process.env.API_KEY': JSON.stringify("AIzaSyAA5TqVkXmKs_E7RzSW74u_I-gLC6fXe6E")
    }
  };
});