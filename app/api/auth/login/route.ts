import { scryptSync, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { listRecords, type StoredRecord } from "@/lib/store";
import { createSession } from "@/lib/auth-session";

type Account = StoredRecord & {
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return Response.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const accounts = await listRecords<Account>("accounts");
    const account = accounts.find((item) => item.email === email);

    if (!account || !account.passwordSalt || !account.passwordHash) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const candidate = scryptSync(password, account.passwordSalt, 64);
    const expected = Buffer.from(account.passwordHash, "hex");
    if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const response = NextResponse.json({
      account: { id: account.id, name: account.name, email: account.email },
    });
    response.cookies.set("zoabyfix_account", createSession({ sub: account.id, role: "customer" }, 60 * 60 * 24 * 7), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Customer login failed:", error);
    return Response.json({ error: "Login is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
