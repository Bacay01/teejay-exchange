import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata = { robots: { index: false, follow: false } };

// The server checks the admin's session before any admin page is sent.
async function Gate({ children }) {
  const admin = await requireAdminPage();
  return <AdminShell email={admin.email}>{children}</AdminShell>;
}

export default function Layout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-brand-50/50" aria-busy="true" />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
