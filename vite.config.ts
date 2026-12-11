/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeManifestIcons: false,
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,jpg,webp,ttf,woff2}'],
      },
      manifest: {
        name: 'EQmate',
        short_name: 'EQmate',
        description: 'Equipment Borrowing and Tracking System',
        theme_color: '#d2dbff',
        background_color: '#d2dbff',
        display: 'standalone',
        start_url: '/',
        // TODO(OQ-E): icon artwork not provided yet. public/icons/icon-192.png and
        // icon-512.png (+ a maskable variant) do not exist, so the app is not installable
        // until the user supplies the artwork. Do not invent placeholder icons.
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    // https://stackoverflow.com/a/74430384
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
})
