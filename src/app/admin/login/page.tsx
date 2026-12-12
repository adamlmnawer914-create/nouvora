"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lock, Loader2, AlertCircle, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "فشل تسجيل الدخول");
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1F0A0D] via-[#2A1215] to-[#120608] p-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-red-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-rose-600/15 blur-3xl" />

      <div className="relative w-full max-w-md rounded-[2rem] bg-white p-8 sm:p-10 space-y-6 shadow-2xl shadow-black/50 border border-[#F5D0D0]">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="relative h-16 w-16 overflow-hidden rounded-2xl border-2 border-[#F5D0D0] shadow-lg shadow-red-900/20 bg-[#071538]">
            <Image
              src="/brand/nouvora-logo.jpg"
              alt="NOUVORA Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-3 py-1 text-[11px] font-extrabold text-[#991B1B] mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>لوحة الإدارة المحمية</span>
            </span>
            <h1 className="text-2xl font-black text-[#2A1215]">
              إدارة متجر NOUVORA
            </h1>
            <p className="text-xs text-[#2A1215]/65 mt-1">
              وصول مخصص للمسؤولين المصرح لهم فقط
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              dir="ltr"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nuvora.ma"
              className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-left text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
              كلمة المرور
            </label>
            <input
              type="password"
              dir="ltr"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-left text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold py-3.5 shadow-lg shadow-red-900/25 flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4 text-[#FECACA]" />
            )}
            <span>تسجيل الدخول</span>
          </button>
        </form>
      </div>
    </div>
  );
}
