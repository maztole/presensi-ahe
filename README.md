This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## PWA (Install dari Browser)

Aplikasi ini sudah disiapkan sebagai **Progressive Web App** sehingga bisa
di-install ke home screen / desktop:

| File | Fungsi |
| --- | --- |
| `src/app/manifest.ts` | Web app manifest (`/manifest.webmanifest`) |
| `public/sw.js` | Service worker: offline fallback + cache aset statis |
| `public/offline.html` | Halaman fallback saat tidak ada koneksi |
| `public/icons/` | Icon PWA 192/512, maskable, dan apple-touch-icon |
| `src/components/pwa/PwaRegister.tsx` | Mendaftarkan service worker |
| `src/components/pwa/InstallAppPrompt.tsx` | Tombol "Pasang aplikasi" (Chromium) |

### Mengetes install secara lokal

Service worker hanya didaftarkan pada **production build** agar tidak
mengganggu hot reload saat `npm run dev`.

```bash
npm run build
npm start
```

Buka `http://localhost:3000` di Chrome/Edge, lalu klik ikon **Install** di
address bar (atau menu ⋮ → "Install E-Presensi"). `localhost` dihitung sebagai
secure context, jadi PWA tetap bisa diuji tanpa HTTPS.

Di server produksi, PWA **wajib** disajikan lewat **HTTPS**.

### Regenerate icon

Jika logo berubah, jalankan:

```bash
node scripts/generate-pwa-icons.mjs
```

Script memakai `sharp` (sudah tersedia melalui dependensi Next.js) dan
menimpa file di `public/icons/`.
