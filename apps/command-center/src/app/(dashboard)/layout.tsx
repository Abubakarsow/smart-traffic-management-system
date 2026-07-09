"use client";

import React from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();

  // Simple guard to prevent flickering before router push if unauthenticated
  if (!isAuthenticated) return null;

  return (
    <>
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth bg-[var(--background)]">
          {children}
        </main>
      </div>
    </>
  );
}
