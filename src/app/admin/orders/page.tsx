import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import Link from "next/link";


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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold text-[#173D35]">إدارة الطلبات</h1>
          <form className="flex gap-2">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="بحث بالاسم، الهاتف، المرجع..."
              className="rounded-xl border border-[#DCE4F0] bg-white px-4 py-2 text-sm focus:border-[#62B99A] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#173D35] text-white px-4 py-2 text-sm font-bold cursor-pointer"
            >
              بحث
            </button>
          </form>
        </div>

        <div className="nuvora-card p-6 overflow-x-auto">
          {orders.length === 0 ? (
            <p className="text-center text-sm text-[#173D35]/60 py-8">
              لا توجد طلبات مطابقة للبحث.
            </p>
          ) : (
            <table className="w-full text-sm text-right">
              <thead className="text-xs text-[#173D35]/60 border-b border-[#EAF7F1]">
                <tr>
                  <th className="py-3">المرجع الداخلي</th>
                  <th className="py-3">مرجع CODPLUS</th>
                  <th className="py-3">العميل</th>
                  <th className="py-3">الهاتف</th>
                  <th className="py-3">المدينة</th>
                  <th className="py-3">الكمية</th>
                  <th className="py-3">المجموع</th>
                  <th className="py-3">الحالة الداخلية</th>
                  <th className="py-3">حالة CODPLUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF7F1]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F5F7F6]">
                    <td className="py-3 font-bold">
                      <Link href={`/admin/orders/${o.id}`} className="text-[#1647C9] hover:underline">
                        {o.orderRef}
                      </Link>
                    </td>
                    <td className="py-3 text-xs">{o.codplusOrderId || "—"}</td>
                    <td className="py-3">{o.customerName}</td>
                    <td className="py-3" dir="ltr">
                      {o.phone}
                    </td>
                    <td className="py-3">{o.city}</td>
                    <td className="py-3">{o.quantity}</td>
                    <td className="py-3 font-bold">{o.totalAmount} MAD</td>
                    <td className="py-3 text-xs">{o.internalStatus}</td>
                    <td className="py-3 text-xs font-bold">{o.codplusStatus || "—"}</td>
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
