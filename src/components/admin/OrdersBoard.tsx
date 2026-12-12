"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { INTERNAL_STATUS_OPTIONS } from "@/lib/orderStatuses";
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
  Trash2,
  RefreshCw,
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

export function OrdersBoard({
  initialOrders,
  pageSize = 50,
}: {
  initialOrders: AdminOrderItem[];
  pageSize?: number;
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrderItem[]>(initialOrders);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLatestOrders = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/orders?pageSize=${pageSize}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && Array.isArray(data.orders)) {
        setOrders((prev) => {
          if (data.orders.length > prev.length) {
            router.refresh();
          }
          return data.orders;
        });
      }
    } catch {
      // Ignore transient network errors during background polling
    }
  }, [pageSize, router]);

  useEffect(() => {
    const interval = setInterval(fetchLatestOrders, 3000);
    return () => clearInterval(interval);
  }, [fetchLatestOrders]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchLatestOrders();
    router.refresh();
    setRefreshing(false);
  };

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

  const handleDeleteOrder = async (orderId: string, orderRef: string) => {
    const confirmed = window.confirm(`هل أنت متأكد من حذف الطلب ${orderRef} نهائياً؟`);
    if (!confirmed) return;

    setDeletingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>متصل مباشرة — تظهر الطلبات الجديدة تلقائياً كل 3 ثوانٍ</span>
          </span>
          <button
            type="button"
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#F5D0D0] px-3 py-1.5 text-xs font-bold text-[#7F1D1D] hover:bg-[#FEF2F2] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>تحديث الآن</span>
          </button>
        </div>
        <div className="nuvora-card p-12 text-center border-2 border-dashed border-[#F5D0D0]">
          <p className="text-base font-bold text-[#2A1215]/70">
            لا توجد طلبات مطابقة للبحث حالياً.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>تحديث مباشر مفعّل — تظهر الطلبات الجديدة تلقائياً خلال 3 ثوانٍ</span>
        </span>
        <button
          type="button"
          onClick={handleManualRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#F5D0D0] px-3.5 py-1.5 text-xs font-bold text-[#7F1D1D] hover:bg-[#FEF2F2] cursor-pointer transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>تحديث الآن</span>
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4">
      {orders.map((o) => {
        const customerMsg = `مرحباً ${o.customerName}،\nلقد تلقينا طلبك رقم (${o.orderRef}) من متجر NOUVORA:\n• المنتج: مجفف الأحذية الكهربائي\n• الكمية: ${o.quantity}\n• المجموع: ${o.totalAmount} درهم (الدفع عند الاستلام)\n• المدينة: ${o.city}\n• العنوان: ${o.address}\n\nالمرجو تأكيد الطلب لنقوم بشحنه إليك قريباً.`;
        const waCustomerLink = buildWhatsappUrl(o.phone, customerMsg);

        return (
          <div
            key={o.id}
            className="rounded-3xl bg-white border-2 border-[#F5D0D0] shadow-lg shadow-red-900/5 overflow-hidden"
          >
            {/* Top Slim Luxury Strip */}
            <div className="bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] px-5 py-3 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-xl bg-white/15 px-3 py-1 text-xs font-black tracking-wide">
                  {o.orderRef}
                </span>
                <span className="text-xs text-red-100 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(o.createdAt).toLocaleString("ar-MA")}
                </span>
                <span className="text-xs text-red-100/90 hidden sm:inline">
                  • حالة CODPLUS: <strong>{o.codplusStatus || "بانتظار الربط"}</strong>
                </span>
              </div>
              <div className="text-base sm:text-lg font-black">
                {o.totalAmount} MAD ({o.quantity} وحدة)
              </div>
            </div>

            {/* Horizontal Rectangular Body */}
            <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Column 1: Customer & Phone */}
              <div className="lg:col-span-3 rounded-2xl bg-[#FCF8F8] border border-[#F5D0D0] p-3.5 space-y-1.5">
                <span className="text-[11px] font-bold text-[#2A1215]/55 block">
                  العميل والهاتف
                </span>
                <div className="text-base font-black text-[#2A1215] truncate">
                  {o.customerName}
                </div>
                <a
                  href={`tel:${o.phone}`}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#991B1B] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {o.phone}
                </a>
              </div>

              {/* Column 2: City, Full Address & Notes */}
              <div className="lg:col-span-5 rounded-2xl bg-[#FEF2F2]/60 border border-[#F5D0D0] p-3.5 space-y-2">
                <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-[#7F1D1D]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-[#B91C1C]" />
                    {o.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-4 w-4 text-[#B91C1C]" />
                    الكمية: {o.quantity}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#2A1215] leading-relaxed">
                  <strong className="text-[#7F1D1D]">العنوان الكامل:</strong> {o.address}
                </div>
                <div className="text-xs text-[#2A1215]/80 flex items-start gap-1.5 pt-1 border-t border-[#F5D0D0]/60">
                  <FileText className="h-3.5 w-3.5 text-[#B91C1C] shrink-0 mt-0.5" />
                  <span>
                    <strong>الملاحظات:</strong> {o.notes || "لا توجد ملاحظات إضافية"}
                  </span>
                </div>
              </div>

              {/* Column 3: Status Selector & Actions */}
              <div className="lg:col-span-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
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
                  className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-3 py-2 text-xs sm:text-sm font-bold text-[#2A1215] focus:border-[#B91C1C] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {INTERNAL_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 pt-0.5">
                  <a
                    href={waCustomerLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-xs py-2.5 px-3 shadow-xs transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>واتساب العميل</span>
                  </a>

                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#FCF8F8] border border-[#F5D0D0] hover:bg-[#FEF2F2] text-[#7F1D1D] font-bold text-xs py-2.5 px-3 transition"
                    title="التفاصيل"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    disabled={deletingId === o.id}
                    onClick={() => handleDeleteOrder(o.id, o.orderRef)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white text-red-700 font-bold text-xs py-2.5 px-3 transition cursor-pointer disabled:opacity-50"
                    title="حذف الطلب"
                  >
                    {deletingId === o.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
