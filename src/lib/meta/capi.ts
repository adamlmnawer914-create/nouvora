import crypto from "crypto";

export type MetaWebsiteEventName = "PageView" | "ViewContent" | "Lead";

export interface MetaCapiUserData {
  clientIpAddress?: string;
  clientUserAgent?: string;
  fbp?: string;
  fbc?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  country?: string;
}

export interface SendMetaCapiParams {
  eventName: MetaWebsiteEventName;
  eventId: string;
  eventSourceUrl: string;
  consentGiven?: boolean;
  userData: MetaCapiUserData;
  customData?: Record<string, unknown>;
}

export interface SendMetaCapiResult {
  sent: boolean;
  missingToken?: boolean;
  eventsReceived?: number;
  errorMessage?: string;
}

export function sha256Hash(value: string): string {
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export function hashPhoneForMeta(phone: string): string {
  const digitsOnly = phone.replace(/\D/g, "");
  return sha256Hash(digitsOnly);
}

export function getMetaConfig() {
  const pixelId =
    process.env.META_PIXEL_ID?.trim() ||
    process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ||
    "2180298216189895";
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim() || "";
  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim() || "";
  return { pixelId, accessToken, testEventCode };
}

export async function sendMetaCapiEvent(
  params: SendMetaCapiParams
): Promise<SendMetaCapiResult> {
  const { pixelId, accessToken, testEventCode } = getMetaConfig();

  if (!accessToken) {
    return {
      sent: false,
      missingToken: true,
      errorMessage: "META_CAPI_ACCESS_TOKEN is not configured on the server.",
    };
  }

  const user_data: Record<string, unknown> = {};
  if (params.userData.clientIpAddress) {
    user_data.client_ip_address = params.userData.clientIpAddress;
  }
  if (params.userData.clientUserAgent) {
    user_data.client_user_agent = params.userData.clientUserAgent;
  }
  if (params.userData.fbp) user_data.fbp = params.userData.fbp;
  if (params.userData.fbc) user_data.fbc = params.userData.fbc;

  // Hash PII with SHA-256 only when appropriate user consent is granted
  if (params.consentGiven) {
    if (params.userData.phone) {
      user_data.ph = [hashPhoneForMeta(params.userData.phone)];
    }
    if (params.userData.firstName) {
      user_data.fn = [sha256Hash(params.userData.firstName)];
    }
    if (params.userData.lastName) {
      user_data.ln = [sha256Hash(params.userData.lastName)];
    }
    if (params.userData.city) {
      user_data.ct = [sha256Hash(params.userData.city)];
    }
    user_data.country = [sha256Hash(params.userData.country || "ma")];
  }

  const eventPayload: Record<string, unknown> = {
    event_name: params.eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: params.eventId,
    action_source: "website",
    event_source_url: params.eventSourceUrl,
    user_data,
  };

  if (params.customData) {
    eventPayload.custom_data = params.customData;
  }

  const body: Record<string, unknown> = {
    data: [eventPayload],
  };

  if (testEventCode) {
    body.test_event_code = testEventCode;
  }

  try {
    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        sent: false,
        errorMessage: data?.error?.message || `Meta CAPI HTTP ${res.status}`,
      };
    }

    return {
      sent: true,
      eventsReceived: Number(data?.events_received || 1),
    };
  } catch (err: unknown) {
    return {
      sent: false,
      errorMessage: err instanceof Error ? err.message : "Meta CAPI network error",
    };
  }
}
