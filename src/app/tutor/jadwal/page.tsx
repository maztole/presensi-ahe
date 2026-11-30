"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TutorScheduleRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/tutor/presensi");
  }, [router]);

  return (
    <div className="p-8 text-center text-slate-500">
      Mengalihkan ke halaman presensi mengajar...
    </div>
  );
}
