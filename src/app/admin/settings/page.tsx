import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";


export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [productConfig, siteSettings] = await Promise.all([
    prisma.productConfig.findUnique({ where: { id: "nuvora-shoe-dryer" } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-[#173D35]">إعدادات المنتج والموقع</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nuvora-card p-6 space-y-3 text-sm">
            <h2 className="font-extrabold text-base border-b border-[#EAF7F1] pb-2">
              التسعير والتكاليف الحالية (MAD)
            </h2>
            <p><strong>سعر البيع:</strong> {productConfig?.sellingPrice ?? 299} MAD</p>
            <p><strong>تكلفة المنتج:</strong> {productConfig?.productCost ?? 125} MAD</p>
            <p><strong>رسوم التأكيد:</strong> {productConfig?.confirmationFee ?? 8} MAD</p>
            <p><strong>رسوم التغليف:</strong> {productConfig?.packagingFee ?? 6} MAD</p>
            <p><strong>رسوم التوصيل:</strong> {productConfig?.deliveryFee ?? 34} MAD</p>
            <p><strong>مرجع Marketplace:</strong> {productConfig?.codplusMarketplaceId}</p>
          </div>

          <div className="nuvora-card p-6 space-y-3 text-sm">
            <h2 className="font-extrabold text-base border-b border-[#EAF7F1] pb-2">
              بيانات صفحة الهبوط والدعم
            </h2>
            <p><strong>العنوان الرئيسي:</strong> {siteSettings?.heroHeadline}</p>
            <p><strong>هاتف الدعم:</strong> <span dir="ltr">{siteSettings?.supportPhone}</span></p>
            <p><strong>البريد الإلكتروني:</strong> <span dir="ltr">{siteSettings?.supportEmail}</span></p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
