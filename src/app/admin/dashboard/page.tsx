import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCodplusConfigStatus } from "@/lib/codplus/adapter";
import Link from "next/link";
import {
  AlertTriangle,
  ShoppingBag,
  TrendingUp,
  Wallet,
  CheckCircle2,
  PackageCheck,
  XCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [orders, adSpends, settlements, codplusStatus] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderRef: true,
        customerName: true,
        phone: true,
        city: true,
        quantity: true,
        totalAmount: true,
        productCost: true,
        confirmationFee: true,
        packagingFee: true,
        deliveryFee: true,
        internalStatus: true,
        codplusStatus: true,
        createdAt: true,
      },
    }),
    prisma.adSpendRecord.findMany(),
    prisma.financialTransaction.findMany({
      where: { type: "SETTLEMENT", isConfirmed: true },
    }),
    Promise.resolve(getCodplusConfigStatus()),
  ]);

  const totalOrders = orders.length;
  const countByCodplus = (s: string) =>
    orders.filter((o) => (o.codplusStatus || "").toUpperCase() === s).length;

  const newOrders = orders.filter(
    (o) =>
      o.internalStatus === "PENDING_CODPLUS" ||
      o.internalStatus === "CODPLUS_SYNC_FAILED" ||
      o.codplusStatus === "NEW"
  ).length;
  const confirmedOrders = countByCodplus("CONFIRMED");
  const shippedOrders = countByCodplus("SHIPPED");
  const deliveredOrders = countByCodplus("DELIVERED");
  const cancelledOrders = countByCodplus("CANCELLED");
  const returnedOrders = countByCodplus("RETURNED");

  const totalSales = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const deliveredRevenue = orders
    .filter((o) => (o.codplusStatus || "").toUpperCase() === "DELIVERED")
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const deliveredCosts = orders
    .filter((o) => (o.codplusStatus || "").toUpperCase() === "DELIVERED")
    .reduce(
      (acc, o) => acc + o.productCost + o.confirmationFee + o.packagingFee + o.deliveryFee,
      0
    );

  const estimatedProfit = deliveredRevenue - deliveredCosts;
  const totalAdSpend = adSpends.reduce((acc, a) => acc + a.amount, 0);
  const confirmedSettlements = settlements.reduce((acc, s) => acc + s.amount, 0);
  const confirmedNetProfit = confirmedSettlements - totalAdSpend;

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-7">
        {/* Luxury Top Banner */}
        <div className="rounded-[1.75rem] bg-gradient-to-l from-[#7F1D1D] via-[#991B1B] to-[#B91C1C] p-6 sm:p-7 text-white shadow-xl shadow-red-900/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#FECACA]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>ملخص الأداء المباشر</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">نظرة عامة على متجر NOUVORA</h1>
          </div>
          <Link
            href="/admin/orders"
            className="shrink-0 rounded-xl bg-white text-[#7F1D1D] font-extrabold text-sm px-5 py-3 shadow-md hover:bg-[#FEF2F2] transition text-center"
          >
            إدارة الطلبات ({totalOrders})
          </Link>
        </div>

        {!codplusStatus.isConfigured && (
          <div className="rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] p-4 flex items-start justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-xl bg-white border border-[#F5D0D0] flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-[#B91C1C]" />
              </div>
              <div className="text-sm text-[#2A1215]">
                <p className="font-extrabold">تنبيه: ربط CODPLUS API الرسمي بانتظار بيانات الاعتماد</p>
                <p className="text-xs mt-1 text-[#2A1215]/75">
                  كل الطلبات تُحفظ هنا في لوحة التحكم وتنتظر تفعيل الربط: {codplusStatus.missingItems.join(" • ")}
                </p>
              </div>
            </div>
            <Link
              href="/admin/integrations"
              className="shrink-0 rounded-xl bg-[#7F1D1D] text-white text-xs font-bold px-4 py-2.5 hover:bg-[#991B1B] transition"
            >
              فحص الربط
            </Link>
          </div>
        )}

        {/* Luxury KPI Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {[
            { label: "إجمالي الطلبات", value: totalOrders, icon: ShoppingBag },
            { label: "طلبات جديدة", value: newOrders, icon: Sparkles },
            { label: "مؤكدة (CODPLUS)", value: confirmedOrders, icon: CheckCircle2 },
            { label: "قيد التوصيل", value: shippedOrders, icon: TrendingUp },
            { label: "تم التوصيل", value: deliveredOrders, icon: PackageCheck },
            { label: "ملغاة", value: cancelledOrders, icon: XCircle },
            { label: "مرتجعة", value: returnedOrders, icon: RotateCcw },
            { label: "إجمالي المبيعات", value: `${totalSales} MAD`, icon: Wallet },
          ].map((stat) => (
            <div
              key={stat.label}
              className="nuvora-card nouvora-soft-glow p-5 border-t-4 border-t-[#B91C1C] hover:-translate-y-0.5 transition duration-200 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2A1215]/65">{stat.label}</span>
                <div className="h-9 w-9 rounded-xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
                  <stat.icon className="h-4 w-4 text-[#B91C1C]" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#2A1215]">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Luxury Financial Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="nuvora-card nouvora-soft-glow p-7 border-r-4 border-r-[#7F1D1D] space-y-2">
            <span className="inline-block rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-3 py-1 text-xs font-extrabold text-[#991B1B]">
              الربح التقديري (للطلبات المسلمة)
            </span>
            <div className="text-4xl font-black text-[#2A1215]">
              {estimatedProfit} <span className="text-lg font-bold text-[#991B1B]">MAD</span>
            </div>
            <p className="text-xs text-[#2A1215]/65">
              محسوب من الطلبات المسلمة ناقص تكلفة المنتج ورسوم CODPLUS التقديرية.
            </p>
          </div>

          <div className="nuvora-card nouvora-soft-glow p-7 border-r-4 border-r-[#B91C1C] space-y-2">
            <span className="inline-block rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-3 py-1 text-xs font-extrabold text-[#991B1B]">
              صافي الربح المؤكد (بعد التسوية والإعلانات)
            </span>
            <div className="text-4xl font-black text-[#7F1D1D]">
              {confirmedNetProfit} <span className="text-lg font-bold text-[#991B1B]">MAD</span>
            </div>
            <p className="text-xs text-[#2A1215]/65">
              يعتمد فقط على التسويات المالية المؤكدة ناقص مصاريف الإعلانات المسجلة.
            </p>
          </div>
        </div>

        {/* Recent Orders Card */}
        <div className="nuvora-card nouvora-soft-glow p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[#FEF2F2] pb-4">
            <h2 className="text-lg font-black text-[#2A1215]">أحدث الطلبات الواردة</h2>
            <Link
              href="/admin/orders"
              className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0] px-3.5 py-1.5 text-xs font-extrabold text-[#7F1D1D] hover:bg-red-100 transition"
            >
              عرض جميع الطلبات
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="text-sm text-[#2A1215]/60 py-8 text-center">
              لا توجد طلبات مسجلة حتى الآن. بمجرد تقديم طلب من صفحة الهبوط سيظهر هنا فوراً.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="text-xs text-[#7F1D1D] bg-[#FEF2F2]/70">
                  <tr>
                    <th className="py-3 px-3 rounded-r-xl">المرجع</th>
                    <th className="py-3 px-3">العميل</th>
                    <th className="py-3 px-3">الهاتف</th>
                    <th className="py-3 px-3">المدينة</th>
                    <th className="py-3 px-3">الكمية</th>
                    <th className="py-3 px-3">المبلغ</th>
                    <th className="py-3 px-3">الحالة الداخلية</th>
                    <th className="py-3 px-3 rounded-l-xl">حالة CODPLUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FEF2F2]">
                  {orders.slice(0, 10).map((o) => (
                    <tr key={o.id} className="hover:bg-[#FCF8F8] transition">
                      <td className="py-3.5 px-3 font-extrabold">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="text-[#991B1B] hover:underline"
                        >
                          {o.orderRef}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3 font-semibold">{o.customerName}</td>
                      <td className="py-3.5 px-3" dir="ltr">
                        {o.phone}
                      </td>
                      <td className="py-3.5 px-3">{o.city}</td>
                      <td className="py-3.5 px-3 font-bold">{o.quantity}</td>
                      <td className="py-3.5 px-3 font-black text-[#7F1D1D]">
                        {o.totalAmount} MAD
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="inline-block rounded-lg bg-[#FEF2F2] border border-[#F5D0D0] px-2.5 py-1 text-[11px] font-bold text-[#7F1D1D]">
                          {o.internalStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-bold text-[#2A1215]/75">
                        {o.codplusStatus || "بانتظار الربط"}
                      </td>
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
