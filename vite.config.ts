import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base keeps asset paths working when served from a sub-path or embedded in an iframe.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true },
});
