"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { ExternalLink, ImagePlus, Loader2, Save, Store } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { ApiError, uploadApi, usersApi } from "@/lib/api-client";
import { fileToBase64 } from "@/lib/utils";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

export default function VendorProfilePage() {
  const { user, refreshUser } = useAuth();
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [businessInput, setBusinessInput] = useState<string | null>(null);
  const [locationInput, setLocationInput] = useState<string | null>(null);
  const [bioInput, setBioInput] = useState<string | null>(null);
  const [imageInput, setImageInput] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const name = nameInput ?? user?.name ?? "";
  const businessName = businessInput ?? user?.businessName ?? "";
  const location = locationInput ?? user?.location ?? "";
  const bio = bioInput ?? user?.bio ?? "";
  const image = imageInput ?? user?.image ?? "";

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const base64 = await fileToBase64(file);
      const res = await uploadApi.uploadImage(base64, file.name);
      setImageInput(res.url);
      toast.success("Logo uploaded! Click Save Changes to apply.");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    try {
      setSaving(true);
      await usersApi.updateMe({
        name: name.trim(),
        businessName: businessName.trim() || undefined,
        location: location.trim() || null,
        bio: bio.trim() || null,
        image: image.trim() || null,
      });
      await refreshUser();
      toast.success("Vendor profile updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <RoleGuard allowedRoles={["vendor"]}>
      <DashboardShell
        role="vendor"
        title="Restaurant & Profile Settings"
        subtitle="Manage your vendor display name, kitchen title, and brand avatar."
      >
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Vendor Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="flex items-center gap-4">
                {image ? (
                  <Image
                    src={image}
                    alt={businessName || name || "Vendor"}
                    unoptimized
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full border border-[#eadfd3] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fff1e6] text-[#d63626]">
                    <Store className="h-7 w-7" />
                  </div>
                )}

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#eadfd3] bg-white px-4 py-2 text-xs font-semibold text-[#1a1614] hover:bg-[#f7f0e8]">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-[#d63626]" />
                  )}
                  {uploading ? "Uploading..." : "Upload Kitchen Logo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                  Email (Read-Only)
                </label>
                <Input value={user?.email || ""} disabled />
              </div>

              <div>
                <label
                  htmlFor="vendor-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Owner Full Name
                </label>
                <Input
                  id="vendor-name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="vendor-business"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Restaurant / Kitchen Name
                </label>
                <Input
                  id="vendor-business"
                  minLength={2}
                  placeholder="Brick Oven Pizzeria"
                  value={businessName}
                  onChange={(e) => setBusinessInput(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="vendor-img"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Avatar / Logo URL (Optional)
                </label>
                <Input
                  id="vendor-img"
                  type="url"
                  placeholder="https://..."
                  value={image}
                  onChange={(e) => setImageInput(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="vendor-location"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Kitchen Location / City
                </label>
                <Input
                  id="vendor-location"
                  placeholder="Brooklyn, NY"
                  value={location}
                  onChange={(e) => setLocationInput(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="vendor-bio"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Restaurant Bio / Story (Optional)
                </label>
                <Textarea
                  id="vendor-bio"
                  rows={3}
                  maxLength={400}
                  placeholder="Wood-fired Neapolitan sourdough pizzas made fresh to order..."
                  value={bio}
                  onChange={(e) => setBioInput(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" variant="primary" disabled={saving || uploading}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
                {user?.id && (
                  <Link href={`/vendors/${user.id}`}>
                    <Button type="button" variant="outline">
                      <ExternalLink className="h-4 w-4" />
                      View Public Restaurant Page
                    </Button>
                  </Link>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </DashboardShell>
    </RoleGuard>
  );
}
