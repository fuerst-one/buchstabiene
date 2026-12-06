import { serverAdminGuard } from "@/zustand/useServerAuth";
import { AdminNavigation } from "./AdminNavigation";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    await serverAdminGuard();
  } catch {
    redirect("/");
  }

  return (
    <section className="w-full space-y-6 px-4">
      <h1 className="text-2xl font-bold">Admin</h1>
      <AdminNavigation />
      {children}
    </section>
  );
}
