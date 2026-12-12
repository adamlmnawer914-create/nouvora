"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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
  Menu,
  X,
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-7">
        <div className="flex items-center gap-3 px-2 py-2 border-b border-white/10 pb-5">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-red-400/30 shadow-md bg-[#071538]">
            <Image
              src="/brand/nouvora-logo.jpg"
              alt="NOUVORA Logo"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-black tracking-tight text-white">
              NOUVORA
            </span>
            <span className="text-[10px] font-bold tracking-widest text-red-300 mt-1">
              ADMIN PANEL
            </span>
          </div>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                  active
                    ? "bg-gradient-to-l from-[#991B1B] to-[#B91C1C] text-white shadow-lg shadow-red-950/50 border border-red-400/20"
                    : "text-red-100/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className={`h-4 w-4 ${active ? "text-[#FECACA]" : "text-red-300/70"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-white/5 transition"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>معاينة صفحة الهبوط</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-red-950/60 transition cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>تسجيل الخروج ({adminName})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FCF8F8] text-[#2A1215]">
      {/* Desktop Luxury Dark Red Sidebar */}
      <aside className="w-68 shrink-0 bg-gradient-to-b from-[#1E0A0D] via-[#2A1215] to-[#16070A] hidden md:flex flex-col p-5 shadow-2xl">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 h-full bg-gradient-to-b from-[#1E0A0D] via-[#2A1215] to-[#16070A] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setMobileOpen(false)}
                className="text-red-200 p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-18 bg-white/90 backdrop-blur-md border-b border-[#F5D0D0]/70 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden rounded-xl bg-[#FEF2F2] border border-[#F5D0D0] p-2 text-[#7F1D1D]"
              aria-label="القائمة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-black text-[#2A1215] text-sm sm:text-base">
              لوحة إدارة متجر NOUVORA
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-3.5 py-1.5 font-extrabold text-[#7F1D1D]">
              {adminName}
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
