import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // 本地开发时，如果用 `npm run dev`（而不是 `vercel dev`），
      // /api 请求不会自动生效，需要用 vercel dev 来跑通 serverless function。
    },
  },
});
