import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 20)));

  const where: Record<string, unknown> = {};
  if (status) {
    where.OR = [{ internalStatus: status }, { codplusStatus: status }];
  }
  if (search) {
    where.OR = [
      { orderRef: { contains: search } },
      { customerName: { contains: search } },
      { phone: { contains: search } },
      { city: { contains: search } },
      { codplusOrderId: { contains: search } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
  ]);

  return NextResponse.json(
    { ok: true, orders, total, page, pageSize },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
