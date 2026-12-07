import { cookies } from "next/headers";
import { verifySession } from "@/lib/auth-session";

export async function GET() {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  const email = session?.sub ?? null;
  const authenticated = Boolean(email);
  return Response.json({
    authenticated,
    email,
    isSuperAdmin: email === (process.env.STAFF_EMAIL ?? "kiruikipkogei@gmail.com").toLowerCase(),
  });
}
