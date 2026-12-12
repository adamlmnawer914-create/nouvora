import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const ALLOWED_INTERNAL_STATUSES = new Set([
  "PENDING_CODPLUS",
  "CODPLUS_SYNC_FAILED",
  "SUBMITTED_TO_CODPLUS",
  "CONTACTED",
  "NO_ANSWER",
  "CONFIRMED_INTERNAL",
  "SHIPPED_INTERNAL",
  "DELIVERED_INTERNAL",
  "CANCELLED_INTERNAL",
  "RETURNED_INTERNAL",
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      statusHistory: { orderBy: { createdAt: "desc" } },
      transactions: { orderBy: { occurredAt: "desc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, order });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const note = typeof body.note === "string" ? body.note.trim() : "";
  const nextStatus =
    typeof body.internalStatus === "string" ? body.internalStatus.trim() : "";

  if (nextStatus && !ALLOWED_INTERNAL_STATUSES.has(nextStatus)) {
    return NextResponse.json({ ok: false, error: "حالة غير صالحة" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  }

  const finalStatus = nextStatus || order.internalStatus;
  const historyNote = nextStatus
    ? `تغيير الحالة الداخلية إلى ${nextStatus} بواسطة ${session.name}${note ? ` — ${note}` : ""}`
    : note
      ? `ملاحظة إدارية (${session.name}): ${note}`
      : "";

  // Never override codplusStatus manually; only update internalStatus and notes
  const updated = await prisma.order.update({
    where: { id },
    data: {
      internalStatus: finalStatus,
      notes: note || order.notes,
      statusHistory: historyNote
        ? {
            create: {
              source: "INTERNAL",
              status: finalStatus,
              note: historyNote,
            },
          }
        : undefined,
    },
  });

  await prisma.auditLog.create({
    data: {
      adminId: session.adminId,
      action: nextStatus ? "ORDER_STATUS_UPDATED" : "ORDER_NOTE_UPDATED",
      entity: "Order",
      entityId: id,
      details: historyNote,
    },
  });

  return NextResponse.json({ ok: true, order: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, orderRef: true, customerName: true },
  });

  if (!order) {
    return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  }

  await prisma.order.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      adminId: session.adminId,
      action: "ORDER_DELETED",
      entity: "Order",
      entityId: id,
      details: `حذف الطلب ${order.orderRef} (${order.customerName}) بواسطة ${session.name}`,
    },
  });

  return NextResponse.json({ ok: true });
}
