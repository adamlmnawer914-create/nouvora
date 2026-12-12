import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCodplusConfigStatus } from "@/lib/codplus/adapter";
import { CheckCircle2, XCircle } from "lucide-react";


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
        <h1 className="text-2xl font-extrabold text-[#173D35]">
          حالة الربط الرسمي مع CODPLUS API
        </h1>

        <div className="nuvora-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            {status.isConfigured ? (
              <CheckCircle2 className="h-6 w-6 text-[#62B99A]" />
            ) : (
              <XCircle className="h-6 w-6 text-amber-600" />
            )}
            <span className="font-extrabold text-lg">
              {status.isConfigured
                ? "الربط الرسمي مفعل ومكتمل"
                : "الربط الرسمي متوقف — بانتظار وثائق وبيانات الاعتماد"}
            </span>
          </div>

          <div className="text-sm space-y-1 text-[#173D35]/80">
            <p>
              <strong>مرجع Marketplace:</strong>{" "}
              <code className="bg-[#EAF7F1] px-2 py-0.5 rounded">{status.marketplaceRef}</code>
            </p>
            {status.missingItems.length > 0 && (
              <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
                <p className="font-bold">المتطلبات المفقودة لتفعيل الإرسال التلقائي:</p>
                <ul className="list-disc list-inside space-y-1">
                  {status.missingItems.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="nuvora-card p-6 space-y-4">
          <h2 className="font-extrabold text-base">سجل طلبات CODPLUS API</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-[#173D35]/60">لا توجد سجلات API بعد.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead className="border-b border-[#EAF7F1] text-[#173D35]/60">
                  <tr>
                    <th className="py-2">الوقت</th>
                    <th className="py-2">Endpoint</th>
                    <th className="py-2">الحالة</th>
                    <th className="py-2">الرسالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF7F1]">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2">{new Date(l.createdAt).toLocaleString("ar-MA")}</td>
                      <td className="py-2" dir="ltr">{l.method} {l.endpoint}</td>
                      <td className="py-2 font-bold">{l.success ? "نجاح" : "فشل"}</td>
                      <td className="py-2 text-red-700">{l.errorMessage || "—"}</td>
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
