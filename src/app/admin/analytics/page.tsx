import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";


export default async function AdminAnalyticsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [orders, visits] = await Promise.all([
    prisma.order.findMany({
      select: { totalAmount: true, codplusStatus: true, createdAt: true },
    }),
    prisma.landingVisit.count(),
  ]);

  const totalOrders = orders.length;
  const delivered = orders.filter((o) => o.codplusStatus?.toUpperCase() === "DELIVERED").length;
  const returned = orders.filter((o) => o.codplusStatus?.toUpperCase() === "RETURNED").length;
  const deliveryRate = totalOrders > 0 ? ((delivered / totalOrders) * 100).toFixed(1) : "0.0";
  const returnRate = totalOrders > 0 ? ((returned / totalOrders) * 100).toFixed(1) : "0.0";
  const conversionRate = visits > 0 ? ((totalOrders / visits) * 100).toFixed(2) : "0.00";

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-[#173D35]">التحليلات والأداء</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="nuvora-card p-5">
            <span className="text-xs font-bold text-[#173D35]/65">زيارات صفحة الهبوط</span>
            <div className="text-3xl font-black mt-1">{visits}</div>
          </div>
          <div className="nuvora-card p-5">
            <span className="text-xs font-bold text-[#173D35]/65">معدل التحويل (Conversion)</span>
            <div className="text-3xl font-black mt-1 text-[#1647C9]">{conversionRate}%</div>
          </div>
          <div className="nuvora-card p-5">
            <span className="text-xs font-bold text-[#173D35]/65">نسبة التوصيل الناجح</span>
            <div className="text-3xl font-black mt-1 text-[#62B99A]">{deliveryRate}%</div>
          </div>
          <div className="nuvora-card p-5">
            <span className="text-xs font-bold text-[#173D35]/65">نسبة المرتجعات</span>
            <div className="text-3xl font-black mt-1 text-red-600">{returnRate}%</div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
