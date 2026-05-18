import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Set base path for GitHub Pages (repo name "fbh-tool").
// In dev the base is '/' so local hot reload still works at root.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/fbh-tool/' : '/',
  server: { port: 5173, strictPort: false, open: false },
}));
