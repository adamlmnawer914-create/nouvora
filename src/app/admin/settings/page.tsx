import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { Settings } from "lucide-react";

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
        <div className="nuvora-card nouvora-soft-glow p-6 border-t-4 border-t-[#B91C1C] flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center">
            <Settings className="h-5 w-5 text-[#B91C1C]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#2A1215]">إعدادات المنتج والموقع</h1>
            <p className="text-xs text-[#2A1215]/65">التسعير، التكاليف، ومعلومات الدعم</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nuvora-card nouvora-soft-glow p-6 space-y-3 text-sm border-r-4 border-r-[#7F1D1D]">
            <h2 className="font-black text-base text-[#7F1D1D] border-b border-[#FEF2F2] pb-2">
              التسعير والتكاليف الحالية (MAD)
            </h2>
            <p><strong>سعر البيع:</strong> {productConfig?.sellingPrice ?? 299} MAD</p>
            <p><strong>تكلفة المنتج:</strong> {productConfig?.productCost ?? 125} MAD</p>
            <p><strong>رسوم التأكيد:</strong> {productConfig?.confirmationFee ?? 8} MAD</p>
            <p><strong>رسوم التغليف:</strong> {productConfig?.packagingFee ?? 6} MAD</p>
            <p><strong>رسوم التوصيل:</strong> {productConfig?.deliveryFee ?? 34} MAD</p>
            <p><strong>مرجع Marketplace:</strong> {productConfig?.codplusMarketplaceId}</p>
          </div>

          <div className="nuvora-card nouvora-soft-glow p-6 space-y-3 text-sm border-r-4 border-r-[#B91C1C]">
            <h2 className="font-black text-base text-[#7F1D1D] border-b border-[#FEF2F2] pb-2">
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
