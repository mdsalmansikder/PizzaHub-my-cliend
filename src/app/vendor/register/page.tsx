"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { ApiError, uploadApi, usersApi } from "@/lib/api-client";
import { fileToBase64 } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const BUSINESS_CATEGORIES = [
  "Artisan Pizzeria",
  "Wood-Fired Kitchen",
  "Fast Casual Pizza",
  "Neapolitan Bakery",
  "Specialty & Gourmet",
];

export default function VendorRegisterPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, refreshUser } = useAuth();

  const [businessName, setBusinessName] = useState("");
  const [ownerNameInput, setOwnerNameInput] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState(BUSINESS_CATEGORIES[0]);
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const ownerName = ownerNameInput ?? user?.name ?? "";

  // Redirect logged-out visitors to Sign In and return to /vendor/register afterwards
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/sign-in?callbackUrl=%2Fvendor%2Fregister");
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      const msg = "Unsupported image format. Please choose JPEG, PNG, WEBP, or GIF.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      const msg = "Image file must be 5 MB or smaller.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);

    try {
      setUploading(true);
      const base64 = await fileToBase64(file);
      const res = await uploadApi.uploadImage(base64, file.name);
      setImage(res.url);
      toast.success("Restaurant logo uploaded!");
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Logo upload failed.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || uploading) return;

    if (businessName.trim().length < 2) {
      toast.error("Restaurant Name must be at least 2 characters.");
      return;
    }
    if (address.trim().length < 4) {
      toast.error("Restaurant Address must be at least 4 characters.");
      return;
    }
    if (location.trim().length < 2) {
      toast.error("City / Location must be at least 2 characters.");
      return;
    }

    try {
      setSubmitting(true);
      await usersApi.applyVendor({
        businessName: businessName.trim(),
        ownerName: ownerName.trim() || user?.name || undefined,
        phone: phone.trim() || undefined,
        address: address.trim(),
        location: location.trim(),
        category,
        bio: bio.trim() || undefined,
        image: image.trim() || undefined,
      });
      await refreshUser();
      toast.success("Vendor application submitted! Pending admin approval.");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not submit vendor application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#d63626]" />
        <p className="text-sm text-[#6b5e57]">Checking your account...</p>
      </div>
    );
  }

  // Approved Vendor -> link to Vendor Dashboard
  if (user.role === "vendor") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card>
          <CardContent className="space-y-5 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold text-[#1a1614]">
                You Are an Approved Vendor
              </h1>
              <p className="text-sm text-[#6b5e57]">
                Your restaurant{" "}
                <strong>{user.businessName || user.name}</strong> is active on
                PizzaHub. Manage your pizzas and incoming orders from your
                Vendor Dashboard.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/vendor/dashboard">
                <Button variant="primary" size="lg">
                  Open Vendor Dashboard
                </Button>
              </Link>
              <Link href={`/vendors/${user.id}`}>
                <Button variant="outline" size="lg">
                  View Public Storefront
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Admin -> link to Admin Dashboard
  if (user.role === "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card>
          <CardContent className="space-y-5 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff1e6] text-[#d63626]">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold text-[#1a1614]">
                Admin Account Detected
              </h1>
              <p className="text-sm text-[#6b5e57]">
                You are signed in as an Administrator. Review and approve
                pending vendor applications from the Admin Dashboard.
              </p>
            </div>
            <Link href="/admin/dashboard">
              <Button variant="primary" size="lg">
                Open Admin Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pending Vendor Applicant -> show pending status instead of form
  if (user.vendorApplicationStatus === "pending") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card>
          <CardContent className="space-y-5 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Clock className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold text-[#1a1614]">
                Vendor Application Pending
              </h1>
              <p className="text-sm text-[#6b5e57]">
                Thank you for applying! Your kitchen application is currently
                under review by a PizzaHub administrator.
              </p>
            </div>

            {user.vendorApplication && (
              <div className="rounded-xl border border-[#eadfd3] bg-[#fbf5ee] p-4 text-left text-xs text-[#4c413b] space-y-1.5">
                <p>
                  <strong>Restaurant:</strong>{" "}
                  {user.vendorApplication.businessName}
                </p>
                {user.vendorApplication.category && (
                  <p>
                    <strong>Category:</strong> {user.vendorApplication.category}
                  </p>
                )}
                {user.vendorApplication.address && (
                  <p>
                    <strong>Address:</strong> {user.vendorApplication.address}
                  </p>
                )}
                <p>
                  <strong>City:</strong> {user.vendorApplication.location}
                </p>
                {user.vendorApplication.bio && (
                  <p>
                    <strong>Description:</strong> {user.vendorApplication.bio}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/dashboard">
                <Button variant="outline">Go to My Dashboard</Button>
              </Link>
              <Link href="/menu">
                <Button variant="primary">Browse Marketplace</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const previewSrc = image || localPreview;

  // Logged-in Customer -> Vendor Registration Form
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d63626] to-[#f27d24] text-white">
            <Store className="h-6 w-6" />
          </div>
          <CardTitle className="font-display text-2xl">
            Become a PizzaHub Vendor
          </CardTitle>
          <p className="mt-1 text-sm text-[#6b5e57]">
            Register your independent pizza kitchen to list pizzas and receive
            customer orders directly.
          </p>
          {user.vendorApplicationStatus === "rejected" && (
            <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              Your previous application was not approved. You can update your
              details and submit a new application below.
            </p>
          )}
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Image Preview & Upload */}
            <div className="space-y-3 rounded-xl border border-[#eadfd3] bg-[#fbf5ee] p-4">
              <div className="flex flex-wrap items-center gap-4">
                {previewSrc ? (
                  <Image
                    src={previewSrc}
                    alt="Kitchen Logo Preview"
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 rounded-full border border-[#eadfd3] bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#d63626] border border-[#eadfd3]">
                    <Store className="h-7 w-7" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#eadfd3] bg-white px-4 py-2 text-xs font-semibold text-[#1a1614] hover:bg-[#f7f0e8]">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4 text-[#d63626]" />
                    )}
                    {uploading
                      ? "Uploading to ImgBB..."
                      : "Upload Restaurant Logo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={uploading}
                    />
                  </label>
                  <p className="text-[11px] text-[#6b5e57]">
                    JPEG, PNG, WEBP, or GIF up to 5 MB (or paste an image URL below).
                  </p>
                </div>
              </div>

              {uploadError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {uploadError}
                </p>
              )}

              <div>
                <label
                  htmlFor="vr-image-url"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Restaurant Image URL (Auto-filled on upload or paste URL)
                </label>
                <Input
                  id="vr-image-url"
                  type="url"
                  placeholder="https://i.ibb.co/..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="vr-business"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <Store className="h-3.5 w-3.5 text-[#d63626]" />
                  Restaurant Name
                </label>
                <Input
                  id="vr-business"
                  required
                  minLength={2}
                  placeholder="Brick Oven Pizzeria"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="vr-category"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  Business Category
                </label>
                <select
                  id="vr-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#eadfd3] bg-white px-3 text-sm"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="vr-owner"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#6b5e57]" />
                  Owner Name
                </label>
                <Input
                  id="vr-owner"
                  required
                  minLength={2}
                  value={ownerName}
                  onChange={(e) => setOwnerNameInput(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                  Account Email (Read-Only)
                </label>
                <Input value={user.email} disabled />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="vr-phone"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#6b5e57]" />
                  Phone Number
                </label>
                <Input
                  id="vr-phone"
                  type="tel"
                  required
                  placeholder="+880 1XXX-XXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="vr-location"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#f27d24]" />
                  City
                </label>
                <Input
                  id="vr-location"
                  required
                  minLength={2}
                  placeholder="Gulshan, Dhaka"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="vr-address"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                Restaurant Address
              </label>
              <Input
                id="vr-address"
                required
                minLength={4}
                placeholder="House 12, Road 45, Gulshan-2"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="vr-bio"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                Restaurant Description
              </label>
              <Textarea
                id="vr-bio"
                rows={3}
                maxLength={400}
                placeholder="Tell customers about your wood-fired crust, specialty toppings, and fresh ingredients..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={submitting || uploading}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                "Submit Vendor Application"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
