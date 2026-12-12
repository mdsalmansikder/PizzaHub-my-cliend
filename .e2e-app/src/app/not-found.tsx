import Link from "next/link";
import { Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#fff1e6] text-[#d63626]">
        <Pizza className="h-10 w-10" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#d63626]">
        404 — Slice Not Found
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#1a1614]">
        Looks Like This Page Left the Oven
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6b5e57]">
        The route you requested does not exist or may have been moved. Head back
        to the homepage or explore our fresh pizza menu.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
        <Link href="/menu">
          <Button variant="outline">Browse Menu</Button>
        </Link>
      </div>
    </div>
  );
}
