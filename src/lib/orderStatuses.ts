export const INTERNAL_STATUS_OPTIONS = [
  { value: "PENDING_CODPLUS", label: "جديد (بانتظار التأكيد)" },
  { value: "CODPLUS_SYNC_FAILED", label: "جديد (محفوظ داخلياً)" },
  { value: "CONTACTED", label: "تم التواصل مع العميل" },
  { value: "NO_ANSWER", label: "لا يرد" },
  { value: "CONFIRMED_INTERNAL", label: "مؤكد من العميل" },
  { value: "SHIPPED_INTERNAL", label: "قيد التوصيل" },
  { value: "DELIVERED_INTERNAL", label: "تم التسليم بنجاح" },
  { value: "CANCELLED_INTERNAL", label: "ملغي" },
  { value: "RETURNED_INTERNAL", label: "مرتجع" },
] as const;
