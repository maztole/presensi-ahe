"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PenggunaPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/pengguna/tutor");
  }, [router]);

  return null;
}
