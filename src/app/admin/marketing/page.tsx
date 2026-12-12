import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { Megaphone } from "lucide-react";

export default async function AdminMarketingPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [orders, visits] = await Promise.all([
    prisma.order.findMany({ select: { utmSource: true, utmCampaign: true, codplusStatus: true } }),
    prisma.landingVisit.findMany({ select: { utmSource: true } }),
  ]);

  const sources = new Map<string, { visits: number; orders: number; delivered: number }>();
  for (const v of visits) {
    const key = v.utmSource || "direct";
    const cur = sources.get(key) || { visits: 0, orders: 0, delivered: 0 };
    cur.visits += 1;
    sources.set(key, cur);
  }
  for (const o of orders) {
    const key = o.utmSource || "direct";
    const cur = sources.get(key) || { visits: 0, orders: 0, delivered: 0 };
    cur.orders += 1;
    if (o.codplusStatus?.toUpperCase() === "DELIVERED") cur.delivered += 1;
    sources.set(key, cur);
  }

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="nuvora-card nouvora-soft-glow p-6 border-t-4 border-t-[#B91C1C] flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
            <Megaphone className="h-5 w-5 text-[#B91C1C]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#2A1215]">التسويق وتتبع UTM</h1>
            <p className="text-xs text-[#2A1215]/65">تحليل مصادر الزيارات والتحويلات</p>
          </div>
        </div>

        <div className="nuvora-card nouvora-soft-glow p-6 overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="text-xs text-[#7F1D1D] bg-[#FEF2F2]/70">
              <tr>
                <th className="py-3 px-3 rounded-r-xl">المصدر (utm_source)</th>
                <th className="py-3 px-3">الزيارات</th>
                <th className="py-3 px-3">الطلبات</th>
                <th className="py-3 px-3 rounded-l-xl">المسلمة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FEF2F2]">
              {Array.from(sources.entries()).map(([src, stats]) => (
                <tr key={src} className="hover:bg-[#FCF8F8]">
                  <td className="py-3.5 px-3 font-extrabold text-[#7F1D1D]">{src}</td>
                  <td className="py-3.5 px-3">{stats.visits}</td>
                  <td className="py-3.5 px-3 font-bold">{stats.orders}</td>
                  <td className="py-3.5 px-3 font-bold">{stats.delivered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
