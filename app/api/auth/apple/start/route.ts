import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export async function GET() {
  const clientId = process.env.APPLE_CLIENT_ID;
  const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL || "";
  const redirectUri = process.env.APPLE_REDIRECT_URI || `${baseUrl}/api/auth/apple/callback`;
  if (!clientId) {
    const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL;
    if (!baseUrl) {
      return new NextResponse(
        `<html><body><p>Apple login is not configured. Set <code>BASE_URL</code> and <code>APPLE_CLIENT_ID</code> on the server.</p></body></html>`,
        { status: 503, headers: { "Content-Type": "text/html" } },
      );
    }
    return NextResponse.redirect(`${baseUrl.replace(/\/+$/, "")}/?error=Apple+login+is+not+configured+on+the+server.`);
  }

  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(
    `https://appleid.apple.com/auth/authorize?${new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "name email",
      state,
      response_mode: "query",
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
