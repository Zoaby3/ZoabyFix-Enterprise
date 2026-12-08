import { cookies } from "next/headers";
import { updateRecord, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

type Account = StoredRecord & {
  name: string;
  email: string;
  phone: string;
  service: string;
  passwordSalt: string;
  passwordHash: string;
};

export async function PATCH(request: Request, context: RouteContext<"/api/accounts/[id]">) {
  const { id } = await context.params;
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_account")?.value, "customer");
  if (!session || session.sub !== id) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const service = typeof body?.service === "string" ? body.service.trim() : "";

  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 7 || !service) {
    return Response.json({ error: "Please provide valid account details." }, { status: 400 });
  }

  const account = await updateRecord<Account>("accounts", id, { name, email, phone, service });
  if (!account) return Response.json({ error: "Account not found." }, { status: 404 });

  return Response.json({
    account: {
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone,
      service: account.service,
    },
  });
}
