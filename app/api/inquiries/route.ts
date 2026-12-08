import { createRecord, listRecords, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

export type Inquiry = StoredRecord & {
  name: string;
  email: string;
  service: string;
  details: string;
  status: "New";
};

export async function GET() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const inquiries = await listRecords<Inquiry>("inquiries");
  return Response.json({ inquiries });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const service = typeof body?.service === "string" ? body.service.trim() : "";
  const details = typeof body?.details === "string" ? body.details.trim() : "";

  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || !service || details.length < 10) {
    return Response.json(
      { error: "Please provide a valid name, email, service, and at least 10 characters of detail." },
      { status: 400 },
    );
  }

  const inquiry = await createRecord<Omit<Inquiry, keyof StoredRecord>>("inquiries", {
    name,
    email,
    service,
    details,
    status: "New",
  });

  return Response.json({ inquiry }, { status: 201 });
}
