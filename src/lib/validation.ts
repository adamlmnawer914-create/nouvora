import { z } from "zod";

export const MOROCCAN_PHONE_REGEX = /^(\+212|0)(5|6|7)\d{8}$/;

function toAsciiDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizeMoroccanPhone(phone: string): string {
  const cleaned = toAsciiDigits(phone).replace(/[\s\-().+]/g, "");
  if (cleaned.startsWith("00212")) {
    const rest = cleaned.slice(5);
    return "+212" + (rest.startsWith("0") ? rest.slice(1) : rest);
  }
  if (cleaned.startsWith("212") && cleaned.length >= 12) {
    const rest = cleaned.slice(3);
    return "+212" + (rest.startsWith("0") ? rest.slice(1) : rest);
  }
  if (/^[567]\d{8}$/.test(cleaned)) {
    return "+212" + cleaned;
  }
  if (/^0[567]\d{8}$/.test(cleaned)) {
    return "+212" + cleaned.slice(1);
  }
  return cleaned;
}

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, "المرجو إدخال الاسم الكامل (3 أحرف على الأقل)")
    .max(100, "الاسم طويل جداً"),
  phone: z
    .string()
    .trim()
    .refine((val) => MOROCCAN_PHONE_REGEX.test(normalizeMoroccanPhone(val)), {
      message: "رقم الهاتف المغربي غير صحيح (مثال: 612345678 أو 0612345678)",
    }),
  city: z.string().trim().min(2, "المرجو إدخال المدينة").max(60),
  address: z
    .string()
    .trim()
    .min(5, "المرجو إدخال العنوان الكامل للتوصيل")
    .max(250),
  quantity: z.number().int().min(1, "الكمية يجب أن تكون 1 على الأقل").max(100, "الحد الأقصى للطلب هو 100 وحدة"),
  notes: z.string().trim().max(300).optional(),
  consentGiven: z.boolean().refine((val) => val === true, {
    message: "يجب الموافقة على معالجة البيانات وإرسالها إلى شريك التوصيل CODPLUS",
  }),
  idempotencyKey: z.string().min(8).max(128).optional(),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
  utmContent: z.string().max(100).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(6, "كلمة المرور مطلوبة"),
});

export const productConfigSchema = z.object({
  sellingPrice: z.coerce.number().positive(),
  productCost: z.coerce.number().nonnegative(),
  confirmationFee: z.coerce.number().nonnegative(),
  packagingFee: z.coerce.number().nonnegative(),
  deliveryFee: z.coerce.number().nonnegative(),
  codplusMarketplaceId: z.string().trim().min(1),
  codplusApiProductId: z.string().trim().optional().nullable(),
});
