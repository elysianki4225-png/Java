import { defineConfig } from 'vite';

export default defineConfig({
  // 相对路径同时支持用户站点、项目子路径和静态服务器。
  base: './',
  build: { rollupOptions: { input: ['index.html', 'recovery.html'] } },
  server: { host: '0.0.0.0', allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true }
});
