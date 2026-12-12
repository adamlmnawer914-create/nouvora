import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { Eye, TrendingUp, CheckCircle2, RotateCcw } from "lucide-react";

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

  const cards = [
    { label: "زيارات صفحة الهبوط", value: visits, icon: Eye },
    { label: "معدل التحويل (Conversion)", value: `${conversionRate}%`, icon: TrendingUp },
    { label: "نسبة التوصيل الناجح", value: `${deliveryRate}%`, icon: CheckCircle2 },
    { label: "نسبة المرتجعات", value: `${returnRate}%`, icon: RotateCcw },
  ];

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="nuvora-card nouvora-soft-glow p-6 border-t-4 border-t-[#B91C1C]">
          <h1 className="text-2xl font-black text-[#2A1215]">التحليلات والأداء</h1>
          <p className="text-xs text-[#2A1215]/65 mt-1">مؤشرات الأداء الفعلية من قاعدة البيانات</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((c) => (
            <div key={c.label} className="nuvora-card nouvora-soft-glow p-6 border-t-4 border-t-[#7F1D1D] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2A1215]/65">{c.label}</span>
                <div className="h-9 w-9 rounded-xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
                  <c.icon className="h-4 w-4 text-[#B91C1C]" />
                </div>
              </div>
              <div className="text-3xl font-black text-[#2A1215]">{c.value}</div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
