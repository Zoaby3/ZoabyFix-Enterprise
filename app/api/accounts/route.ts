import { randomBytes, scryptSync } from "node:crypto";
import { createRecord, listRecords, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

export type Account = StoredRecord & {
  name: string;
  email: string;
  phone: string;
  service: string;
  passwordSalt: string;
  passwordHash: string;
};

export async function GET() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const accounts = await listRecords<Account>("accounts");
  return Response.json({
    accounts: accounts.map((account) => ({
      id: account.id,
      createdAt: account.createdAt,
      name: account.name,
      email: account.email,
      phone: account.phone,
      service: account.service,
    })),
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const service = typeof body?.service === "string" ? body.service.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const confirmPassword = typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 7 || !service) {
    return Response.json({ error: "Please provide valid account details." }, { status: 400 });
  }
  if (password.length < 8 || password !== confirmPassword) {
    return Response.json({ error: "Password must contain at least 8 characters and match confirmation." }, { status: 400 });
  }

  const accounts = await listRecords<Account>("accounts");
  if (accounts.some((account) => account.email === email)) {
    return Response.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, passwordSalt, 64).toString("hex");
  const account = await createRecord<Omit<Account, keyof StoredRecord>>("accounts", {
    name,
    email,
    phone,
    service,
    passwordSalt,
    passwordHash,
  });

  const safeAccount = {
    id: account.id,
    createdAt: account.createdAt,
    name: account.name,
    email: account.email,
    phone: account.phone,
    service: account.service,
  };
  return Response.json({ account: safeAccount }, { status: 201 });
}
