import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { attachOfficeConverterMiddleware } from './server/officeConverter.mjs';

function asahimasNativeOfficePlugin() {
  return {
    name: 'asahimas-native-office',
    configureServer(server: { middlewares: any }) {
      attachOfficeConverterMiddleware(server.middlewares);
    },
    configurePreviewServer(server: { middlewares: any }) {
      attachOfficeConverterMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/tools/',
  plugins: [react(), asahimasNativeOfficePlugin()],
  server: {
    port: 5191,
    host: true,
    strictPort: true,
  },
  preview: {
    port: 5190,
    host: true,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    include: [
      'pdfjs-dist',
      'pdf-lib',
      'jszip',
      'docx',
      'mammoth',
      'xlsx',
      'pptxgenjs',
      'jspdf',
      'jspdf-autotable',
      'qrcode',
      'file-saver',
      'tesseract.js',
      'docx-preview',
      'html2canvas',
    ],
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom', 'framer-motion'],
          'pdf-vendor': ['pdf-lib', 'pdfjs-dist', 'jspdf', 'jspdf-autotable'],
          'office-vendor': ['docx', 'mammoth', 'xlsx', 'pptxgenjs', 'jszip'],
        },
      },
    },
    chunkSizeWarningLimit: 2500,
  },
});
