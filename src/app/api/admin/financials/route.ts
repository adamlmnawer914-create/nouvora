import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const [orders, adSpends, transactions] = await Promise.all([
    prisma.order.findMany({
      select: {
        totalAmount: true,
        productCost: true,
        confirmationFee: true,
        packagingFee: true,
        deliveryFee: true,
        codplusStatus: true,
        internalStatus: true,
      },
    }),
    prisma.adSpendRecord.findMany({ orderBy: { spendDate: "desc" } }),
    prisma.financialTransaction.findMany({ orderBy: { occurredAt: "desc" } }),
  ]);

  let grossSales = 0;
  let deliveredSales = 0;
  let totalProductCosts = 0;
  let totalServiceFees = 0;

  for (const o of orders) {
    grossSales += o.totalAmount;
    const isDelivered = o.codplusStatus?.toUpperCase() === "DELIVERED";
    if (isDelivered) {
      deliveredSales += o.totalAmount;
      totalProductCosts += o.productCost;
      totalServiceFees += o.confirmationFee + o.packagingFee + o.deliveryFee;
    }
  }

  const totalAdSpend = adSpends.reduce((acc, a) => acc + a.amount, 0);
  const confirmedSettlements = transactions
    .filter((t) => t.type === "SETTLEMENT" && t.isConfirmed)
    .reduce((acc, t) => acc + t.amount, 0);

  const estimatedProfit = deliveredSales - totalProductCosts - totalServiceFees;
  const netProfitAfterAds = estimatedProfit - totalAdSpend;

  return NextResponse.json({
    ok: true,
    summary: {
      grossSales,
      deliveredSales,
      totalProductCosts,
      totalServiceFees,
      estimatedProfit,
      confirmedSettlements,
      totalAdSpend,
      netProfitAfterAds,
    },
    adSpends,
    transactions,
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (body.kind === "AD_SPEND") {
    const record = await prisma.adSpendRecord.create({
      data: {
        source: String(body.source || "facebook"),
        campaign: body.campaign ? String(body.campaign) : null,
        amount: Number(body.amount || 0),
        spendDate: body.spendDate ? new Date(body.spendDate) : new Date(),
        notes: body.notes ? String(body.notes) : null,
      },
    });
    return NextResponse.json({ ok: true, record });
  }

  if (body.kind === "SETTLEMENT") {
    const tx = await prisma.financialTransaction.create({
      data: {
        type: "SETTLEMENT",
        amount: Number(body.amount || 0),
        isConfirmed: Boolean(body.isConfirmed),
        description: String(body.description || "تسوية مالية من CODPLUS"),
        reference: body.reference ? String(body.reference) : null,
      },
    });
    return NextResponse.json({ ok: true, tx });
  }

  return NextResponse.json({ ok: false, error: "Invalid kind" }, { status: 400 });
}
