"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Receipt } from "lucide-react";
import { adminApi, ApiError } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/constants";
import type { PaginationMeta, Transaction } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getTransactions({ page, limit: 20 });
        if (!active) return;
        setTransactions(res.transactions || []);
        setPagination(res.pagination);
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof ApiError
              ? err.message
              : "Failed to load transactions."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Platform Transactions"
        subtitle="Verified Stripe subscription payments and renewal records."
      >
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Receipt className="mx-auto h-10 w-10 text-[#d63626]/60" />
              <p className="mt-3 text-sm text-[#6b5e57]">
                No Stripe subscription transactions have been recorded yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <Card key={tx._id}>
                <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#1a1614]">
                        {tx.plan.toUpperCase()} Subscription •{" "}
                        {formatCurrency(tx.amount, tx.currency)}
                      </span>
                      <StatusBadge status={tx.status} />
                    </div>
                    <p className="text-xs text-[#6b5e57]">
                      Vendor #{tx.vendorId.slice(-6)} •{" "}
                      {formatDateTime(tx.createdAt)}
                    </p>
                    <p className="font-mono text-[11px] text-[#9c8f86]">
                      Stripe Session: {tx.stripeSessionId}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            <span className="text-xs font-semibold text-[#6b5e57]">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
