import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.CODPLUS_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "CODPLUS webhook secret is not configured" },
      { status: 503 }
    );
  }

  const signature = req.headers.get("x-codplus-signature") || "";
  const rawBody = await req.text();

  const expectedSig = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (!signature || signature !== expectedSig) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const codplusOrderId = String(payload?.order_id || payload?.id || "");
    const newStatus = String(payload?.status || "");

    if (!codplusOrderId || !newStatus) {
      return NextResponse.json({ ok: false, error: "Missing order_id or status" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { codplusOrderId },
    });

    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
    }

    if (order.codplusStatus === newStatus) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        codplusStatus: newStatus,
        codplusSyncedAt: new Date(),
        statusHistory: {
          create: {
            source: "CODPLUS_WEBHOOK",
            status: newStatus,
            note: `تحديث تلقائي من CODPLUS Webhook`,
            rawPayload: rawBody,
          },
        },
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }
}
