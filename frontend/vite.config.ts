import react from '@vitejs/plugin-react'
import svgr from "vite-plugin-svgr";
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url';


// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), svgr()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true,
                // followRedirects: true,
            },
        },
    },
})
