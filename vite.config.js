import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    base44({
      // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true'
    }),
    react(),
  ],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Vendor splitting: heavy libraries live in their own chunks and are
        // only fetched when a screen that needs them is opened.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          const path = id.replace(/\\/g, '/');
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(path)) return 'vendor-react';
          if (/node_modules\/(recharts|d3-[a-z]+|victory-[a-z]+|react-smooth|internmap)\//.test(path)) return 'vendor-charts';
          if (/node_modules\/(jspdf|html2canvas|canvg|dompurify|fflate)\//.test(path)) return 'vendor-pdf';
          if (/node_modules\/three\//.test(path)) return 'vendor-three';
          if (/node_modules\/(react-quill|react-quill-new|quill)\//.test(path)) return 'vendor-editor';
          if (/node_modules\/(react-leaflet|leaflet|@react-leaflet)\//.test(path)) return 'vendor-maps';
          if (/node_modules\/(@radix-ui|lucide-react|framer-motion|cmdk|vaul|embla-carousel-react|@hello-pangea|react-day-picker|react-resizable-panels)\//.test(path)) return 'vendor-ui';
          if (/node_modules\/(@tanstack|@base44|axios|date-fns|moment|lodash|zod|react-hook-form|class-variance-authority|clsx|tailwind-merge)\//.test(path)) return 'vendor-utils';
          return 'vendor';
        }
      }
    }
  }
});