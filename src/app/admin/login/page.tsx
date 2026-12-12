"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { NuvoraLogo } from "@/components/NuvoraLogo";
import { Lock, Loader2, AlertCircle } from "lucide-react";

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#EAF7F1] via-[#F5F7F6] to-[#BDE8D5]/50 p-4">
      <div className="w-full max-w-md nuvora-card p-8 space-y-6 bg-white">
        <div className="flex flex-col items-center text-center space-y-2">
          <NuvoraLogo />
          <h1 className="text-xl font-extrabold text-[#173D35] pt-2">
            لوحة تحكم الإدارة — NUVORA
          </h1>
          <p className="text-xs text-[#173D35]/70">
            وصول مخصص للمسؤولين المصرح لهم فقط
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-[#173D35] mb-1">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              dir="ltr"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nuvora.ma"
              className="w-full rounded-xl border border-[#DCE4F0] bg-[#F5F7F6] px-4 py-3 text-sm text-left focus:border-[#62B99A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#173D35] mb-1">
              كلمة المرور
            </label>
            <input
              type="password"
              dir="ltr"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#DCE4F0] bg-[#F5F7F6] px-4 py-3 text-sm text-left focus:border-[#62B99A] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#173D35] hover:bg-[#123029] text-white font-bold py-3.5 flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4 text-[#BDE8D5]" />
            )}
            <span>تسجيل الدخول</span>
          </button>
        </form>
      </div>
    </div>
  );
}
