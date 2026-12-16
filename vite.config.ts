/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

// Kõik failid (ka sisupakk) laetakse esimesel avamisel seadmesse.
// Pärast seda töötab äpp täiesti ilma võrguühenduseta.
// Kirjatüüp (Atkinson Hyperlegible Next) on äpi enda failides, mitte välisest serverist.
// NB: siia ei lisata väliseid fonte, CDN-e ega analüütikat. Ainus väline päring on küpsisteta
// anonüümne loendur (src/lib/counter.ts), mis võrguta ootab seadmes ja saadetakse hiljem.
export default defineConfig({
  base: './',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Ainult Ain',
        short_name: 'Ainult Ain',
        description: 'Iseõppe kordamisäpp. Töötab ilma võrguta, kontot pole vaja.',
        lang: 'et',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f4f3ee',
        theme_color: '#2f4a32',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,webmanifest,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true
      }
    })
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts']
  }
});
