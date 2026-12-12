"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function VendorDashboardAliasPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/vendor");
  }, [router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#d63626]" />
    </div>
  );
}
