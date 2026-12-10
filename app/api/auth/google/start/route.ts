import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL || "";
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${baseUrl}/api/auth/google/callback`;
  if (!clientId) {
    const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL;
    if (!baseUrl) {
      return new NextResponse(
        `<html><body><p>Google login is not configured. Set <code>BASE_URL</code> and <code>GOOGLE_CLIENT_ID</code> on the server.</p></body></html>`,
        { status: 503, headers: { "Content-Type": "text/html" } },
      );
    }
    return NextResponse.redirect(`${baseUrl.replace(/\/+$/, "")}/?error=Google+login+is+not+configured+on+the+server.`);
  }

  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
      state,
    })}`,
  );
  response.cookies.set("oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 10 * 60,
  });
  return response;
}
