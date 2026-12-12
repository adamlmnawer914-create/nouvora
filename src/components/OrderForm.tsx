"use client";

import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOrderSchema } from "@/lib/validation";
import { TRANSLATIONS, type Lang } from "@/lib/i18n";
import { CitySelect } from "./CitySelect";
import type { z } from "zod";
import { CheckCircle2, AlertCircle, Loader2, ShieldCheck, Truck, Plus, Minus, MessageCircle } from "lucide-react";

type OrderFormValues = z.infer<typeof createOrderSchema>;

export function OrderForm({
  unitPrice = 299,
  isModal = false,
  lang = "ar",
}: {
  unitPrice?: number;
  isModal?: boolean;
  lang?: Lang;
}) {
  const t = TRANSLATIONS[lang].form;
  const dir = TRANSLATIONS[lang].dir;

  const [submitting, setSubmitting] = useState(false);
  const leadFiredRef = useRef(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    orderRef: string;
    codplusOrderId?: string;
    codplusConfirmed?: boolean;
    totalAmount: number;
    customerName: string;
    phone: string;
    city: string;
    address: string;
    quantity: number;
    notes?: string;
  } | null>(null);

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `nuv-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      city: "",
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
        body: JSON.stringify({
          ...values,
          idempotencyKey,
          eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setServerError(
          data.error ||
            (lang === "fr"
              ? "Impossible de finaliser la commande pour le moment."
              : "تعذر إتمام الطلب حالياً. المرجو المحاولة مرة أخرى.")
        );
        return;
      }

      const nextSuccess = {
        orderRef: data.orderRef,
        codplusOrderId: data.codplusOrderId,
        codplusConfirmed: Boolean(data.codplusOrderId),
        totalAmount: data.totalAmount,
        customerName: values.customerName,
        phone: values.phone,
        city: values.city,
        address: values.address,
        quantity: values.quantity,
        notes: values.notes,
      };
      // Fire Meta Pixel Lead ONLY after the website order is officially accepted by CODPLUS,
      // using the exact same event_id returned by the server for CAPI deduplication.
      if (
        !leadFiredRef.current &&
        data.codplusConfirmed === true &&
        data.leadEventId &&
        typeof window !== "undefined" &&
        window.fbq
      ) {
        leadFiredRef.current = true;
        window.fbq(
          "track",
          "Lead",
          {
            content_name: "NOUVORA Multi Functional Electric Shoe Dryer",
            content_ids: ["7d9f601e-795f-48aa-a82b-82b9860f602f"],
            content_type: "product",
            value: data.totalAmount,
            currency: "MAD",
            num_items: values.quantity,
          },
          { eventID: data.leadEventId }
        );
      }

      setSuccessData(nextSuccess);

      // Open WhatsApp automatically so buyer sends their order message to store WhatsApp (+212 642-394756)
      const waText =
        lang === "fr"
          ? `Bonjour NOUVORA, voici ma commande (${nextSuccess.orderRef}) :\n• Nom : ${nextSuccess.customerName}\n• Téléphone : +212 ${nextSuccess.phone}\n• Ville : ${nextSuccess.city}\n• Adresse : ${nextSuccess.address}\n• Quantité : ${nextSuccess.quantity}\n• Total : ${nextSuccess.totalAmount} MAD${nextSuccess.notes ? `\n• Notes : ${nextSuccess.notes}` : ""}`
          : `مرحباً NOUVORA، هذا طلبي الجديد (${nextSuccess.orderRef}) :\n• الاسم : ${nextSuccess.customerName}\n• الهاتف : ${nextSuccess.phone}\n• المدينة : ${nextSuccess.city}\n• العنوان الكامل : ${nextSuccess.address}\n• الكمية : ${nextSuccess.quantity}\n• المجموع : ${nextSuccess.totalAmount} درهم${nextSuccess.notes ? `\n• ملاحظات : ${nextSuccess.notes}` : ""}`;
      const autoWaUrl = `https://wa.me/212642394756?text=${encodeURIComponent(waText)}`;
      const popup = window.open(autoWaUrl, "_blank", "noopener,noreferrer");
      if (!popup) {
        window.location.href = autoWaUrl;
      }
    } catch {
      setServerError(
        lang === "fr"
          ? "Erreur de connexion au serveur."
          : "حدث خطأ في الاتصال بالخادم. المرجو التحقق من الإنترنت والمحاولة."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    const waText =
      lang === "fr"
        ? `Bonjour NOUVORA, voici ma commande (${successData.orderRef}) :\n• Nom : ${successData.customerName}\n• Téléphone : +212 ${successData.phone}\n• Ville : ${successData.city}\n• Adresse : ${successData.address}\n• Quantité : ${successData.quantity}\n• Total : ${successData.totalAmount} MAD${successData.notes ? `\n• Notes : ${successData.notes}` : ""}`
        : `مرحباً NOUVORA، هذا طلبي الجديد (${successData.orderRef}) :\n• الاسم : ${successData.customerName}\n• الهاتف : ${successData.phone}\n• المدينة : ${successData.city}\n• العنوان الكامل : ${successData.address}\n• الكمية : ${successData.quantity}\n• المجموع : ${successData.totalAmount} درهم${successData.notes ? `\n• ملاحظات : ${successData.notes}` : ""}`;
    const waUrl = `https://wa.me/212642394756?text=${encodeURIComponent(waText)}`;

    return (
      <div dir={dir} className="nuvora-card p-6 sm:p-8 text-center border-2 border-[#B91C1C]/30 nouvora-soft-glow space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF2F2] text-[#991B1B]">
          <CheckCircle2 className="h-9 w-9 text-[#B91C1C]" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-[#2A1215] mb-2">{t.successTitle}</h3>
          <p className="text-sm text-[#2A1215]/75">{t.successDesc}</p>
        </div>
        <div className="rounded-2xl bg-[#FEF2F2] p-4 text-sm space-y-2 max-w-md mx-auto border border-[#F5D0D0]">
          <div className="flex justify-between">
            <span className="text-[#2A1215]/70">{t.orderRef}</span>
            <span className="font-bold text-[#2A1215]">{successData.orderRef}</span>
          </div>
          {successData.codplusOrderId && (
            <div className="flex justify-between">
              <span className="text-[#2A1215]/70">{t.codplusRef}</span>
              <span className="font-bold text-[#991B1B]">{successData.codplusOrderId}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#F5D0D0] pt-2">
            <span className="text-[#2A1215]/70">{t.codAmount}</span>
            <span className="font-extrabold text-[#2A1215]">
              {successData.totalAmount} {t.unitWord}
            </span>
          </div>
        </div>
        <div className="space-y-2 pt-1">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full max-w-md mx-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold py-3.5 px-6 shadow-md transition"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{t.waStoreBtn}</span>
          </a>
          <p className="text-[11px] text-[#2A1215]/60">{t.waStoreNote}</p>
        </div>
      </div>
    );
  }

  return (
    <form
      dir={dir}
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
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#2A1215]">{t.heading}</h3>
            <p className="text-sm text-[#2A1215]/70 mt-1">{t.subheading}</p>
          </div>
          <div className="nuvora-silver-badge rounded-xl px-3 py-1.5 text-xs font-bold text-[#991B1B] hidden sm:flex items-center gap-1.5">
            <Truck className="h-4 w-4" />
            <span>{t.deliveryBadge}</span>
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
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">{t.fullName}</label>
          <input
            type="text"
            placeholder={t.fullNamePh}
            {...register("customerName")}
            className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
          />
          {errors.customerName && <p className="mt-1 text-xs text-red-600">{t.errName}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">{t.phone}</label>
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
          {errors.phone && <p className="mt-1 text-xs text-red-600">{t.errPhone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">{t.city}</label>
          <Controller
            name="city"
            control={control}
            render={({ field }) => (
              <CitySelect
                value={field.value}
                onChange={field.onChange}
                placeholder={t.citySelectPh}
                searchPlaceholder={t.citySearchPh}
                noResultsText={t.noCityFound}
              />
            )}
          />
          {errors.city && <p className="mt-1 text-xs text-red-600">{t.errCity}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold text-[#2A1215] mb-1.5">{t.qty}</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setValue("quantity", Math.max(1, safeQuantity - 1), { shouldValidate: true })}
              className="h-[46px] w-11 shrink-0 rounded-xl border border-[#F5D0D0] bg-[#FEF2F2] hover:bg-red-100 text-[#7F1D1D] flex items-center justify-center transition cursor-pointer"
              aria-label="-"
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
              aria-label="+"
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
        <label className="block text-sm font-bold text-[#2A1215] mb-1.5">{t.address}</label>
        <input
          type="text"
          placeholder={t.addressPh}
          {...register("address")}
          className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
        />
        {errors.address && <p className="mt-1 text-xs text-red-600">{t.errAddress}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-[#2A1215] mb-1.5">{t.notes}</label>
        <input
          type="text"
          placeholder={t.notesPh}
          {...register("notes")}
          className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none transition"
        />
      </div>

      <div className="rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] p-4 flex items-center justify-between">
        <div>
          <span className="text-sm text-[#2A1215]/75 block">{t.totalLabel}</span>
          <span className="text-xs text-[#991B1B] font-semibold">
            {t.totalSub} ({safeQuantity} × {unitPrice} {t.unitWord})
          </span>
        </div>
        <div className="text-2xl font-extrabold text-[#7F1D1D]">
          {total} <span className="text-base font-bold">{t.unitWord}</span>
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
            {t.consentPrefix} <strong className="text-[#7F1D1D]">CODPLUS</strong> {t.consentSuffix}
          </span>
        </label>
        {errors.consentGiven && <p className="mt-1 text-xs text-red-600">{t.errConsent}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold py-4 px-6 text-lg shadow-lg shadow-red-900/20 transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>{t.submitting}</span>
          </>
        ) : (
          <>
            <ShieldCheck className="h-5 w-5 text-[#FECACA]" />
            <span>
              {t.submit} — {total} {t.unitWord}
            </span>
          </>
        )}
      </button>
    </form>
  );
}
