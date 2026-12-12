import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCodplusConfigStatus } from "@/lib/codplus/adapter";
import Link from "next/link";
import { AlertTriangle, ShoppingBag, TrendingUp, Wallet, CheckCircle2 } from "lucide-react";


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
        city: true,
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
  ].concat([Promise.resolve(getCodplusConfigStatus())] as never) as [
    Promise<
      Array<{
        id: string;
        orderRef: string;
        customerName: string;
        city: string;
        totalAmount: number;
        productCost: number;
        confirmationFee: number;
        packagingFee: number;
        deliveryFee: number;
        internalStatus: string;
        codplusStatus: string | null;
        createdAt: Date;
      }>
    >,
    Promise<Array<{ amount: number }>>,
    Promise<Array<{ amount: number }>>,
    Promise<ReturnType<typeof getCodplusConfigStatus>>
  ]);

  const totalOrders = orders.length;
  const countByCodplus = (s: string) =>
    orders.filter((o) => (o.codplusStatus || "").toUpperCase() === s).length;

  const newOrders = orders.filter((o) => o.internalStatus === "PENDING_CODPLUS" || o.codplusStatus === "NEW").length;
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
      <div className="space-y-6">
        {!codplusStatus.isConfigured && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900">
                <p className="font-bold">تنبيه: ربط CODPLUS API الرسمي غير مكتمل</p>
                <p className="text-xs mt-1 text-amber-800">
                  المتغيرات المفقودة: {codplusStatus.missingItems.join(" • ")}
                </p>
              </div>
            </div>
            <Link
              href="/admin/integrations"
              className="shrink-0 rounded-xl bg-amber-600 text-white text-xs font-bold px-4 py-2 hover:bg-amber-700"
            >
              فحص الربط
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "إجمالي الطلبات", value: totalOrders, icon: ShoppingBag },
            { label: "طلبات جديدة", value: newOrders, icon: ShoppingBag },
            { label: "مؤكدة (CODPLUS)", value: confirmedOrders, icon: CheckCircle2 },
            { label: "قيد التوصيل", value: shippedOrders, icon: TrendingUp },
            { label: "تم التوصيل", value: deliveredOrders, icon: CheckCircle2 },
            { label: "ملغاة", value: cancelledOrders, icon: AlertTriangle },
            { label: "مرتجعة", value: returnedOrders, icon: AlertTriangle },
            { label: "إجمالي المبيعات", value: `${totalSales} MAD`, icon: Wallet },
          ].map((stat) => (
            <div key={stat.label} className="nuvora-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#173D35]/65">
                <span>{stat.label}</span>
                <stat.icon className="h-4 w-4 text-[#62B99A]" />
              </div>
              <div className="text-2xl font-black text-[#173D35]">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="nuvora-card p-6 space-y-1">
            <span className="text-xs font-bold text-[#173D35]/65">
              الربح التقديري (للطلبات المسلمة)
            </span>
            <div className="text-3xl font-black text-[#173D35]">
              {estimatedProfit} MAD
            </div>
            <p className="text-xs text-[#173D35]/60">
              محسوب من الطلبات المسلمة ناقص تكلفة المنتج ورسوم CODPLUS التقديرية.
            </p>
          </div>
          <div className="nuvora-card p-6 space-y-1">
            <span className="text-xs font-bold text-[#173D35]/65">
              صافي الربح المؤكد (بعد التسوية والإعلانات)
            </span>
            <div className="text-3xl font-black text-[#1647C9]">
              {confirmedNetProfit} MAD
            </div>
            <p className="text-xs text-[#173D35]/60">
              يعتمد فقط على التسويات المالية المؤكدة ناقص مصاريف الإعلانات المسجلة.
            </p>
          </div>
        </div>

        <div className="nuvora-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#173D35]">أحدث الطلبات</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#1647C9] hover:underline"
            >
              عرض جميع الطلبات
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-[#173D35]/60 py-6 text-center">
              لا توجد طلبات مسجلة حتى الآن.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="text-xs text-[#173D35]/60 border-b border-[#EAF7F1]">
                  <tr>
                    <th className="py-2">المرجع</th>
                    <th className="py-2">العميل</th>
                    <th className="py-2">المدينة</th>
                    <th className="py-2">المبلغ</th>
                    <th className="py-2">الحالة الداخلية</th>
                    <th className="py-2">حالة CODPLUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF7F1]">
                  {orders.slice(0, 8).map((o) => (
                    <tr key={o.id} className="hover:bg-[#F5F7F6]">
                      <td className="py-3 font-bold">
                        <Link href={`/admin/orders/${o.id}`} className="text-[#1647C9] hover:underline">
                          {o.orderRef}
                        </Link>
                      </td>
                      <td className="py-3">{o.customerName}</td>
                      <td className="py-3">{o.city}</td>
                      <td className="py-3 font-bold">{o.totalAmount} MAD</td>
                      <td className="py-3 text-xs">{o.internalStatus}</td>
                      <td className="py-3 text-xs font-bold">
                        {o.codplusStatus || "غير متزامن"}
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
