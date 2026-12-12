"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  Pizza,
  Store,
  User as UserIcon,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadApi, usersApi } from "@/lib/api-client";
import { useAuth } from "@/context/auth-context";
import {
  getDashboardPathByRole,
  validatePasswordStrength,
} from "@/lib/constants";
import { fileToBase64 } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role") === "vendor" ? "vendor" : "customer";
  const { user, isAuthenticated, isLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "vendor">(initialRole);
  const [businessName, setBusinessName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [isLoading, isAuthenticated, user, router]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    let accountCreated = false;

    if (name.trim().length < 2) {
      setErrorMsg("Full name must be at least 2 characters.");
      return;
    }

    const passwordErr = validatePasswordStrength(password);
    if (passwordErr) {
      setErrorMsg(passwordErr);
      return;
    }

    try {
      setSubmitting(true);

      const signUpPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: imageUrl.trim() || undefined,
        role,
        businessName:
          role === "vendor" && businessName.trim()
            ? businessName.trim()
            : undefined,
      } as Parameters<typeof signUp.email>[0] & {
        role: "customer" | "vendor";
        businessName?: string;
      };

      const res = await signUp.email(signUpPayload);

      if (res?.error) {
        const msg = res.error.message || "Could not create account.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }
      accountCreated = true;

      // If user picked a local profile image file, upload it via authenticated ImgBB endpoint
      if (selectedFile) {
        try {
          const base64 = await fileToBase64(selectedFile);
          const uploaded = await uploadApi.uploadImage(base64, selectedFile.name);
          await usersApi.updateMe({ image: uploaded.url });
        } catch {
          toast.warning(
            "Account created, but profile image upload failed. You can update it in Profile Settings."
          );
        }
      }

      const profile = await refreshUser();
      if (!profile) {
        toast.success("Account created. Please sign in to continue.");
        router.replace("/sign-in?registered=1");
        return;
      }

      toast.success("Welcome to PizzaHub!");
      router.replace(getDashboardPathByRole(profile.role));
    } catch (err) {
      if (accountCreated) {
        const msg =
          "Account created, but its session could not be loaded. Please sign in to continue.";
        toast.error(msg);
        router.replace("/sign-in?registered=1");
        return;
      }
      const msg =
        err instanceof Error ? err.message : "Registration failed. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (googleLoading || submitting) return;
    setErrorMsg(null);
    try {
      setGoogleLoading(true);
      const origin = window.location.origin;
      const result = await signIn.social({
        provider: "google",
        callbackURL: `${origin}/dashboard`,
      });
      if (result?.error) {
        throw new Error(
          result.error.message || "Google sign-up could not be started."
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Google sign-up could not be started.";
      setErrorMsg(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-lg items-center px-4 py-12">
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d63626] to-[#f27d24] text-white">
            <Pizza className="h-6 w-6" />
          </div>
          <CardTitle className="font-display text-2xl">
            Create Your PizzaHub Account
          </CardTitle>
          <p className="mt-1 text-sm text-[#6b5e57]">
            Join as a hungry customer or partner with us as a local vendor.
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSignUp} className="space-y-4">
            {/* Role Selector */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c413b]">
                Account Role
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                    role === "customer"
                      ? "border-[#d63626] bg-[#fff1e6] text-[#d63626]"
                      : "border-[#eadfd3] bg-white text-[#4c413b] hover:bg-[#f7f0e8]"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole("vendor")}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                    role === "vendor"
                      ? "border-[#d63626] bg-[#fff1e6] text-[#d63626]"
                      : "border-[#eadfd3] bg-white text-[#4c413b] hover:bg-[#f7f0e8]"
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Vendor
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                <UserIcon className="h-3.5 w-3.5 text-[#d63626]" />
                Full Name
              </label>
              <Input
                id="signup-name"
                type="text"
                required
                minLength={2}
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {role === "vendor" && (
              <div>
                <label
                  htmlFor="signup-business"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <Store className="h-3.5 w-3.5 text-[#f27d24]" />
                  Restaurant / Kitchen Name (Optional)
                </label>
                <Input
                  id="signup-business"
                  type="text"
                  placeholder="Brick Oven Pizzeria"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                <Mail className="h-3.5 w-3.5 text-[#d63626]" />
                Email Address
              </label>
              <Input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                <Lock className="h-3.5 w-3.5 text-[#d63626]" />
                Password
              </label>
              <Input
                id="signup-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="mt-1 text-[11px] text-[#6b5e57]">
                Must be at least 6 characters with 1 uppercase and 1 lowercase letter.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="signup-image"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#f27d24]" />
                Profile Image (Optional)
              </label>
              <Input
                id="signup-image"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-[#6b5e57] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#f7f0e8] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1a1614] hover:file:bg-[#efe4d8]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={submitting || googleLoading}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                `Create ${role === "vendor" ? "Vendor" : "Customer"} Account`
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#eadfd3]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-[#9c8f86]">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            disabled={googleLoading || submitting}
            onClick={handleGoogleSignUp}
          >
            {googleLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Connecting to Google...
              </>
            ) : (
              <>
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google (Customer)
              </>
            )}
          </Button>

          <p className="text-center text-sm text-[#6b5e57]">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-[#d63626] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#d63626]" />
        </div>
      }
    >
      <SignUpContent />
    </Suspense>
  );
}
