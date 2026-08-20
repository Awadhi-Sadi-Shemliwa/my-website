import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seo } from './plugins/seo';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), seo()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
    port: 5173,
  },
  build: {
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks: {
          // The globe runs on the WebGPU build; the other scenes on plain three
          // + r3f. Keep them in separate chunks so the hero doesn't drag in r3f.
          'three-webgpu': ['three/webgpu', 'three/tsl'],
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['framer-motion'],
          vendor: ['react', 'react-dom', 'react-router-dom', 'zustand', 'lucide-react'],
        },
      },
    },
  },
});
