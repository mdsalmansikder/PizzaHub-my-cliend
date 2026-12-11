import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

export const authClient = createAuthClient({
  baseURL: SERVER_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export async function fetchAuthJwt(): Promise<string | null> {
  try {
    const res = await authClient.token();
    if (res?.data?.token) {
      return res.data.token;
    }
    return null;
  } catch {
    return null;
  }
}
