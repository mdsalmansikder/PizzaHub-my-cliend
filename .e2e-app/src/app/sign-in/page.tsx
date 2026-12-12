"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Lock, Mail, Pizza } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { useAuth } from "@/context/auth-context";
import { getDashboardPathByRole } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function getSafeCallbackUrl(callbackUrl: string | null): string {
  return callbackUrl &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//")
    ? callbackUrl
    : "/dashboard";
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const registered = searchParams.get("registered") === "1";
  const { user, isAuthenticated, isLoading, refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      const target = callbackUrl
        ? getSafeCallbackUrl(callbackUrl)
        : getDashboardPathByRole(user.role);
      router.replace(target);
    }
  }, [isLoading, isAuthenticated, user, callbackUrl, router]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    try {
      setSubmitting(true);
      const res = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res?.error) {
        const msg = res.error.message || "Invalid email or password.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const profile = await refreshUser();
      if (!profile) {
        setErrorMsg(
          "Your account may be blocked or unavailable. Contact support if this persists."
        );
        return;
      }

      toast.success(`Welcome back, ${profile.name}!`);
      const target = callbackUrl
        ? getSafeCallbackUrl(callbackUrl)
        : getDashboardPathByRole(profile.role);
      router.replace(target);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to sign in. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setErrorMsg(null);
    try {
      setGoogleLoading(true);
      const origin = window.location.origin;
      const result = await signIn.social({
        provider: "google",
        callbackURL: `${origin}${getSafeCallbackUrl(callbackUrl)}`,
      });
      if (result?.error) {
        throw new Error(
          result.error.message || "Google sign-in could not be started."
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Google sign-in could not be started.";
      setErrorMsg(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md items-center px-4 py-12">
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d63626] to-[#f27d24] text-white">
            <Pizza className="h-6 w-6" />
          </div>
          <CardTitle className="font-display text-2xl">
            Sign In to PizzaHub
          </CardTitle>
          <p className="mt-1 text-sm text-[#6b5e57]">
            Access your customer orders, vendor kitchen, or admin console.
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {registered && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
            >
              Account created. Sign in with your new email and password.
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div>
              <label
                htmlFor="signin-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                <Mail className="h-3.5 w-3.5 text-[#d63626]" />
                Email Address
              </label>
              <Input
                id="signin-email"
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
                htmlFor="signin-password"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
              >
                <Lock className="h-3.5 w-3.5 text-[#d63626]" />
                Password
              </label>
              <Input
                id="signin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#eadfd3]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-[#9c8f86]">Or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            disabled={googleLoading}
            onClick={handleGoogleSignIn}
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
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
            )}
            Continue with Google
          </Button>

          <p className="text-center text-sm text-[#6b5e57]">
            New to PizzaHub?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-[#d63626] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#d63626]" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
