import { randomBytes, scryptSync } from "node:crypto";
import { cookies } from "next/headers";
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

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const service = typeof body?.service === "string" ? body.service.trim() : "";

  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 7 || !service) {
    return Response.json({ error: "Provide a valid name, email, phone number, and service." }, { status: 400 });
  }

  const accounts = await listRecords<Account>("accounts");
  if (accounts.some((account) => account.email === email)) {
    return Response.json({ error: "A customer with this email already exists." }, { status: 409 });
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(randomBytes(24).toString("hex"), passwordSalt, 64).toString("hex");
  const account = await createRecord<Omit<Account, keyof StoredRecord>>("accounts", {
    name,
    email,
    phone,
    service,
    passwordSalt,
    passwordHash,
  });

  return Response.json({
    account: { id: account.id, createdAt: account.createdAt, name, email, phone, service },
  }, { status: 201 });
}
