import { createRecord, listRecords, type StoredRecord } from "@/lib/store";
import { verifySession } from "@/lib/auth-session";

export type Project = StoredRecord & {
  name: string;
  type: string;
  details: string;
  status: "Planning";
  progress: number;
};

export async function GET() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const projects = await listRecords<Project>("projects");
  return Response.json({ projects });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const type = typeof body?.type === "string" ? body.type.trim() : "";
  const details = typeof body?.details === "string" ? body.details.trim() : "";

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  if (!session) return Response.json({ error: "Unauthorized." }, { status: 401 });

  if (name.length < 2 || !type) {
    return Response.json({ error: "Project name and type are required." }, { status: 400 });
  }

  const project = await createRecord<Omit<Project, keyof StoredRecord>>("projects", {
    name,
    type,
    details,
    status: "Planning",
    progress: 0,
  });

  return Response.json({ project }, { status: 201 });
}
