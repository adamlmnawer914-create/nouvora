"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { X, Truck } from "lucide-react";
import { OrderForm } from "./OrderForm";
import { TRANSLATIONS, type Lang } from "@/lib/i18n";

const OrderModalContext = createContext<{ openOrderModal: () => void }>({
  openOrderModal: () => {},
});

export function OrderModalProvider({
  unitPrice = 299,
  lang = "ar",
  children,
}: {
  unitPrice?: number;
  lang?: Lang;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <OrderModalContext.Provider value={{ openOrderModal: () => setIsOpen(true) }}>
      {children}

      {isOpen && (
        <div
          dir={t.dir}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-xl rounded-[2rem] bg-white p-6 sm:p-8 shadow-2xl border border-[#F5D0D0] my-auto max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#FEF2F2] pb-4 mb-5">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-[#2A1215]">
                  {t.modal.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#2A1215]/70 mt-1 flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-[#B91C1C]" />
                  <span>{t.modal.subtitle}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="h-10 w-10 rounded-xl bg-[#FEF2F2] hover:bg-red-100 text-[#7F1D1D] flex items-center justify-center transition cursor-pointer"
                aria-label={t.modal.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <OrderForm unitPrice={unitPrice} isModal lang={lang} />
          </div>
        </div>
      )}
    </OrderModalContext.Provider>
  );
}

export function OrderTriggerButton({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { openOrderModal } = useContext(OrderModalContext);
  return (
    <button
      type="button"
      onClick={openOrderModal}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}
