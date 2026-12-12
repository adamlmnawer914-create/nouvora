import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCodplusConfigStatus } from "@/lib/codplus/adapter";
import { CheckCircle2, XCircle, Plug } from "lucide-react";

export default async function AdminIntegrationsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const status = getCodplusConfigStatus();
  const logs = await prisma.codplusApiLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="nuvora-card nouvora-soft-glow p-6 border-t-4 border-t-[#B91C1C] flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
            <Plug className="h-5 w-5 text-[#B91C1C]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#2A1215]">حالة الربط الرسمي مع CODPLUS API</h1>
            <p className="text-xs text-[#2A1215]/65">متابعة جاهزية الربط وسجل طلبات API</p>
          </div>
        </div>

        <div className="nuvora-card nouvora-soft-glow p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            {status.isConfigured ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            ) : (
              <XCircle className="h-6 w-6 text-[#B91C1C]" />
            )}
            <span className="font-black text-lg text-[#2A1215]">
              {status.isConfigured
                ? "الربط الرسمي مفعل ومكتمل"
                : "الربط الرسمي متوقف — بانتظار وثائق وبيانات الاعتماد"}
            </span>
          </div>

          <div className="text-sm space-y-2 text-[#2A1215]/80">
            <p>
              <strong>مرجع Marketplace:</strong>{" "}
              <code className="bg-[#FEF2F2] border border-[#F5D0D0] px-2.5 py-0.5 rounded-lg text-[#7F1D1D] font-bold">
                {status.marketplaceRef}
              </code>
            </p>
            {status.missingItems.length > 0 && (
              <div className="mt-3 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] p-4 text-xs text-[#7F1D1D] space-y-1.5">
                <p className="font-extrabold">المتطلبات المفقودة لتفعيل الإرسال التلقائي:</p>
                <ul className="list-disc list-inside space-y-1">
                  {status.missingItems.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="nuvora-card nouvora-soft-glow p-6 space-y-4">
          <h2 className="font-black text-base text-[#2A1215]">سجل طلبات CODPLUS API</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-[#2A1215]/60">لا توجد سجلات API بعد.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead className="bg-[#FEF2F2]/70 text-[#7F1D1D]">
                  <tr>
                    <th className="py-3 px-3 rounded-r-xl">الوقت</th>
                    <th className="py-3 px-3">Endpoint</th>
                    <th className="py-3 px-3">الحالة</th>
                    <th className="py-3 px-3 rounded-l-xl">الرسالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FEF2F2]">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-[#FCF8F8]">
                      <td className="py-3 px-3">{new Date(l.createdAt).toLocaleString("ar-MA")}</td>
                      <td className="py-3 px-3" dir="ltr">{l.method} {l.endpoint}</td>
                      <td className="py-3 px-3 font-bold">{l.success ? "نجاح" : "فشل"}</td>
                      <td className="py-3 px-3 text-[#991B1B]">{l.errorMessage || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
