"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Crown, ImagePlus, Loader2, PackagePlus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { ApiError, menuApi, statsApi, uploadApi } from "@/lib/api-client";
import { FREE_PLAN_MAX_ITEMS, PIZZA_CATEGORIES } from "@/lib/constants";
import { fileToBase64 } from "@/lib/utils";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

export default function VendorAddItemPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState<string>(PIZZA_CATEGORIES[0].name);
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [atFreeLimit, setAtFreeLimit] = useState(false);

  useEffect(() => {
    let active = true;
    const checkLimit = async () => {
      try {
        const stats = await statsApi.getVendorStats();
        if (!active) return;
        const used = (stats.activeMenuCount || 0) + (stats.pendingMenuCount || 0);
        if (stats.subscriptionPlan !== "premium" && used >= FREE_PLAN_MAX_ITEMS) {
          setAtFreeLimit(true);
        }
      } catch {
        // Backend will still enforce the limit on POST /api/menu-items
      }
    };
    checkLimit();
    return () => {
      active = false;
    };
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const base64 = await fileToBase64(file);
      const res = await uploadApi.uploadImage(base64, file.name);
      setImages((prev) => [...prev, res.url]);
      toast.success("Image uploaded to ImgBB.");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        toast.error("Please enter a valid HTTP or HTTPS image URL.");
        return;
      }
      setImages((prev) => [...prev, trimmed]);
      setImageUrlInput("");
    } catch {
      toast.error("Please enter a valid URL.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      toast.error("Price must be a positive number.");
      return;
    }
    if (images.length === 0) {
      toast.error("Please upload or add at least one image.");
      return;
    }

    try {
      setSubmitting(true);
      await menuApi.createItem({
        itemName: itemName.trim(),
        category,
        description: description.trim(),
        price: numPrice,
        location: location.trim(),
        images,
        isAvailable,
        discountPercent: Number(discountPercent) || 0,
        isFeatured,
      });
      toast.success("Menu item submitted and pending admin approval!");
      router.push("/dashboard/vendor/menu-items");
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to create menu item.";
      toast.error(msg);
      if (err instanceof ApiError && err.status === 403) {
        setAtFreeLimit(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RoleGuard allowedRoles={["vendor"]}>
      <DashboardShell
        role="vendor"
        title="Add Menu Item"
        subtitle="Publish a new pizza or side dish. New items require admin approval before appearing publicly."
      >
        {atFreeLimit && user?.subscriptionPlan !== "premium" && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <Crown className="h-4 w-4 text-[#f27d24]" />
                Free Plan Limit Reached ({FREE_PLAN_MAX_ITEMS} Active/Pending Items)
              </p>
              <p className="text-xs text-amber-800">
                Upgrade to Vendor Premium for unlimited menu items, a verified
                Premium badge, and featured placement.
              </p>
            </div>
            <Link href="/dashboard/vendor/subscription">
              <Button variant="secondary" size="sm">
                Upgrade to Premium
              </Button>
            </Link>
          </div>
        )}

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Menu Item Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                  Item Name
                </label>
                <Input
                  required
                  minLength={2}
                  placeholder="Truffle Mushroom Margherita"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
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
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                    Price (USD)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.5"
                    required
                    placeholder="18.50"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                    Delivery Location / City
                  </label>
                  <Input
                    required
                    minLength={2}
                    placeholder="Brooklyn, NY"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                    Discount % (0 - 80)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="80"
                    placeholder="0"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 rounded-xl bg-[#fbf5ee] px-4 py-3 text-xs font-semibold text-[#4c413b]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[#d63626]"
                  />
                  Available for Order (Kitchen Open)
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#d63626]"
                  />
                  Mark as Featured Pizza
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                  Description
                </label>
                <Textarea
                  required
                  minLength={5}
                  rows={3}
                  placeholder="Hand-stretched sourdough crust, roasted cremini mushrooms, fresh basil, and truffle oil..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Images */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                  Menu Photos (ImgBB Upload or URL)
                </label>

                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#eadfd3] bg-[#fbf5ee] px-4 py-2.5 text-xs font-semibold text-[#1a1614] hover:bg-[#f3e8dc]">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4 text-[#d63626]" />
                    )}
                    {uploading ? "Uploading to ImgBB..." : "Upload Image File"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <Input
                    type="url"
                    placeholder="Or paste an image URL (https://...)"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddImageUrl}
                  >
                    Add URL
                  </Button>
                </div>

                {images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {images.map((img, i) => (
                      <div
                        key={`${img}-${i}`}
                        className="group relative h-20 w-24 overflow-hidden rounded-xl border border-[#eadfd3]"
                      >
                        <Image
                          src={img}
                          alt={`Uploaded preview ${i + 1}`}
                          unoptimized
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="absolute right-1 top-1 cursor-pointer rounded-md bg-black/70 p-1 text-white opacity-90 hover:bg-red-600"
                          aria-label="Remove image"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting || uploading || atFreeLimit}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <PackagePlus className="h-4 w-4" />
                    Submit Menu Item
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </DashboardShell>
    </RoleGuard>
  );
}
