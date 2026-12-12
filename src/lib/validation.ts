import { z } from "zod";
import { ALLOWED_CITY_SET } from "./cities";

export const MOROCCAN_PHONE_REGEX = /^\+212[567]\d{8}$/;

function toAsciiDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizeMoroccanPhone(phone: string): string {
  let digits = toAsciiDigits(phone).replace(/\D/g, "");
  if (digits.startsWith("00212")) {
    digits = digits.slice(5);
  } else if (digits.startsWith("212") && digits.length >= 11) {
    digits = digits.slice(3);
  }
  if (digits.startsWith("0") && digits.length === 10) {
    digits = digits.slice(1);
  }
  if (/^[567]\d{8}$/.test(digits)) {
    return "+212" + digits;
  }
  return digits;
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
  city: z
    .string()
    .trim()
    .refine((val) => ALLOWED_CITY_SET.has(val), {
      message: "المرجو اختيار المدينة من القائمة المتاحة / Veuillez choisir votre ville dans la liste",
    }),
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
