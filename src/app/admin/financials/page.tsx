import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { Wallet } from "lucide-react";

export default async function AdminFinancialsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [orders, adSpends, transactions] = await Promise.all([
    prisma.order.findMany(),
    prisma.adSpendRecord.findMany({ orderBy: { spendDate: "desc" } }),
    prisma.financialTransaction.findMany({ orderBy: { occurredAt: "desc" } }),
  ]);

  const grossSales = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const deliveredOrders = orders.filter((o) => o.codplusStatus?.toUpperCase() === "DELIVERED");
  const deliveredSales = deliveredOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const productCosts = deliveredOrders.reduce((acc, o) => acc + o.productCost, 0);
  const serviceFees = deliveredOrders.reduce(
    (acc, o) => acc + o.confirmationFee + o.packagingFee + o.deliveryFee,
    0
  );
  const estimatedProfit = deliveredSales - productCosts - serviceFees;
  const totalAdSpend = adSpends.reduce((acc, a) => acc + a.amount, 0);
  const confirmedSettlements = transactions
    .filter((t) => t.type === "SETTLEMENT" && t.isConfirmed)
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="nuvora-card nouvora-soft-glow p-6 border-t-4 border-t-[#B91C1C] flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
            <Wallet className="h-5 w-5 text-[#B91C1C]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#2A1215]">الإدارة المالية</h1>
            <p className="text-xs text-[#2A1215]/65">متابعة دقيقة للمبيعات، التكاليف، والتسويات المؤكدة</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "إجمالي المبيعات (Gross)", value: `${grossSales} MAD` },
            { label: "مبيعات الطلبات المسلمة", value: `${deliveredSales} MAD` },
            { label: "تكلفة المنتج (المسلمة)", value: `${productCosts} MAD` },
            { label: "رسوم CODPLUS (تأكيد+تغليف+توصيل)", value: `${serviceFees} MAD` },
            { label: "الربح التقديري", value: `${estimatedProfit} MAD` },
            { label: "التسويات المؤكدة المستلمة", value: `${confirmedSettlements} MAD` },
            { label: "مصاريف الإعلانات", value: `${totalAdSpend} MAD` },
            {
              label: "صافي الربح بعد الإعلانات",
              value: `${confirmedSettlements - totalAdSpend} MAD`,
            },
          ].map((c) => (
            <div key={c.label} className="nuvora-card nouvora-soft-glow p-5 border-t-4 border-t-[#7F1D1D] space-y-2">
              <span className="text-xs font-bold text-[#2A1215]/65 block">{c.label}</span>
              <div className="text-2xl font-black text-[#7F1D1D]">{c.value}</div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
