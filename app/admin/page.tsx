import type { Metadata } from "next";
import { adminConfigured, getAdminSession } from "@/lib/admin-auth";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata: Metadata = { title: "Studio Admin", robots: { index: false, follow: false }, alternates: { canonical: "/admin" } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  return <AdminDashboard configured={adminConfigured()} authenticated={Boolean(await getAdminSession())} />;
}
