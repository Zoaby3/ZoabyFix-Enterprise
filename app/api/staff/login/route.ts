import { NextResponse } from "next/server";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { listRecords, type StoredRecord } from "@/lib/store";
import { createSession } from "@/lib/auth-session";

const STAFF_EMAIL = process.env.STAFF_EMAIL;
const STAFF_PASSWORD = process.env.STAFF_PASSWORD;

type StaffMember = StoredRecord & {
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  mustResetPassword?: boolean;
};

export async function POST(request: Request) {
  if (!STAFF_EMAIL || !STAFF_PASSWORD) {
    return Response.json({ error: "Staff authentication is not configured." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return Response.json({ error: "Email and password are required." }, { status: 400 });
  }

  let authenticatedEmail: string | null = null;
  let requiresPasswordReset = false;

  try {
    if (email === STAFF_EMAIL.toLowerCase() && password === STAFF_PASSWORD) {
      authenticatedEmail = STAFF_EMAIL;
    } else {
      const members = await listRecords<StaffMember>("staff_members");
      const member = members.find((item) => item.email.toLowerCase() === email);
      if (member?.passwordSalt && member.passwordHash) {
        const candidate = scryptSync(password, member.passwordSalt, 64);
        const expected = Buffer.from(member.passwordHash, "hex");
        if (candidate.length === expected.length && timingSafeEqual(candidate, expected)) {
          authenticatedEmail = member.email;
          requiresPasswordReset = member.mustResetPassword ?? false;
        }
      }
    }
  } catch (error) {
    console.error("Staff login failed:", error);
    return Response.json({ error: "Staff login is temporarily unavailable. Please try again." }, { status: 503 });
  }

  if (!authenticatedEmail) {
    return Response.json({ error: "Invalid staff email or password." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true, email: authenticatedEmail, requiresPasswordReset });
  response.cookies.set("zoabyfix_staff", createSession({ sub: authenticatedEmail, role: "staff" }, 60 * 60 * 8), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
