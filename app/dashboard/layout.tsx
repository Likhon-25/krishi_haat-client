"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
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
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as SessionUser | undefined;
  const role = user?.role ?? "user";

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
      return;
    }

    if (!isPending && user) {
      if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
        router.replace("/dashboard");
      } else if (
        pathname.startsWith("/dashboard/operator") &&
        role !== "operator"
      ) {
        router.replace("/dashboard");
      } else if (pathname.startsWith("/dashboard/user") && role !== "user") {
        router.replace("/dashboard");
      }
    }
  }, [isPending, pathname, role, router, session, user]);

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
