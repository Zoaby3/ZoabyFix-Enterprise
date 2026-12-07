import { cookies } from "next/headers";
import { listRecords, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

type Account = StoredRecord & {
  name: string;
  email: string;
  phone: string;
  service: string;
};

export async function GET() {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_account")?.value, "customer");
  const accountId = session?.sub;
  if (!accountId) return Response.json({ account: null });

  const accounts = await listRecords<Account>("accounts");
  const account = accounts.find((item) => item.id === accountId);
  if (!account) return Response.json({ account: null });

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
