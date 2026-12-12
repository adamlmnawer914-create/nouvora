import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { q = "", status = "" } = await searchParams;

  const where: Record<string, unknown> = {};
  if (status) {
    where.OR = [{ internalStatus: status }, { codplusStatus: status }];
  }
  if (q) {
    where.OR = [
      { orderRef: { contains: q } },
      { customerName: { contains: q } },
      { phone: { contains: q } },
      { city: { contains: q } },
      { codplusOrderId: { contains: q } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="nuvora-card nouvora-soft-glow p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t-4 border-t-[#B91C1C]">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-[#B91C1C]" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#2A1215]">إدارة الطلبات</h1>
              <p className="text-xs text-[#2A1215]/65">
                إجمالي الطلبات المعروضة: {orders.length}
              </p>
            </div>
          </div>

          <form className="flex gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-[#B91C1C] absolute right-3 top-3" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="بحث بالاسم، الهاتف، المدينة..."
                className="rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] pr-9 pl-4 py-2.5 text-sm focus:border-[#B91C1C] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] text-white px-5 py-2.5 text-sm font-bold cursor-pointer shadow-sm"
            >
              بحث
            </button>
          </form>
        </div>

        <div className="nuvora-card nouvora-soft-glow p-6 overflow-x-auto">
          {orders.length === 0 ? (
            <p className="text-center text-sm text-[#2A1215]/60 py-10">
              لا توجد طلبات مطابقة للبحث حالياً.
            </p>
          ) : (
            <table className="w-full text-sm text-right">
              <thead className="text-xs text-[#7F1D1D] bg-[#FEF2F2]/70">
                <tr>
                  <th className="py-3 px-3 rounded-r-xl">المرجع الداخلي</th>
                  <th className="py-3 px-3">مرجع CODPLUS</th>
                  <th className="py-3 px-3">العميل</th>
                  <th className="py-3 px-3">الهاتف</th>
                  <th className="py-3 px-3">المدينة</th>
                  <th className="py-3 px-3">الكمية</th>
                  <th className="py-3 px-3">المجموع</th>
                  <th className="py-3 px-3">الحالة الداخلية</th>
                  <th className="py-3 px-3 rounded-l-xl">حالة CODPLUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FEF2F2]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FCF8F8] transition">
                    <td className="py-3.5 px-3 font-extrabold">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-[#991B1B] hover:underline"
                      >
                        {o.orderRef}
                      </Link>
                    </td>
                    <td className="py-3.5 px-3 text-xs">{o.codplusOrderId || "—"}</td>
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
                    <td className="py-3.5 px-3 text-xs font-bold">
                      {o.codplusStatus || "بانتظار الربط"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
