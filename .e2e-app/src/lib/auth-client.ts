import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

function resolveServerUrl(): string {
  const configuredUrl =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_SERVER_URL?.trim();

  if (!configuredUrl) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Set NEXT_PUBLIC_API_URL to the PizzaHub backend origin before building for production."
      );
    }
    return "http://localhost:8000";
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error(
      "NEXT_PUBLIC_API_URL must be an absolute backend origin, such as https://api.example.com."
    );
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  ) {
    throw new Error(
      "NEXT_PUBLIC_API_URL must be a backend origin without a path, query, or credentials."
    );
  }

  return url.origin;
}

export const SERVER_URL = resolveServerUrl();

export const authClient = createAuthClient({
  baseURL: SERVER_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export async function fetchAuthJwt(): Promise<string | null> {
  const res = await authClient.token();
  if (res?.error) {
    throw new Error(
      res.error.message || "Unable to retrieve the authenticated session token."
    );
  }
  return res?.data?.token || null;
}
