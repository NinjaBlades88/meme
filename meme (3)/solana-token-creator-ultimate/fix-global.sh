#!/bin/bash

echo "🔧 Applying Global Polyfill Fix"
echo "==============================="
echo ""

cd "$(dirname "$0")"

# Update vite.config.js with optimizeDeps
cat > frontend/vite.config.js << 'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
  },
  define: {
    'global': 'globalThis',
    'process.env': {}
  },
  resolve: {
    alias: {
      'stream': 'stream-browserify',
      'buffer': 'buffer'
    }
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis'
      }
    }
  }
});
EOF

echo "✅ Vite config updated with global polyfill"
echo ""
echo "Now:"
echo "  1. Stop the dev server (Ctrl+C)"
echo "  2. Run: npm run dev"
echo "  3. Hard refresh: Ctrl+Shift+R"
