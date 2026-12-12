"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOrderSchema } from "@/lib/validation";
import type { z } from "zod";
import { CheckCircle2, AlertCircle, Loader2, ShieldCheck, Truck, Plus, Minus } from "lucide-react";

type OrderFormValues = z.infer<typeof createOrderSchema>;

const MOROCCAN_CITIES = [
  "الدار البيضاء",
  "الرباط",
  "مراكش",
  "طنجة",
  "فاس",
  "أكادير",
  "مكناس",
  "وجدة",
  "القنيطرة",
  "تطوان",
  "سلا",
  "تمارة",
  "المحمدية",
  "الجديدة",
  "بني ملال",
  "الناظور",
  "خريبكة",
  "آسفي",
];

export function OrderForm({
  unitPrice = 299,
  isModal = false,
}: {
  unitPrice?: number;
  isModal?: boolean;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    orderRef: string;
    codplusOrderId: string;
    totalAmount: number;
  } | null>(null);

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `nuv-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      quantity: 1,
      consentGiven: false as unknown as true,
      notes: "",
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || undefined;
    const utmMedium = params.get("utm_medium") || undefined;
    const utmCampaign = params.get("utm_campaign") || undefined;
    const utmContent = params.get("utm_content") || undefined;

    if (utmSource) setValue("utmSource", utmSource);
    if (utmMedium) setValue("utmMedium", utmMedium);
    if (utmCampaign) setValue("utmCampaign", utmCampaign);
    if (utmContent) setValue("utmContent", utmContent);

    fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ utmSource, utmMedium, utmCampaign, utmContent }),
    }).catch(() => {});
  }, [setValue]);

  const rawQty = Number(watch("quantity") || 1);
  const safeQuantity = Number.isNaN(rawQty) ? 1 : Math.max(1, Math.min(100, rawQty));
  const total = safeQuantity * unitPrice;

  const onSubmit = async (values: OrderFormValues) => {
    if (submitting) return;
    setSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, idempotencyKey }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setServerError(
          data.error || "تعذر إتمام الطلب حالياً. المرجو المحاولة مرة أخرى."
        );
        return;
      }

      setSuccessData({
        orderRef: data.orderRef,
        codplusOrderId: data.codplusOrderId,
        totalAmount: data.totalAmount,
      });
    } catch {
      setServerError("حدث خطأ في الاتصال بالخادم. المرجو التحقق من الإنترنت والمحاولة.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="nuvora-card p-8 text-center border-2 border-[#B91C1C]/30 nouvora-soft-glow">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF2F2] text-[#991B1B]">
          <CheckCircle2 className="h-9 w-9 text-[#B91C1C]" />
        </div>
        <h3 className="text-2xl font-bold text-[#2A1215] mb-2">
          تم استلام وتأكيد طلبك بنجاح!
        </h3>
        <p className="text-[#2A1215]/75 mb-6">
          شكراً لثقتك في NOUVORA. سيتواصل معك فريق التأكيد قريباً قبل إرسال الطلب.
        </p>
        <div className="rounded-2xl bg-[#FEF2F2] p-4 text-sm space-y-2 max-w-md mx-auto border border-[#F5D0D0]">
          <div className="flex justify-between">
            <span className="text-[#2A1215]/70">رقم الطلب المرجعي:</span>
            <span className="font-bold text-[#2A1215]">{successData.orderRef}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#2A1215]/70">مرجع التوصيل (CODPLUS):</span>
            <span className="font-bold text-[#991B1B]">{successData.codplusOrderId}</span>
          </div>
          <div className="flex justify-between border-t border-[#F5D0D0] pt-2">
            <span className="text-[#2A1215]/70">المبلغ عند الاستلام:</span>
            <span className="font-extrabold text-[#2A1215]">
              {successData.totalAmount} درهم
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={
        isModal
          ? "space-y-4"
          : "nuvora-card nouvora-soft-glow p-6 sm:p-8 space-y-5 border border-[#F5D0D0]"
      }
      noValidate
    >
      {!isModal && (
        <div className="flex items-center justify-between border-b border-[#FEF2F2] pb-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#2A1215]">
              اطلب الآن — الدفع عند الاستلام
            </h3>
            <p className="text-sm text-[#2A1215]/70 mt-1">
              عمّر المعلومات ديالك وغادي نتصلو بيك لتأكيد الطلب
            </p>
          </div>
          <div className="nuvora-silver-badge rounded-xl px-3 py-1.5 text-xs font-bold text-[#991B1B] hidden sm:flex items-center gap-1.5">
            <Truck className="h-4 w-4" />
            <span>توصيل لجميع المدن</span>
          </div>
        </div>
      )}

      {serverError && (
        <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
            الاسم الكامل *
          </label>
          <input
            type="text"
            placeholder="مثال: محمد العلمي"
            {...register("customerName")}
            className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
          />
          {errors.customerName && (
            <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
            رقم الهاتف المغربي *
          </label>
          <div
            dir="ltr"
            className="flex items-stretch rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] overflow-hidden focus-within:border-[#B91C1C] focus-within:bg-white transition"
          >
            <span className="flex items-center px-3.5 bg-[#FEF2F2] border-r border-[#F5D0D0] text-sm font-extrabold text-[#7F1D1D] select-none">
              +212
            </span>
            <input
              type="tel"
              dir="ltr"
              placeholder="612345678"
              {...register("phone")}
              className="w-full bg-transparent px-3.5 py-3 text-sm text-left text-[#2A1215] focus:outline-none"
            />
          </div>
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
            المدينة *
          </label>
          <input
            type="text"
            list="moroccan-cities"
            placeholder="اكتب اسم مدينتك (مثال: الدار البيضاء)"
            {...register("city")}
            className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
          />
          <datalist id="moroccan-cities">
            {MOROCCAN_CITIES.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
          {errors.city && (
            <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
            كم منتج تريد؟ (الكمية) *
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setValue("quantity", Math.max(1, safeQuantity - 1), { shouldValidate: true })}
              className="h-[46px] w-11 shrink-0 rounded-xl border border-[#F5D0D0] bg-[#FEF2F2] hover:bg-red-100 text-[#7F1D1D] flex items-center justify-center transition cursor-pointer"
              aria-label="نقصان الكمية"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={1}
              max={100}
              {...register("quantity", { valueAsNumber: true })}
              className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-3 py-3 text-center text-sm font-extrabold text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
            />
            <button
              type="button"
              onClick={() => setValue("quantity", Math.min(100, safeQuantity + 1), { shouldValidate: true })}
              className="h-[46px] w-11 shrink-0 rounded-xl border border-[#F5D0D0] bg-[#FEF2F2] hover:bg-red-100 text-[#7F1D1D] flex items-center justify-center transition cursor-pointer"
              aria-label="زيادة الكمية"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {errors.quantity && (
            <p className="mt-1 text-xs text-red-600">{errors.quantity.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
          عنوان التوصيل الكامل *
        </label>
        <input
          type="text"
          placeholder="الحي، الشارع، رقم الدار أو الشقة..."
          {...register("address")}
          className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
        />
        {errors.address && (
          <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-bold text-[#2A1215] mb-1.5">
          ملاحظات إضافية (اختياري)
        </label>
        <input
          type="text"
          placeholder="مثال: الاتصال قبل التوصيل بنصف ساعة"
          {...register("notes")}
          className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
        />
      </div>

      <div className="rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] p-4 flex items-center justify-between">
        <div>
          <span className="text-sm text-[#2A1215]/75 block">المجموع الإجمالي:</span>
          <span className="text-xs text-[#991B1B] font-semibold">
            الدفع نقداً عند الاستلام ({safeQuantity} × {unitPrice} درهم)
          </span>
        </div>
        <div className="text-2xl font-extrabold text-[#7F1D1D]">
          {total} <span className="text-base font-bold">درهم</span>
        </div>
      </div>

      <div>
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            {...register("consentGiven")}
            className="mt-1 h-4 w-4 rounded border-[#B91C1C] text-[#991B1B] focus:ring-[#B91C1C]"
          />
          <span className="text-xs text-[#2A1215]/80 leading-relaxed">
            أوافق على معالجة بياناتي الشخصية وإرسالها إلى شريك التوصيل{" "}
            <strong className="text-[#7F1D1D]">CODPLUS</strong> لتأكيد وتوصيل طلبي.
          </span>
        </label>
        {errors.consentGiven && (
          <p className="mt-1 text-xs text-red-600">{errors.consentGiven.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold py-4 px-6 text-lg shadow-lg shadow-red-900/20 transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>جاري تأكيد الطلب...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="h-5 w-5 text-[#FECACA]" />
            <span>تأكيد الطلب الآن — {total} درهم</span>
          </>
        )}
      </button>
    </form>
  );
}
