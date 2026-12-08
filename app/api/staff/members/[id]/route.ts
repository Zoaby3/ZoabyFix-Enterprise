import { cookies } from "next/headers";
import { deleteRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

export async function DELETE(_request: Request, context: RouteContext<"/api/staff/members/[id]">) {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  const email = session?.sub?.toLowerCase();
  const superAdmin = (process.env.STAFF_EMAIL ?? "kiruikipkogei@gmail.com").toLowerCase();

  if (email !== superAdmin) {
    return Response.json({ error: "Only the super-admin may remove staff." }, { status: 403 });
  }

  const { id } = await context.params;
  await deleteRecord("staff_members", id);
  return Response.json({ success: true });
}
