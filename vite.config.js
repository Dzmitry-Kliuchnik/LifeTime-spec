import { defineConfig } from 'vite';

export default defineConfig({
  // Set project root to current directory
  root: './',
  
  // Public directory for static assets
  publicDir: 'public',
  
  // Build configuration
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    emptyOutDir: true,
    target: 'es2022' // Support top-level await
  },
  
  // Development server configuration
  server: {
    port: 5173, // Use Vite's default port
    host: '127.0.0.1', // Explicitly bind to localhost
    open: false,
    strictPort: false, // Allow port switching if occupied
    cors: true
  },
  
  // Resolve configuration for module imports
  resolve: {
    alias: {
      '@': '/src'
    }
  }
});