import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import DashboardShell from "../dashboard-shell";
import { verifySession } from "@/lib/auth-session";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="staff-route-loading">Loading staff workspace…</div>}>
      <AuthenticatedStaffLayout>{children}</AuthenticatedStaffLayout>
    </Suspense>
  );
}

async function AuthenticatedStaffLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = verifySession(cookieStore.get("zoabyfix_staff")?.value, "staff");
  if (!session) {
    redirect("/staff/login");
  }

  return <DashboardShell>{children}</DashboardShell>;
}
