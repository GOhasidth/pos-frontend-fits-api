import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/sales": { target: "http://localhost:5264", changeOrigin: true },
      "/topProducts": { target: "http://localhost:5264", changeOrigin: true },
      "/payments": { target: "http://localhost:5264", changeOrigin: true },
      "/pattern": { target: "http://localhost:5264", changeOrigin: true },
      "/productPredictions": { target: "http://localhost:5264", changeOrigin: true },
      "/productPrediction": { target: "http://localhost:5264", changeOrigin: true },
      "/employees": { target: "http://localhost:5264", changeOrigin: true },
    },
  },
})
