import { cookies } from "next/headers";
import { createPrivateKey, createSign } from "node:crypto";
import { createSession } from "@/lib/auth-session";
import { findOrCreateSocialAccount } from "@/lib/oauth";
import { NextResponse } from "next/server";

function appleClientSecret(): string {
  const teamId = process.env.APPLE_TEAM_ID;
  const keyId = process.env.APPLE_KEY_ID;
  const serviceId = process.env.APPLE_CLIENT_ID;
  const privateKeyPem = process.env.APPLE_PRIVATE_KEY;
  if (!teamId || !keyId || !serviceId || !privateKeyPem) {
    throw new Error("Apple login is not configured on the server.");
  }

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: teamId,
      iat: now,
      exp: now + 6 * 24 * 60 * 60,
      aud: "https://appleid.apple.com",
      sub: serviceId,
    }),
  ).toString("base64url");
  const signingInput = `${header}.${payload}`;
  const key = createPrivateKey(privateKeyPem);
  const signature = createSign("sha256")
    .update(signingInput)
    .sign(key, "base64url");
  return `${signingInput}.${signature}`;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const userParam = searchParams.get("user");
  if (error) {
    return NextResponse.redirect(`/?error=${encodeURIComponent(error)}`);
  }
  if (!code || !state) {
    return NextResponse.redirect("/?error=Invalid Apple sign-in response.");
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;
  if (!savedState || savedState !== state) {
    return NextResponse.redirect("/?error=Invalid OAuth state. Please try again.");
  }

  const clientId = process.env.APPLE_CLIENT_ID;
  const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL || "";
  const redirectUri = process.env.APPLE_REDIRECT_URI || `${baseUrl}/api/auth/apple/callback`;
  if (!clientId) {
    return NextResponse.redirect("/?error=Apple login is not configured on the server.");
  }

  try {
    const clientSecret = appleClientSecret();
    const tokenResponse = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
    });
    if (!tokenResponse.ok) {
      const body = await tokenResponse.text();
      throw new Error(
        `Apple token exchange failed (${tokenResponse.status}): ${body}`,
      );
    }
    const tokens = await tokenResponse.json();
    const idToken = typeof tokens.id_token === "string" ? tokens.id_token : "";
    if (!idToken) {
      throw new Error("No id token received from Apple.");
    }
    const claims = decodeJwtPayload(idToken) ?? {};
    const email =
      typeof claims.email === "string" ? claims.email : "";
    if (!email) {
      throw new Error("Apple account has no email address.");
    }

    let name = email.split("@")[0];
    if (userParam) {
      try {
        const user = JSON.parse(userParam);
        const fullName = [user.name?.firstName, user.name?.lastName]
          .filter(Boolean)
          .join(" ");
        if (fullName) name = fullName;
      } catch {
        // Ignore malformed user payload.
      }
    }

    const account = await findOrCreateSocialAccount({
      provider: "apple",
      providerId: String(claims.sub ?? ""),
      email,
      name,
    });

    const response = NextResponse.redirect("/");
    response.cookies.set("oauth_state", "", { maxAge: 0, path: "/" });
    response.cookies.set(
      "zoabyfix_account",
      createSession({ sub: account.id, role: "customer" }, 60 * 60 * 24 * 7),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      },
    );
    return response;
  } catch (error) {
    console.error("Apple sign-in failed:", error);
    const message =
      error instanceof Error ? error.message : "Apple sign-in failed.";
    return NextResponse.redirect(`/?error=${encodeURIComponent(message)}`);
  }
}
