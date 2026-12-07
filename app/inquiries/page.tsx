import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default function InquiriesPage() {
  return (
    <Suspense fallback={<div>Redirecting…</div>}>
      <StaffInquiriesRedirect />
    </Suspense>
  );
}

async function StaffInquiriesRedirect() {
  const cookieStore = await cookies();
  if (!cookieStore.get("zoabyfix_staff")?.value) {
    return redirect("/staff/login");
  }
  return redirect("/dashboard/inquiries");
}
