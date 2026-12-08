import { randomBytes, scryptSync } from "node:crypto";
import { cookies } from "next/headers";
import { createRecord, listRecords, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

const STAFF_EMAIL = process.env.STAFF_EMAIL?.toLowerCase();
const SUPER_ADMIN_PASSPHRASE = process.env.STAFF_PASSWORD;

type StaffMember = StoredRecord & {
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  role: "staff";
  mustResetPassword: boolean;
};

async function requireStaff() {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  return session?.sub?.toLowerCase() ?? null;
}

export async function GET() {
  const currentEmail = await requireStaff();
  if (!currentEmail) return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (currentEmail !== STAFF_EMAIL) {
    return Response.json({ error: "Only the super-admin may view staff members." }, { status: 403 });
  }

  const members = await listRecords<StaffMember>("staff_members");
  return Response.json({
    superAdmin: STAFF_EMAIL,
    members: members.map(({ id, createdAt, name, email, role, mustResetPassword }) => ({ id, createdAt, name, email, role, mustResetPassword: mustResetPassword === true })),
  });
}

export async function POST(request: Request) {
  if (!STAFF_EMAIL || !SUPER_ADMIN_PASSPHRASE) {
    return Response.json({ error: "Super-admin authentication is not configured." }, { status: 503 });
  }

  const currentEmail = await requireStaff();
  if (!currentEmail) return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (currentEmail !== STAFF_EMAIL) {
    return Response.json({ error: "Only the super-admin may register staff." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const passphrase = typeof body?.passphrase === "string" ? body.passphrase : "";

  if (passphrase !== SUPER_ADMIN_PASSPHRASE) {
    return Response.json({ error: "Invalid super-admin passphrase." }, { status: 403 });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
    return Response.json({ error: "Provide a valid name and email." }, { status: 400 });
  }
  if (email === STAFF_EMAIL) {
    return Response.json({ error: "This email belongs to the super-admin." }, { status: 409 });
  }

  const members = await listRecords<StaffMember>("staff_members");
  if (members.some((member) => member.email.toLowerCase() === email)) {
    return Response.json({ error: "A staff member with this email already exists." }, { status: 409 });
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync("staff@zoabyfix", passwordSalt, 64).toString("hex");
  const member = await createRecord<Omit<StaffMember, keyof StoredRecord>>("staff_members", {
    name,
    email,
    passwordSalt,
    passwordHash,
    role: "staff",
    mustResetPassword: true,
  });

  return Response.json({
    member: { id: member.id, createdAt: member.createdAt, name, email, role: "staff", temporaryPassword: "staff@zoabyfix", mustResetPassword: true },
  }, { status: 201 });
}
