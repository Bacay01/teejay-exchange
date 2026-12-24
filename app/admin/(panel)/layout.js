import AdminShell from "@/components/admin/AdminShell";

export const metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
