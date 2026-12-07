"use client";

import { useState, type ReactNode } from "react";
import TeacherHeader from "@/components/dashboard/TeacherHeader";
import TeacherSidebar from "@/components/dashboard/TeacherSidebar";

export default function TeacherPortalShell({
  children,
}: {
  children: ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <>
      <TeacherSidebar
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      <div className="min-w-0 lg:pl-64">
        <TeacherHeader onMenuClick={() => setMobileNavOpen(true)} />
        <main className="relative min-h-screen w-full bg-background px-gutter sm:px-gutter-lg pb-space-2xl pt-16">
          {children}
        </main>
      </div>
    </>
  );
}
