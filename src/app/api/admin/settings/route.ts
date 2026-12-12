import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { productConfigSchema } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const [productConfig, siteSettings] = await Promise.all([
    prisma.productConfig.findUnique({ where: { id: "nuvora-shoe-dryer" } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return NextResponse.json({ ok: true, productConfig, siteSettings });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.productConfig) {
    const parsed = productConfigSchema.safeParse(body.productConfig);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "قيم إعدادات المنتج غير صالحة" },
        { status: 400 }
      );
    }
    await prisma.productConfig.update({
      where: { id: "nuvora-shoe-dryer" },
      data: parsed.data,
    });
  }

  if (body.siteSettings) {
    const s = body.siteSettings;
    await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        heroHeadline: typeof s.heroHeadline === "string" ? s.heroHeadline : undefined,
        heroSubheadline: typeof s.heroSubheadline === "string" ? s.heroSubheadline : undefined,
        supportPhone: typeof s.supportPhone === "string" ? s.supportPhone : undefined,
        supportEmail: typeof s.supportEmail === "string" ? s.supportEmail : undefined,
        supportWhatsapp: typeof s.supportWhatsapp === "string" ? s.supportWhatsapp : undefined,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      adminId: session.adminId,
      action: "SETTINGS_UPDATED",
      entity: "ProductConfig/SiteSettings",
    },
  });

  return NextResponse.json({ ok: true });
}
