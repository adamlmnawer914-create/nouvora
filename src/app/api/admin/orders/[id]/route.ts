import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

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

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  }

  // Note: We only update internal notes here. We NEVER allow manual override of codplusStatus.
  const updated = await prisma.order.update({
    where: { id },
    data: {
      notes: note || order.notes,
      statusHistory: note
        ? {
            create: {
              source: "INTERNAL",
              status: order.internalStatus,
              note: `ملاحظة إدارية (${session.name}): ${note}`,
            },
          }
        : undefined,
    },
  });

  await prisma.auditLog.create({
    data: {
      adminId: session.adminId,
      action: "ORDER_NOTE_UPDATED",
      entity: "Order",
      entityId: id,
      details: note,
    },
  });

  return NextResponse.json({ ok: true, order: updated });
}
