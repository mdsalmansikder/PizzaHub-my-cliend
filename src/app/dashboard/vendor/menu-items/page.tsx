"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  Edit3,
  EyeOff,
  Loader2,
  PackagePlus,
  Trash2,
  X,
} from "lucide-react";
import { ApiError, menuApi } from "@/lib/api-client";
import { formatCurrency, PIZZA_CATEGORIES } from "@/lib/constants";
import type { MenuItem, MenuItemStatus } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function VendorMenuItemsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<MenuItemStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await menuApi.getVendorMyItems(statusFilter);
      setItems(res.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadItems();
    }, 0);
    return () => clearTimeout(t);
  }, [loadItems]);

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setEditName(item.itemName);
    setEditCategory(item.category);
    setEditPrice(String(item.price));
    setEditLocation(item.location);
    setEditDescription(item.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || savingEdit) return;
    const numPrice = Number(editPrice);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      toast.error("Price must be a positive number.");
      return;
    }
    try {
      setSavingEdit(true);
      const res = await menuApi.updateItem(editingItem._id, {
        itemName: editName.trim(),
        category: editCategory,
        price: numPrice,
        location: editLocation.trim(),
        description: editDescription.trim(),
      });
      toast.success(
        res.item.status === "pending" && editingItem.status !== "pending"
          ? "Menu item updated and resubmitted for admin approval."
          : "Menu item updated."
      );
      setEditingItem(null);
      await loadItems();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update menu item."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    if (busyId) return;
    const nextAvailable = item.isAvailable === false;
    try {
      setBusyId(item._id);
      await menuApi.updateItem(item._id, { isAvailable: nextAvailable });
      toast.success(
        nextAvailable
          ? "Pizza marked as available in marketplace."
          : "Pizza marked as temporarily unavailable."
      );
      await loadItems();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update availability."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeactivate = async (id: string) => {
    if (busyId) return;
    try {
      setBusyId(id);
      await menuApi.updateItem(id, { status: "inactive" });
      toast.success("Menu item marked as inactive.");
      await loadItems();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not deactivate item."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (busyId) return;
    try {
      setBusyId(id);
      await menuApi.deleteItem(id);
      toast.success("Menu item deleted.");
      await loadItems();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not delete item."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["vendor"]}>
      <DashboardShell
        role="vendor"
        title="My Menu Items"
        subtitle="Track approval status, edit details, deactivate, or remove your menu listings."
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["", "pending", "approved", "rejected", "inactive"] as const).map(
              (st) => (
                <button
                  key={st || "all"}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    statusFilter === st
                      ? "bg-[#d63626] text-white"
                      : "bg-[#f7f0e8] text-[#4c413b] hover:bg-[#efe4d8]"
                  }`}
                >
                  {st || "All"}
                </button>
              )
            )}
          </div>

          <Link href="/dashboard/vendor/add-item">
            <Button variant="primary" size="sm">
              <PackagePlus className="h-4 w-4" />
              Add Menu Item
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={loadItems}>
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center">
              <p className="text-sm text-[#6b5e57]">
                No menu items found for the selected filter.
              </p>
              <Link href="/dashboard/vendor/add-item">
                <Button variant="primary" size="sm" className="mt-4">
                  Create Your First Item
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item._id}>
                <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f7f0e8]">
                      <Image
                        src={item.images?.[0] || "/pizza-placeholder.svg"}
                        alt={item.itemName}
                        unoptimized
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-[#1a1614]">
                          {item.itemName}
                        </h3>
                        <StatusBadge status={item.status} />
                        {item.isAvailable === false && (
                          <StatusBadge status="unavailable" />
                        )}
                      </div>
                      <p className="text-xs text-[#6b5e57]">
                        {item.category} • {item.location} •{" "}
                        <strong className="text-[#1a1614]">
                          {formatCurrency(item.price)}
                        </strong>
                      </p>
                      <p className="line-clamp-1 text-xs text-[#6b5e57]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleAvailability(item)}
                      disabled={busyId === item._id}
                    >
                      {item.isAvailable === false ? "Mark Available" : "Mark Unavailable"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(item)}
                      disabled={busyId === item._id}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    {item.status !== "inactive" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeactivate(item._id)}
                        disabled={busyId === item._id}
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Deactivate
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(item._id)}
                      disabled={busyId === item._id}
                    >
                      {busyId === item._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Modal */}
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-[#eadfd3] bg-white p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#1a1614]">
                  Edit Menu Item
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="cursor-pointer rounded-lg p-1 text-[#6b5e57] hover:bg-[#f7f0e8]"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#4c413b]">
                    Item Name
                  </label>
                  <Input
                    required
                    minLength={2}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#4c413b]">
                      Category
                    </label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#eadfd3] bg-white px-3 text-sm"
                    >
                      {PIZZA_CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#4c413b]">
                      Price (USD)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.5"
                      required
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#4c413b]">
                    Location
                  </label>
                  <Input
                    required
                    minLength={2}
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#4c413b]">
                    Description
                  </label>
                  <Textarea
                    required
                    minLength={5}
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingItem(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={savingEdit}>
                    {savingEdit ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
