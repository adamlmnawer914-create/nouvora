import { NextRequest, NextResponse } from "next/server";
import { sendMetaCapiEvent } from "@/lib/meta/capi";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventName = body?.eventName;
    const eventId = typeof body?.eventId === "string" ? body.eventId.trim() : "";
    const eventSourceUrl =
      typeof body?.eventSourceUrl === "string"
        ? body.eventSourceUrl.trim()
        : req.headers.get("referer") || process.env.NEXT_PUBLIC_SITE_URL || "";

    // Lead is strictly triggered on the server ONLY after CODPLUS accepts an order.
    if (eventName !== "PageView" && eventName !== "ViewContent") {
      return NextResponse.json(
        { ok: false, error: "Unsupported browser-triggered CAPI event" },
        { status: 400 }
      );
    }

    if (!eventId) {
      return NextResponse.json(
        { ok: false, error: "eventId is required for deduplication" },
        { status: 400 }
      );
    }

    const clientIpAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      undefined;
    const clientUserAgent = req.headers.get("user-agent") || undefined;
    const fbp = req.cookies.get("_fbp")?.value;
    const fbc = req.cookies.get("_fbc")?.value;

    const result = await sendMetaCapiEvent({
      eventName,
      eventId,
      eventSourceUrl,
      consentGiven: false,
      userData: {
        clientIpAddress,
        clientUserAgent,
        fbp,
        fbc,
      },
      customData:
        eventName === "ViewContent" && body?.customData
          ? body.customData
          : undefined,
    });

    return NextResponse.json({ ok: true, capi: result });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
