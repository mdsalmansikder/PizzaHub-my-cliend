import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SubscriptionCancelPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-14">
      <Card className="w-full">
        <CardContent className="space-y-6 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <XCircle className="h-9 w-9" />
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold text-[#1a1614]">
              Payment Cancelled
            </h1>
            <p className="mt-2 text-sm text-[#6b5e57]">
              No charges were made. Your vendor account remains on its current
              plan, and you can upgrade to Vendor Premium anytime.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/dashboard/vendor/subscription">
              <Button variant="primary">Return to Subscription</Button>
            </Link>
            <Link href="/menu">
              <Button variant="outline">Browse Menu</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
