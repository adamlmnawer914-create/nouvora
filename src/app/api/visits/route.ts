import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    await prisma.landingVisit.create({
      data: {
        sessionId: typeof body.sessionId === "string" ? body.sessionId.slice(0, 64) : null,
        utmSource: typeof body.utmSource === "string" ? body.utmSource.slice(0, 100) : null,
        utmMedium: typeof body.utmMedium === "string" ? body.utmMedium.slice(0, 100) : null,
        utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign.slice(0, 100) : null,
        utmContent: typeof body.utmContent === "string" ? body.utmContent.slice(0, 100) : null,
        referrer: req.headers.get("referer")?.slice(0, 200) || null,
        userAgent: req.headers.get("user-agent")?.slice(0, 200) || null,
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
