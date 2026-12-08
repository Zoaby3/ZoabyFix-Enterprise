import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { listRecords, updateRecord, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

type StaffMember = StoredRecord & {
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  mustResetPassword: boolean;
};

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  const email = session?.sub?.toLowerCase();
  if (!email) return Response.json({ error: "Unauthorized." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  const confirmPassword = typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

  if (newPassword.length < 8 || newPassword !== confirmPassword) {
    return Response.json({ error: "New password must contain at least 8 characters and match confirmation." }, { status: 400 });
  }

  const members = await listRecords<StaffMember>("staff_members");
  const member = members.find((item) => item.email === email);
  if (!member || !member.mustResetPassword) {
    return Response.json({ error: "Password reset is not required for this account." }, { status: 400 });
  }

  const candidate = scryptSync(currentPassword, member.passwordSalt, 64);
  const expected = Buffer.from(member.passwordHash, "hex");
  if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) {
    return Response.json({ error: "Current temporary password is incorrect." }, { status: 401 });
  }

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(newPassword, passwordSalt, 64).toString("hex");
  await updateRecord<StaffMember>("staff_members", member.id, {
    passwordSalt,
    passwordHash,
    mustResetPassword: false,
  });

  return Response.json({ success: true });
}
