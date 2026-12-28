"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Sidebar from "@/components/dashboard/Sidebar";
import TopBar from "@/components/dashboard/TopBar";

type SessionUser = {
  name: string;
  image?: string | null;
  role?: string;
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as SessionUser | undefined;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-ghost">
        <p className="text-sm text-navy/60">Loading dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const role = user.role ?? "user";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-ghost">
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-x-0 bottom-0 top-16 z-30 bg-navy/50 lg:hidden"
        />
      )}

      <Sidebar
        role={role}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar user={user} onMenuClick={() => setMobileOpen(true)} />
        <div className="flex-1 bg-ghost p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
