import { Badge } from "@/components/ui/badge";

const statusVariantMap: Record<
  string,
  "success" | "warning" | "danger" | "default" | "primary" | "secondary"
> = {
  approved: "success",
  accepted: "success",
  delivered: "success",
  completed: "success",
  renewed: "success",
  preparing: "primary",
  out_for_delivery: "secondary",
  premium: "secondary",
  pending: "warning",
  rejected: "danger",
  cancelled: "default",
  inactive: "default",
  unavailable: "default",
  failed: "danger",
  free: "default",
};

export function StatusBadge({ status }: { status: string }) {
  const variant = statusVariantMap[status.toLowerCase()] || "default";
  return <Badge variant={variant}>{status.replace(/_/g, " ")}</Badge>;
}
