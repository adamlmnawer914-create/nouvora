import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";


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
        <h1 className="text-2xl font-extrabold text-[#173D35]">التسويق وتتبع UTM</h1>
        <div className="nuvora-card p-6 overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="text-xs text-[#173D35]/60 border-b border-[#EAF7F1]">
              <tr>
                <th className="py-3">المصدر (utm_source)</th>
                <th className="py-3">الزيارات</th>
                <th className="py-3">الطلبات</th>
                <th className="py-3">المسلمة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAF7F1]">
              {Array.from(sources.entries()).map(([src, stats]) => (
                <tr key={src}>
                  <td className="py-3 font-bold">{src}</td>
                  <td className="py-3">{stats.visits}</td>
                  <td className="py-3">{stats.orders}</td>
                  <td className="py-3">{stats.delivered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
