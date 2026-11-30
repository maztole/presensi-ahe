"use client";

import { useEffect } from "react";

/**
 * Registers the PWA service worker.
 *
 * Only runs in production builds: in `next dev` a cached service worker can
 * serve stale bundles and break hot reloading. To test the installable PWA
 * locally, run `npm run build && npm start` (localhost is a secure context).
 */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch((error) => {
          console.error("[PWA] Gagal mendaftarkan service worker:", error);
        });
    };

    if (document.readyState === "complete") {
      register();
      return;
    }

    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
