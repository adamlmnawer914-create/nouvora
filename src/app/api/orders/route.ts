import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOrderSchema, normalizeMoroccanPhone } from "@/lib/validation";
import { submitOrderToCodplus } from "@/lib/codplus/adapter";
import { sendMetaCapiEvent } from "@/lib/meta/capi";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "بيانات الطلب غير مكتملة أو غير صحيحة",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedPhone = normalizeMoroccanPhone(data.phone);
    const idempotencyKey =
      data.idempotencyKey ||
      crypto
        .createHash("sha256")
        .update(`${normalizedPhone}:${data.quantity}:${Math.floor(Date.now() / 60000)}`)
        .digest("hex");

    const existing = await prisma.order.findUnique({
      where: { idempotencyKey },
      select: { id: true, orderRef: true, codplusOrderId: true, internalStatus: true },
    });

    if (existing) {
      if (existing.codplusOrderId) {
        return NextResponse.json({
          ok: true,
          orderRef: existing.orderRef,
          codplusOrderId: existing.codplusOrderId,
          message: "تم تسجيل طلبك بنجاح مسبقاً!",
        });
      }
      return NextResponse.json(
        {
          ok: false,
          orderRef: existing.orderRef,
          error:
            "تم استلام طلبك داخلياً، لكن تعذر إرساله تلقائياً إلى نظام التوصيل CODPLUS حالياً. سيتواصل معك فريقنا.",
        },
        { status: 503 }
      );
    }

    const config = await prisma.productConfig.findUnique({
      where: { id: "nuvora-shoe-dryer" },
    });

    const unitPrice = config?.sellingPrice ?? 299;
    const productCost = config?.productCost ?? 125;
    const confirmationFee = config?.confirmationFee ?? 8;
    const packagingFee = config?.packagingFee ?? 6;
    const deliveryFee = config?.deliveryFee ?? 34;
    const totalAmount = unitPrice * data.quantity;
    const orderRef = `NUV-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const order = await prisma.order.create({
      data: {
        orderRef,
        customerName: data.customerName,
        phone: normalizedPhone,
        city: data.city,
        address: data.address,
        quantity: data.quantity,
        unitPrice,
        totalAmount,
        productCost: productCost * data.quantity,
        confirmationFee,
        packagingFee,
        deliveryFee,
        notes: data.notes || null,
        consentGiven: data.consentGiven,
        idempotencyKey,
        internalStatus: "PENDING_CODPLUS",
        utmSource: data.utmSource || null,
        utmMedium: data.utmMedium || null,
        utmCampaign: data.utmCampaign || null,
        utmContent: data.utmContent || null,
        statusHistory: {
          create: {
            source: "INTERNAL",
            status: "PENDING_CODPLUS",
            note: "تم إنشاء الطلب في قاعدة بيانات NUVORA",
          },
        },
      },
    });

    const codplusProductId =
      config?.codplusApiProductId || process.env.CODPLUS_PRODUCT_ID || "";

    const codplusResult = await submitOrderToCodplus({
      orderRef: order.orderRef,
      idempotencyKey,
      customerName: data.customerName,
      phone: normalizedPhone,
      city: data.city,
      address: data.address,
      quantity: data.quantity,
      unitPrice,
      totalAmount,
      notes: data.notes,
      productId: codplusProductId,
    });

    if (!codplusResult.accepted) {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          internalStatus: "CODPLUS_SYNC_FAILED",
          codplusRawResp: JSON.stringify(codplusResult),
          statusHistory: {
            create: {
              source: "CODPLUS_API",
              status: "CODPLUS_SYNC_FAILED",
              note: codplusResult.errorMessage || "تعذر الإرسال إلى CODPLUS",
            },
          },
        },
      });

      return NextResponse.json({
        ok: true,
        codplusConfirmed: false,
        orderRef: order.orderRef,
        totalAmount,
        errorCode: codplusResult.errorCode,
        message:
          "تم تسجيل طلبك في متجر NOUVORA بنجاح! سيتواصل معك فريقنا الهاتفي قريباً لتأكيد طلبك قبل الشحن.",
      });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        codplusOrderId: codplusResult.codplusOrderId,
        codplusStatus: codplusResult.codplusStatus || "NEW",
        codplusSyncedAt: new Date(),
        internalStatus: "SUBMITTED_TO_CODPLUS",
        codplusRawResp: JSON.stringify(codplusResult.rawResponse || {}),
        statusHistory: {
          create: {
            source: "CODPLUS_API",
            status: codplusResult.codplusStatus || "NEW",
            note: `تم قبول الطلب في CODPLUS برقم ${codplusResult.codplusOrderId}`,
          },
        },
      },
    });

    const eventSourceUrl =
      typeof body?.eventSourceUrl === "string" && body.eventSourceUrl.trim()
        ? body.eventSourceUrl.trim()
        : req.headers.get("referer") || process.env.NEXT_PUBLIC_SITE_URL || "https://nouvora-ochre.vercel.app/";

    const leadEventId = `lead_${order.orderRef}`;
    const clientIpAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      undefined;
    const clientUserAgent = req.headers.get("user-agent") || undefined;
    const fbp = req.cookies.get("_fbp")?.value;
    const fbc = req.cookies.get("_fbc")?.value;

    const nameParts = data.customerName.trim().split(/\s+/);
    const firstName = nameParts[0] || undefined;
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : undefined;

    await sendMetaCapiEvent({
      eventName: "Lead",
      eventId: leadEventId,
      eventSourceUrl,
      consentGiven: data.consentGiven,
      userData: {
        clientIpAddress,
        clientUserAgent,
        fbp,
        fbc,
        phone: normalizedPhone,
        firstName,
        lastName,
        city: data.city,
        country: "ma",
      },
      customData: {
        content_name: "NOUVORA Multi Functional Electric Shoe Dryer",
        content_ids: [config?.codplusMarketplaceId || "7d9f601e-795f-48aa-a82b-82b9860f602f"],
        content_type: "product",
        value: totalAmount,
        currency: "MAD",
        num_items: data.quantity,
      },
    });

    return NextResponse.json({
      ok: true,
      codplusConfirmed: true,
      leadEventId,
      orderRef: order.orderRef,
      codplusOrderId: codplusResult.codplusOrderId,
      totalAmount,
      message: "تم تسجيل طلبك وإرساله بنجاح! سيتواصل معك فريق التأكيد قريباً.",
    });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { ok: false, error: "حدث خطأ غير متوقع أثناء معالجة الطلب" },
      { status: 500 }
    );
  }
}
