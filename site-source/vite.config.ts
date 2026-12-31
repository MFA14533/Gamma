import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readShowreel } from './scripts/showreel.mjs';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: { __GAMMA_SHOWREEL__: JSON.stringify(readShowreel('public')) },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
