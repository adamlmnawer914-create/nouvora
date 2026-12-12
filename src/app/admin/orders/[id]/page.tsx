import { redirect, notFound } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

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
        <div className="nuvora-card nouvora-soft-glow p-6 flex items-center justify-between border-t-4 border-t-[#B91C1C]">
          <h1 className="text-2xl font-black text-[#2A1215]">
            تفاصيل الطلب <span className="text-[#991B1B]">{order.orderRef}</span>
          </h1>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF2F2] border border-[#F5D0D0] px-4 py-2 text-sm font-bold text-[#7F1D1D] hover:bg-red-100 transition"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة إلى الطلبات</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nuvora-card nouvora-soft-glow p-6 space-y-3 text-sm border-r-4 border-r-[#7F1D1D]">
            <h2 className="font-black text-base text-[#7F1D1D] border-b border-[#FEF2F2] pb-2">
              بيانات العميل والتوصيل
            </h2>
            <p><strong>الاسم:</strong> {order.customerName}</p>
            <p><strong>الهاتف:</strong> <span dir="ltr">{order.phone}</span></p>
            <p><strong>المدينة:</strong> {order.city}</p>
            <p><strong>العنوان:</strong> {order.address}</p>
            <p><strong>الملاحظات:</strong> {order.notes || "لا توجد"}</p>
          </div>

          <div className="nuvora-card nouvora-soft-glow p-6 space-y-3 text-sm border-r-4 border-r-[#B91C1C]">
            <h2 className="font-black text-base text-[#7F1D1D] border-b border-[#FEF2F2] pb-2">
              التفاصيل المالية و CODPLUS
            </h2>
            <p><strong>الكمية:</strong> {order.quantity}</p>
            <p><strong>سعر الوحدة:</strong> {order.unitPrice} MAD</p>
            <p><strong>المجموع:</strong> <span className="font-black text-[#7F1D1D]">{order.totalAmount} MAD</span></p>
            <p><strong>مرجع CODPLUS:</strong> {order.codplusOrderId || "غير متوفر"}</p>
            <p><strong>الحالة الداخلية:</strong> {order.internalStatus}</p>
            <p><strong>حالة CODPLUS الرسمية:</strong> {order.codplusStatus || "بانتظار الربط"}</p>
          </div>
        </div>

        <div className="nuvora-card nouvora-soft-glow p-6 space-y-4">
          <h2 className="font-black text-base text-[#2A1215]">سجل الحالات (Status History)</h2>
          <div className="space-y-2.5 text-sm">
            {order.statusHistory.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-2xl bg-[#FEF2F2]/60 border border-[#F5D0D0]/60 p-4"
              >
                <div>
                  <span className="font-extrabold text-[#7F1D1D]">{h.status}</span>
                  <span className="mx-2 text-xs font-bold text-[#991B1B]">({h.source})</span>
                  {h.note && <p className="text-xs text-[#2A1215]/75 mt-1">{h.note}</p>}
                </div>
                <span className="text-xs text-[#2A1215]/60">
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
