import { cookies } from "next/headers";
import { deleteRecord } from "@/lib/store";

export async function DELETE(_request: Request, context: RouteContext<"/api/staff/members/[id]">) {
  const cookieStore = await cookies();
  const email = cookieStore.get("zoabyfix_staff")?.value?.toLowerCase();
  const superAdmin = (process.env.STAFF_EMAIL ?? "kiruikipkogei@gmail.com").toLowerCase();

  if (email !== superAdmin) {
    return Response.json({ error: "Only the super-admin may remove staff." }, { status: 403 });
  }

  const { id } = await context.params;
  await deleteRecord("staff_members", id);
  return Response.json({ success: true });
}
