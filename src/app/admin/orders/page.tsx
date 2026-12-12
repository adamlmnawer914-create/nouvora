import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersBoard } from "@/components/admin/OrdersBoard";
import { INTERNAL_STATUS_OPTIONS } from "@/lib/orderStatuses";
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
      { orderRef: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { city: { contains: q, mode: "insensitive" } },
      { address: { contains: q, mode: "insensitive" } },
      { codplusOrderId: { contains: q } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const serializedOrders = orders.map((o) => ({
    id: o.id,
    orderRef: o.orderRef,
    codplusOrderId: o.codplusOrderId,
    customerName: o.customerName,
    phone: o.phone,
    city: o.city,
    address: o.address,
    quantity: o.quantity,
    unitPrice: o.unitPrice,
    totalAmount: o.totalAmount,
    notes: o.notes,
    internalStatus: o.internalStatus,
    codplusStatus: o.codplusStatus,
    createdAt: o.createdAt.toISOString(),
  }));

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="nuvora-card nouvora-soft-glow p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-t-4 border-t-[#B91C1C]">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
              <ShoppingBag className="h-6 w-6 text-[#B91C1C]" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#2A1215]">إدارة الطلبات والعملاء</h1>
              <p className="text-xs text-[#2A1215]/65">
                عرض كامل البيانات، العنوان، الملاحظات، تغيير الحالة، والمراسلة عبر واتساب ({orders.length} طلب)
              </p>
            </div>
          </div>

          <form className="flex flex-wrap gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-4 w-4 text-[#B91C1C] absolute right-3 top-3" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="بحث بالاسم، الهاتف، المدينة، العنوان..."
                className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] pr-9 pl-4 py-2.5 text-sm focus:border-[#B91C1C] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              name="status"
              defaultValue={status}
              className="rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-3.5 py-2.5 text-sm font-bold text-[#2A1215] focus:border-[#B91C1C] focus:outline-none"
            >
              <option value="">كل الحالات</option>
              {INTERNAL_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] text-white px-5 py-2.5 text-sm font-bold cursor-pointer shadow-sm"
            >
              تصفية
            </button>
          </form>
        </div>

        <OrdersBoard initialOrders={serializedOrders} />
      </div>
    </AdminShell>
  );
}
