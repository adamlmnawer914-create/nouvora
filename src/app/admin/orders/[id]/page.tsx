import { redirect, notFound } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import Link from "next/link";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { statusHistory: { orderBy: { createdAt: "desc" } } },
  });

  if (!order) notFound();

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-[#173D35]">
            تفاصيل الطلب {order.orderRef}
          </h1>
          <Link href="/admin/orders" className="text-sm font-bold text-[#1647C9] hover:underline">
            العودة إلى الطلبات
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nuvora-card p-6 space-y-3 text-sm">
            <h2 className="font-extrabold text-base border-b border-[#EAF7F1] pb-2">
              بيانات العميل والتوصيل
            </h2>
            <p><strong>الاسم:</strong> {order.customerName}</p>
            <p><strong>الهاتف:</strong> <span dir="ltr">{order.phone}</span></p>
            <p><strong>المدينة:</strong> {order.city}</p>
            <p><strong>العنوان:</strong> {order.address}</p>
            <p><strong>الملاحظات:</strong> {order.notes || "لا توجد"}</p>
          </div>

          <div className="nuvora-card p-6 space-y-3 text-sm">
            <h2 className="font-extrabold text-base border-b border-[#EAF7F1] pb-2">
              التفاصيل المالية و CODPLUS
            </h2>
            <p><strong>الكمية:</strong> {order.quantity}</p>
            <p><strong>سعر الوحدة:</strong> {order.unitPrice} MAD</p>
            <p><strong>المجموع:</strong> {order.totalAmount} MAD</p>
            <p><strong>مرجع CODPLUS:</strong> {order.codplusOrderId || "غير متوفر"}</p>
            <p><strong>الحالة الداخلية:</strong> {order.internalStatus}</p>
            <p><strong>حالة CODPLUS الرسمية:</strong> {order.codplusStatus || "غير متزامن"}</p>
          </div>
        </div>

        <div className="nuvora-card p-6 space-y-4">
          <h2 className="font-extrabold text-base">سجل الحالات (Status History)</h2>
          <div className="space-y-2 text-sm">
            {order.statusHistory.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl bg-[#F5F7F6] p-3"
              >
                <div>
                  <span className="font-bold text-[#173D35]">{h.status}</span>
                  <span className="mx-2 text-xs text-[#1647C9]">({h.source})</span>
                  {h.note && <p className="text-xs text-[#173D35]/75 mt-1">{h.note}</p>}
                </div>
                <span className="text-xs text-[#173D35]/60">
                  {new Date(h.createdAt).toLocaleString("ar-MA")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
