"use client";

import { createContext, useContext } from "react";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "TREASURER" | "BPU";
}

const AdminContext = createContext<AdminUser | null>(null);

export function AdminProvider({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  return <AdminContext.Provider value={user}>{children}</AdminContext.Provider>;
}

export function useAdminUser() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdminUser must be used within AdminProvider");
  }
  return ctx;
}
