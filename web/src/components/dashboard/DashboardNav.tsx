"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, FileText, LogOut, Map as MapIcon, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { apiFetch } from "@/lib/api";

export function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    apiFetch<{ authenticated: boolean }>("/api/auth/me")
      .then((res) => {
        if (!res.authenticated) router.replace("/login");
        else setChecked(true);
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    localStorage.removeItem("pt_admin_token");
    localStorage.removeItem("pt_admin_email");
    router.push("/login");
  }

  const tabs = [
    { href: "/dashboard", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/reports", label: "Reports", icon: FileText },
    { href: "/dashboard/map", label: "Map", icon: MapIcon },
    { href: "/dashboard/contractors", label: "Contractors", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-[1200px] px-4">
      <nav className="glass-nav flex h-[68px] items-center justify-between gap-4 rounded-[34px] px-4 sm:px-5">
        <div className="flex items-center gap-4">
          <BrandLogo href="/dashboard" />
          <span className="hidden lg:inline font-mono-code text-[10px] tracking-[0.06em] text-[#4c5a6d] uppercase">
            CITY OPERATIONS
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/dashboard"
                ? pathname === "/dashboard" || pathname === "/dashboard/"
                : pathname?.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={
                  active
                    ? "btn-primary-pill inline-flex h-[40px] items-center gap-1.5 px-4 text-[13px] font-bold shrink-0"
                    : "btn-secondary-pill inline-flex h-[40px] items-center gap-1.5 px-3.5 text-[13px] font-bold shrink-0"
                }
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={!checked}
          className="btn-secondary-pill inline-flex h-[40px] items-center gap-1.5 px-3.5 text-[13px] font-bold shrink-0"
        >
          <LogOut className="size-4" />
          <span className="hidden md:inline">Exit</span>
        </button>
      </nav>
    </header>
  );
}
