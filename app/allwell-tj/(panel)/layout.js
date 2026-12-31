import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/server/admin-auth";
import { cleanOrphanPhotos, listAdminGifts } from "@/lib/server/gifts";
import { GiftsProvider } from "@/lib/gifts-store";

export const metadata = { robots: { index: false, follow: false } };

// The server checks the admin's session before any admin page is sent,
// then loads every gift (hidden ones and the private fields too).
async function Gate({ children }) {
  const admin = await requireAdminPage();
  const gifts = await listAdminGifts();
  cleanOrphanPhotos().catch(() => {}); // tidy-up, never blocks the page
  return (
    <GiftsProvider gifts={gifts}>
      <AdminShell email={admin.email}>{children}</AdminShell>
    </GiftsProvider>
  );
}

export default function Layout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-brand-50/50" aria-busy="true" />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
