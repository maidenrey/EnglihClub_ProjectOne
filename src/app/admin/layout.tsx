import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/admin-shell";
import { findEnvAdminById, getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/#portal");
  }

  const user = findEnvAdminById(session.sub);
  if (!user) {
    redirect("/#portal");
  }

  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
    >
      {children}
    </AdminShell>
  );
}
