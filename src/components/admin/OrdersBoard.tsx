"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Phone,
  MapPin,
  Package,
  MessageCircle,
  Clock,
  FileText,
  CheckCircle2,
  Loader2,
  Eye,
} from "lucide-react";

export interface AdminOrderItem {
  id: string;
  orderRef: string;
  codplusOrderId: string | null;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  notes: string | null;
  internalStatus: string;
  codplusStatus: string | null;
  createdAt: string;
}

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
];

function getStatusBadgeClass(status: string) {
  switch (status) {
    case "DELIVERED_INTERNAL":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "CONFIRMED_INTERNAL":
    case "SHIPPED_INTERNAL":
      return "bg-blue-50 text-blue-800 border-blue-200";
    case "CANCELLED_INTERNAL":
    case "RETURNED_INTERNAL":
      return "bg-red-100 text-red-800 border-red-300";
    default:
      return "bg-[#FEF2F2] text-[#7F1D1D] border-[#F5D0D0]";
  }
}

function buildWhatsappUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? "212" + digits.slice(1) : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function OrdersBoard({ initialOrders }: { initialOrders: AdminOrderItem[] }) {
  const [orders, setOrders] = useState<AdminOrderItem[]>(initialOrders);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setSavingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internalStatus: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, internalStatus: data.order.internalStatus } : o
          )
        );
        setSavedNoticeId(orderId);
        setTimeout(() => setSavedNoticeId(null), 2000);
      }
    } finally {
      setSavingId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="nuvora-card p-12 text-center border-2 border-dashed border-[#F5D0D0]">
        <p className="text-base font-bold text-[#2A1215]/70">
          لا توجد طلبات مطابقة للبحث حالياً.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      {orders.map((o) => {
        const customerMsg = `مرحباً ${o.customerName}،\nلقد تلقينا طلبك رقم (${o.orderRef}) من متجر NOUVORA:\n• المنتج: مجفف الأحذية الكهربائي\n• الكمية: ${o.quantity}\n• المجموع: ${o.totalAmount} درهم (الدفع عند الاستلام)\n• المدينة: ${o.city}\n• العنوان: ${o.address}\n\nالمرجو تأكيد الطلب لنقوم بشحنه إليك قريباً.`;

        const waCustomerLink = buildWhatsappUrl(o.phone, customerMsg);

        return (
          <div
            key={o.id}
            className="rounded-3xl bg-white border-2 border-[#F5D0D0] shadow-lg shadow-red-900/5 overflow-hidden flex flex-col justify-between"
          >
            {/* Card Header */}
            <div className="bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] px-5 py-4 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="rounded-xl bg-white/15 px-3 py-1 text-xs font-black tracking-wide">
                  {o.orderRef}
                </span>
                <span className="text-xs text-red-100 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(o.createdAt).toLocaleString("ar-MA")}
                </span>
              </div>
              <div className="text-lg font-black">{o.totalAmount} MAD</div>
            </div>

            {/* Card Body */}
            <div className="p-5 sm:p-6 space-y-4">
              {/* Customer & Contact Info Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#FCF8F8] border border-[#F5D0D0] p-4">
                <div>
                  <span className="text-[11px] font-bold text-[#2A1215]/55 block">
                    اسم العميل
                  </span>
                  <span className="text-base font-black text-[#2A1215]">
                    {o.customerName}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#2A1215]/55 block">
                    رقم الهاتف
                  </span>
                  <a
                    href={`tel:${o.phone}`}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#991B1B] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {o.phone}
                  </a>
                </div>
              </div>

              {/* Full Address & City Box */}
              <div className="rounded-2xl bg-[#FEF2F2]/60 border border-[#F5D0D0] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#7F1D1D]">
                  <MapPin className="h-4 w-4 text-[#B91C1C] shrink-0" />
                  <span>المدينة: {o.city}</span>
                </div>
                <div className="text-sm font-semibold text-[#2A1215] leading-relaxed">
                  <span className="text-[#2A1215]/60 text-xs ml-1">العنوان الكامل:</span>
                  {o.address}
                </div>
              </div>

              {/* Quantity & Notes Box */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4 rounded-2xl bg-[#FCF8F8] border border-[#F5D0D0] p-3.5 flex items-center gap-2.5">
                  <Package className="h-5 w-5 text-[#B91C1C] shrink-0" />
                  <div>
                    <span className="text-[11px] text-[#2A1215]/60 block">الكمية</span>
                    <span className="text-base font-black text-[#2A1215]">
                      {o.quantity} وحدة
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-8 rounded-2xl bg-[#FCF8F8] border border-[#F5D0D0] p-3.5 flex items-start gap-2.5">
                  <FileText className="h-5 w-5 text-[#B91C1C] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-[11px] text-[#2A1215]/60 block">
                      الملاحظات الإضافية
                    </span>
                    <span className="text-xs font-semibold text-[#2A1215] break-words">
                      {o.notes || "لا توجد ملاحظات إضافية من العميل"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Control Box */}
              <div className="rounded-2xl bg-white border-2 border-[#F5D0D0] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-[#7F1D1D]">
                    تغيير حالة العميل (الحالة الداخلية):
                  </label>
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadgeClass(
                      o.internalStatus
                    )}`}
                  >
                    {savingId === o.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : savedNoticeId === o.id ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    ) : null}
                    {INTERNAL_STATUS_OPTIONS.find((s) => s.value === o.internalStatus)?.label ||
                      o.internalStatus}
                  </span>
                </div>

                <select
                  value={o.internalStatus}
                  disabled={savingId === o.id}
                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-3.5 py-2.5 text-sm font-bold text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {INTERNAL_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <div className="text-[11px] text-[#2A1215]/60 flex items-center justify-between pt-1">
                  <span>
                    حالة CODPLUS الرسمية:{" "}
                    <strong className="text-[#2A1215]">
                      {o.codplusStatus || "بانتظار التفعيل"}
                    </strong>
                  </span>
                  {o.codplusOrderId && <span>ID: {o.codplusOrderId}</span>}
                </div>
              </div>
            </div>

            {/* Card Footer Actions */}
            <div className="bg-[#FCF8F8] border-t border-[#F5D0D0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <a
                href={waCustomerLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-xs sm:text-sm py-2.5 px-4 shadow-sm transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>إرسال تأكيد عبر واتساب للعميل</span>
              </a>

              <Link
                href={`/admin/orders/${o.id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#F5D0D0] hover:bg-[#FEF2F2] text-[#7F1D1D] font-bold text-xs sm:text-sm py-2.5 px-4 transition"
              >
                <Eye className="h-4 w-4" />
                <span>التفاصيل</span>
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
