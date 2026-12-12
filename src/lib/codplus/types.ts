export interface CodplusConfigStatus {
  isConfigured: boolean;
  hasBaseUrl: boolean;
  hasApiKey: boolean;
  hasApiSecret: boolean;
  hasProductId: boolean;
  hasWebhookSecret: boolean;
  marketplaceRef: string;
  missingItems: string[];
}

export interface CodplusCreateOrderInput {
  orderRef: string;
  idempotencyKey: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  notes?: string;
  productId: string;
}

export interface CodplusCreateOrderResult {
  accepted: boolean;
  codplusOrderId?: string;
  codplusStatus?: string;
  rawResponse?: unknown;
  errorCode?: "MISSING_CONFIGURATION" | "NETWORK_ERROR" | "API_ERROR" | "TIMEOUT";
  errorMessage?: string;
}

export interface CodplusStatusSyncResult {
  success: boolean;
  codplusStatus?: string;
  rawResponse?: unknown;
  errorMessage?: string;
}
