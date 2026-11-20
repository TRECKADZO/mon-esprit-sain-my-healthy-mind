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
    chunkSizeWarningLimit: 1200
    // No manual chunk splitting: forcing React and the libraries that use it
    // into separate chunks broke the app at startup (blank page, console error
    // "Cannot read properties of undefined (reading 'createContext')").
    // Rollup already splits every page into its own lazy chunk.
  }
});