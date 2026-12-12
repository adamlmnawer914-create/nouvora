"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NuvoraLogo } from "@/components/NuvoraLogo";
import {
  LayoutDashboard,
  ShoppingBag,
  BarChart3,
  Wallet,
  Megaphone,
  Plug,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingBag },
  { href: "/admin/analytics", label: "التحليلات", icon: BarChart3 },
  { href: "/admin/financials", label: "المالية", icon: Wallet },
  { href: "/admin/marketing", label: "التسويق", icon: Megaphone },
  { href: "/admin/integrations", label: "ربط CODPLUS", icon: Plug },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7F6] text-[#173D35]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-l border-[#DCE4F0] hidden md:flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="px-2 py-1">
            <NuvoraLogo />
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                    active
                      ? "bg-[#EAF7F1] text-[#173D35] border border-[#BDE8D5]"
                      : "text-[#173D35]/70 hover:bg-[#F5F7F6] hover:text-[#173D35]"
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${active ? "text-[#62B99A]" : ""}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#EAF7F1] pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-[#1647C9] hover:bg-[#EAF7F1]/50 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>معاينة صفحة الهبوط</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>تسجيل الخروج ({adminName})</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#DCE4F0] px-6 flex items-center justify-between">
          <span className="font-extrabold text-[#173D35] text-sm sm:text-base">
            لوحة إدارة منصة NUVORA
          </span>
          <div className="flex items-center gap-3 text-xs text-[#173D35]/70">
            <span className="rounded-full bg-[#EAF7F1] px-3 py-1 font-bold text-[#173D35]">
              {adminName}
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
