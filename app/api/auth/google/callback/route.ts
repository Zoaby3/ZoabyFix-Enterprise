import { cookies } from "next/headers";
import { createSession } from "@/lib/auth-session";
import { findOrCreateSocialAccount } from "@/lib/oauth";
import { NextResponse } from "next/server";

type GoogleUserInfo = {
  id: string;
  email: string;
  name: string;
  picture?: string;
  verified_email?: boolean;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  if (error) {
    return NextResponse.redirect(`/?error=${encodeURIComponent(error)}`);
  }
  if (!code || !state) {
    return NextResponse.redirect("/?error=Invalid Google sign-in response.");
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;
  if (!savedState || savedState !== state) {
    return NextResponse.redirect("/?error=Invalid OAuth state. Please try again.");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL || "";
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${baseUrl}/api/auth/google/callback`;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect("/?error=Google login is not configured on the server.");
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenResponse.ok) {
      throw new Error("Unable to exchange Google authorization code.");
    }
    const tokens = await tokenResponse.json();
    const accessToken =
      typeof tokens.access_token === "string" ? tokens.access_token : "";
    if (!accessToken) {
      throw new Error("No access token received from Google.");
    }

    const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!userResponse.ok) {
      throw new Error("Unable to fetch Google profile.");
    }
    const user = (await userResponse.json()) as GoogleUserInfo;
    if (!user.email) {
      throw new Error("Google account has no email address.");
    }

    const account = await findOrCreateSocialAccount({
      provider: "google",
      providerId: user.id,
      email: user.email,
      name: user.name || user.email.split("@")[0],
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
    console.error("Google sign-in failed:", error);
    const message =
      error instanceof Error ? error.message : "Google sign-in failed.";
    return NextResponse.redirect(`/?error=${encodeURIComponent(message)}`);
  }
}
