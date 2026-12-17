import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = (env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/, '');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: target
        ? {
            '/api': {
              target,
              changeOrigin: true,
            },
          }
        : undefined,
    },
  };
});
