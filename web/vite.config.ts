import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'next-intl': path.resolve(__dirname, 'src/shims/intl.tsx'),
      'next/navigation': path.resolve(__dirname, 'src/shims/next-navigation.ts')
    }
  }
});
