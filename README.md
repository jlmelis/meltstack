# MeltStack

A mobile-first, offline-capable Progressive Web App (PWA) for calculating precious and base metal melt values of U.S. coins and bullion. Built with React, TypeScript, Vite, and Tailwind CSS for instant reference at coin shops, estate sales, and flea markets.

## Features

- **U.S. Coin & Bullion Catalog**:
  - **90% "Junk" Silver** (`1892–1964`): Dimes, Quarters, Half Dollars, and Morgan / Peace Dollars
  - **40% & 35% Silver**: 40% Kennedy Halves (`1965–1970`), 35% War Nickels (`1942–1945`), and 40% Eisenhower Dollars
  - **.999 Fine Silver Bullion**: American Silver Eagles (1 oz) and America the Beautiful Quarters (5 oz)
  - **U.S. Gold**: .9999 Gold Buffalo, .9167 American Gold Eagles (1 oz, 1/2 oz, 1/4 oz, 1/10 oz), and Pre-1933 U.S. Gold ($20, $10, $5, $2.50)
  - **Base Metal Coins**: 95% Copper Cents (`1909–1982`), 97.5% Zinc Cents, Cupronickel Nickels, and Clad Dimes/Quarters/Halves
- **Live & Cached Spot Pricing**:
  - Fetches live Gold (`XAU`) and Silver (`XAG`) USD spot prices from CORS-friendly public feeds (`api.gold-api.com` primary, with `currency-api` CDN & Cloudflare Pages mirror fallbacks)
  - Caches spot rates with timestamps in `localStorage` for full offline operation
  - Supports custom manual dealer overrides for all metals (Gold, Silver, plus optional Copper/Nickel/Zinc per lb)
- **$1 Face Value Junk Silver Calculator**: Dedicated tab to compute melt value, ASW troy ounces, and dealer `× Face` multipliers using either circulated (`0.715 ozt/$1`), exact mint (`0.7234 ozt/$1`), or 40% (`0.2958 ozt/$1`) weight standards
- **Sticky Stack Tally Drawer**: Persistent bottom summary showing total melt value, total face value, and ASW/AGW troy ounces, expanding into an itemized lot breakdown persisted in `localStorage`
- **Offline PWA Support**: Configured with `vite-plugin-pwa` (Workbox precaching), `public/manifest.json`, iOS/Android icons, and an in-app install prompt
- **Light & Dark Themes**: Automatic system preference detection on first load plus a persistent manual Sun/Moon toggle

## Project Structure

```text
├── public/
│   ├── manifest.json            # Web App Manifest
│   ├── icon.svg                 # Vector app icon
│   ├── apple-touch-icon.png     # 180x180 iOS home screen icon
│   ├── pwa-192x192.png          # 192x192 Android/PWA icon
│   ├── pwa-512x512.png          # 512x512 Android/PWA icon
│   └── pwa-maskable-512x512.png # Maskable icon with safe-zone padding
├── src/
│   ├── components/
│   │   ├── CategoryTabs.tsx         # Search & coin category filters
│   │   ├── CoinCard.tsx             # Unit melt readout & thumb-friendly steppers
│   │   ├── Header.tsx               # App wordmark, PWA install & theme toggle
│   │   ├── JunkSilverCalculator.tsx # $1 Face Value calculator tab
│   │   ├── PWAInstallButton.tsx     # Chromium prompt & iOS Safari install guide
│   │   ├── SpotEditModal.tsx        # Manual dealer spot rate override dialog
│   │   ├── SpotTickerBar.tsx        # Sticky live/cached Gold & Silver ticker
│   │   └── StackDrawer.tsx          # Sticky bottom tally & itemized breakdown
│   ├── data/
│   │   └── coins.ts                 # Typed U.S. coin specs & melt math
│   ├── hooks/
│   │   ├── useOnlineStatus.ts       # Network connectivity listener
│   │   ├── usePWAInstall.ts         # beforeinstallprompt & standalone detection
│   │   └── useStack.ts              # Lot quantities, FV lots & totals
│   ├── services/
│   │   └── spotService.ts           # Live Gold/Silver feeds & localStorage cache
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Local Development

```bash
npm install
npm run dev
```

Run typechecking and production build:

```bash
npm run lint
npm run build
npm run preview
```

## Deploying to Cloudflare Pages

1. Push this repository to GitHub.
2. In the **Cloudflare Dashboard**, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repository and configure the build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Deploy. Cloudflare Pages serves `dist/` over HTTPS with automatic edge caching for the Workbox service worker (`sw.js`) and `manifest.json`.
