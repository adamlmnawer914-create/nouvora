import { prisma } from "@/lib/prisma";
import type {
  CodplusConfigStatus,
  CodplusCreateOrderInput,
  CodplusCreateOrderResult,
  CodplusStatusSyncResult,
} from "./types";

export function getCodplusConfigStatus(): CodplusConfigStatus {
  const baseUrl = process.env.CODPLUS_API_BASE_URL?.trim() || "";
  const apiKey = process.env.CODPLUS_API_KEY?.trim() || "";
  const apiSecret = process.env.CODPLUS_API_SECRET?.trim() || "";
  const productId = process.env.CODPLUS_PRODUCT_ID?.trim() || "";
  const webhookSecret = process.env.CODPLUS_WEBHOOK_SECRET?.trim() || "";
  const marketplaceRef =
    process.env.CODPLUS_MARKETPLACE_REF?.trim() ||
    "7d9f601e-795f-48aa-a82b-82b9860f602f";

  const missingItems: string[] = [];
  if (!baseUrl) missingItems.push("CODPLUS_API_BASE_URL (Official API Base URL)");
  if (!apiKey) missingItems.push("CODPLUS_API_KEY (Official API Key / Token)");
  if (!productId) {
    missingItems.push(
      "CODPLUS_PRODUCT_ID (Verified API Product ID — Marketplace ref 7d9f601e-795f-48aa-a82b-82b9860f602f must be verified against official API docs)"
    );
  }

  return {
    isConfigured: missingItems.length === 0,
    hasBaseUrl: Boolean(baseUrl),
    hasApiKey: Boolean(apiKey),
    hasApiSecret: Boolean(apiSecret),
    hasProductId: Boolean(productId),
    hasWebhookSecret: Boolean(webhookSecret),
    marketplaceRef,
    missingItems,
  };
}

async function logCodplusCall(params: {
  endpoint: string;
  method: string;
  requestBody?: unknown;
  responseCode?: number;
  responseBody?: unknown;
  success: boolean;
  errorMessage?: string;
  durationMs: number;
}) {
  try {
    await prisma.codplusApiLog.create({
      data: {
        endpoint: params.endpoint,
        method: params.method,
        requestBody: params.requestBody ? JSON.stringify(params.requestBody) : null,
        responseCode: params.responseCode ?? null,
        responseBody: params.responseBody ? JSON.stringify(params.responseBody) : null,
        success: params.success,
        errorMessage: params.errorMessage ?? null,
        durationMs: params.durationMs,
      },
    });
  } catch (err) {
    console.error("Failed to write CodplusApiLog:", err);
  }
}

export async function submitOrderToCodplus(
  input: CodplusCreateOrderInput
): Promise<CodplusCreateOrderResult> {
  const config = getCodplusConfigStatus();
  const startedAt = Date.now();

  if (!config.isConfigured) {
    const errorMessage =
      "CODPLUS official API is not configured. Missing: " + config.missingItems.join("; ");
    await logCodplusCall({
      endpoint: "UNCONFIGURED",
      method: "POST",
      requestBody: { orderRef: input.orderRef, quantity: input.quantity },
      success: false,
      errorMessage,
      durationMs: Date.now() - startedAt,
    });
    return {
      accepted: false,
      errorCode: "MISSING_CONFIGURATION",
      errorMessage,
    };
  }

  const baseUrl = process.env.CODPLUS_API_BASE_URL!.replace(/\/+$/, "");
  const apiKey = process.env.CODPLUS_API_KEY!;
  const endpoint = `${baseUrl}/orders`;

  const payload = {
    external_id: input.orderRef,
    idempotency_key: input.idempotencyKey,
    product_id: input.productId,
    customer_name: input.customerName,
    phone: input.phone,
    city: input.city,
    address: input.address,
    quantity: input.quantity,
    unit_price: input.unitPrice,
    total_amount: input.totalAmount,
    notes: input.notes || "",
    payment_method: "COD",
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-Idempotency-Key": input.idempotencyKey,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const data = await res.json().catch(() => ({}));
    const durationMs = Date.now() - startedAt;

    if (!res.ok) {
      await logCodplusCall({
        endpoint,
        method: "POST",
        requestBody: payload,
        responseCode: res.status,
        responseBody: data,
        success: false,
        errorMessage: `HTTP ${res.status}`,
        durationMs,
      });
      return {
        accepted: false,
        errorCode: "API_ERROR",
        errorMessage: data?.message || `CODPLUS API returned HTTP ${res.status}`,
        rawResponse: data,
      };
    }

    const codplusOrderId = String(data?.id || data?.order_id || data?.data?.id || "");
    const codplusStatus = String(data?.status || data?.data?.status || "NEW");

    await logCodplusCall({
      endpoint,
      method: "POST",
      requestBody: payload,
      responseCode: res.status,
      responseBody: data,
      success: Boolean(codplusOrderId),
      durationMs,
    });

    if (!codplusOrderId) {
      return {
        accepted: false,
        errorCode: "API_ERROR",
        errorMessage: "CODPLUS API did not return an order ID.",
        rawResponse: data,
      };
    }

    return {
      accepted: true,
      codplusOrderId,
      codplusStatus,
      rawResponse: data,
    };
  } catch (err: unknown) {
    clearTimeout(timeout);
    const isAbort = err instanceof Error && err.name === "AbortError";
    const errorMessage = err instanceof Error ? err.message : "Unknown network error";
    await logCodplusCall({
      endpoint,
      method: "POST",
      requestBody: payload,
      success: false,
      errorMessage,
      durationMs: Date.now() - startedAt,
    });
    return {
      accepted: false,
      errorCode: isAbort ? "TIMEOUT" : "NETWORK_ERROR",
      errorMessage,
    };
  }
}

export async function fetchCodplusOrderStatus(
  codplusOrderId: string
): Promise<CodplusStatusSyncResult> {
  const config = getCodplusConfigStatus();
  if (!config.isConfigured) {
    return {
      success: false,
      errorMessage: "CODPLUS API is not configured.",
    };
  }

  const baseUrl = process.env.CODPLUS_API_BASE_URL!.replace(/\/+$/, "");
  const apiKey = process.env.CODPLUS_API_KEY!;
  const endpoint = `${baseUrl}/orders/${encodeURIComponent(codplusOrderId)}`;
  const startedAt = Date.now();

  try {
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const data = await res.json().catch(() => ({}));
    await logCodplusCall({
      endpoint,
      method: "GET",
      responseCode: res.status,
      responseBody: data,
      success: res.ok,
      durationMs: Date.now() - startedAt,
    });
    if (!res.ok) {
      return { success: false, errorMessage: `HTTP ${res.status}` };
    }
    return {
      success: true,
      codplusStatus: String(data?.status || data?.data?.status || "UNKNOWN"),
      rawResponse: data,
    };
  } catch (err: unknown) {
    return {
      success: false,
      errorMessage: err instanceof Error ? err.message : "Network error",
    };
  }
}
