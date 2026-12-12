"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NuvoraLogo } from "@/components/NuvoraLogo";
import { OrderForm } from "@/components/OrderForm";
import { OrderModalProvider, OrderTriggerButton } from "@/components/OrderModal";
import { MetaProductViewContent } from "@/components/MetaPixel";
import { MotionFadeUp } from "@/components/MotionSection";
import { TRANSLATIONS, type Lang } from "@/lib/i18n";
import {
  Wind,
  Clock,
  Sliders,
  Minimize2,
  CheckCircle2,
  ShieldCheck,
  Phone,
  Mail,
  ChevronDown,
  Play,
  Truck,
  ArrowDown,
  Zap,
  Box,
  Globe,
} from "lucide-react";

const FEATURE_ICONS = [Wind, Sliders, Clock, Minimize2];
const STEP_ICONS = [Zap, Sliders, Clock, Box];
const GALLERY_IMAGES = [
  "/products/dryer-open.jpg",
  "/products/dryer-angle.jpg",
  "/products/dryer-folded.jpg",
  "/products/dryer-box.jpg",
];

export function LandingClient({
  unitPrice,
  supportPhone,
  supportEmail,
}: {
  unitPrice: number;
  supportPhone: string;
  supportEmail: string;
}) {
  const [lang, setLang] = useState<Lang>("ar");
  const t = TRANSLATIONS[lang];

  return (
    <OrderModalProvider unitPrice={unitPrice} lang={lang}>
      <MetaProductViewContent unitPrice={unitPrice} />
      <div dir={t.dir} className="min-h-screen flex flex-col bg-[#FCF8F8] text-[#2A1215]">
        {/* SECTION 1: PREMIUM NAVIGATION WITH AR/FR SWITCHER */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 border-b border-[#F5D0D0]/70 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
            <Link href="/" aria-label="NOUVORA Home">
              <NuvoraLogo />
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-[#2A1215]/75">
              <a href="#product" className="hover:text-[#991B1B] transition">
                {t.nav.product}
              </a>
              <a href="#features" className="hover:text-[#991B1B] transition">
                {t.nav.features}
              </a>
              <a href="#how-it-works" className="hover:text-[#991B1B] transition">
                {t.nav.howItWorks}
              </a>
              <a href="#faq" className="hover:text-[#991B1B] transition">
                {t.nav.faq}
              </a>
            </nav>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Language Toggle AR | FR */}
              <div
                className="inline-flex items-center rounded-xl border border-[#F5D0D0] bg-[#FEF2F2] p-1 text-xs font-extrabold"
                role="group"
                aria-label="Language"
              >
                <Globe className="h-3.5 w-3.5 text-[#991B1B] mx-1.5 hidden sm:block" />
                <button
                  type="button"
                  onClick={() => setLang("ar")}
                  className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    lang === "ar"
                      ? "bg-[#7F1D1D] text-white shadow-xs"
                      : "text-[#7F1D1D] hover:bg-white/60"
                  }`}
                >
                  AR
                </button>
                <button
                  type="button"
                  onClick={() => setLang("fr")}
                  className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    lang === "fr"
                      ? "bg-[#7F1D1D] text-white shadow-xs"
                      : "text-[#7F1D1D] hover:bg-white/60"
                  }`}
                >
                  FR
                </button>
              </div>

              <OrderTriggerButton className="rounded-xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold text-xs sm:text-sm px-4 sm:px-5 py-2.5 shadow-md shadow-red-900/15 transition flex items-center gap-2">
                <span>{t.nav.orderNow}</span>
                <span className="rounded-lg bg-white/20 text-white px-2 py-0.5 text-[11px] font-black hidden sm:inline">
                  {unitPrice} DH
                </span>
              </OrderTriggerButton>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* SECTION 2: HERO SECTION */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#FEF2F2] via-[#FCF8F8] to-white pt-10 pb-20 sm:pt-14 sm:pb-24">
            <div className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-red-500/10 blur-3xl" />
            <div className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-rose-400/10 blur-3xl" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <MotionFadeUp className="lg:col-span-6">
                <div
                  className={`h-full rounded-[2rem] bg-white p-8 sm:p-10 nouvora-soft-glow border border-[#F5D0D0]/80 flex flex-col justify-center space-y-6 text-center ${
                    lang === "ar" ? "lg:text-right" : "lg:text-left"
                  }`}
                >
                  <div className="inline-flex items-center gap-2 self-center lg:self-start rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-4 py-1.5 text-xs font-extrabold text-[#991B1B]">
                    <span className="h-2 w-2 rounded-full bg-[#DC2626]/80" />
                    <span>{t.hero.badge}</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-black text-[#2A1215] leading-[1.2]">
                    {t.hero.headline}
                  </h1>

                  <p className="text-base sm:text-lg text-[#2A1215]/75 leading-relaxed">
                    {t.hero.subheadline}
                  </p>

                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 rounded-2xl bg-[#FEF2F2]/80 border border-[#F5D0D0] p-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl font-black text-[#7F1D1D]">{unitPrice}</span>
                      <span className="text-base font-extrabold text-[#B91C1C]">
                        {t.nav.currency}
                      </span>
                    </div>
                    <div className="h-8 w-px bg-[#F5D0D0] hidden sm:block" />
                    <div
                      className={`text-xs sm:text-sm font-bold text-[#2A1215]/80 ${
                        lang === "ar" ? "text-right" : "text-left"
                      }`}
                    >
                      <span className="block text-[#991B1B]">{t.hero.codTitle}</span>
                      <span>{t.hero.codSubtitle}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                    <OrderTriggerButton className="w-full sm:w-auto rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold px-8 py-4 text-base shadow-lg shadow-red-900/20 transition flex items-center justify-center gap-2">
                      <span>{t.nav.orderNow}</span>
                      <ArrowDown className="h-4 w-4 text-[#FECACA]" />
                    </OrderTriggerButton>
                    <a
                      href="#video"
                      className="w-full sm:w-auto rounded-2xl bg-[#FCF8F8] hover:bg-[#FEF2F2] border border-[#F5D0D0] text-[#2A1215] font-bold px-7 py-4 text-base flex items-center justify-center gap-2 transition"
                    >
                      <Play className="h-4 w-4 text-[#B91C1C] fill-[#B91C1C]" />
                      <span>{t.hero.watchVideo}</span>
                    </a>
                  </div>
                </div>
              </MotionFadeUp>

              <MotionFadeUp delay={0.1} className="lg:col-span-6">
                <div className="h-full rounded-[2rem] bg-white p-6 sm:p-8 nouvora-soft-glow border border-[#F5D0D0]/80 flex flex-col justify-between space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-3.5 py-1 text-xs font-bold text-[#991B1B]">
                      <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                      {t.hero.realPhotoBadge}
                    </span>
                    <span className="nuvora-silver-badge rounded-xl px-3 py-1 text-xs font-extrabold text-[#7F1D1D]">
                      NOUVORA Original
                    </span>
                  </div>

                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#1a1112] border border-[#F5D0D0]/60">
                    <Image
                      src="/products/hero-showcase.jpg"
                      alt="NOUVORA Shoe Dryer"
                      fill
                      priority
                      className="object-cover"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center text-xs font-bold text-[#2A1215]">
                    <div className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0]/70 py-3 px-2">
                      {t.hero.pill1}
                    </div>
                    <div className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0]/70 py-3 px-2">
                      {t.hero.pill2}
                    </div>
                    <div className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0]/70 py-3 px-2">
                      {t.hero.pill3}
                    </div>
                  </div>
                </div>
              </MotionFadeUp>
            </div>
          </section>

          {/* SECTION 3: VIDEO */}
          <section id="video" className="py-16 sm:py-20 bg-white border-y border-[#F5D0D0]/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
              <MotionFadeUp
                className={`md:col-span-6 space-y-5 text-center ${
                  lang === "ar" ? "md:text-right" : "md:text-left"
                }`}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-4 py-1.5 text-xs font-extrabold text-[#991B1B]">
                  <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                  <span>{t.video.badge}</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215] leading-snug">
                  {t.video.title}
                </h2>
                <p className="text-[#2A1215]/75 leading-relaxed">{t.video.desc}</p>
                <OrderTriggerButton className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] text-white font-bold px-7 py-3.5 text-sm hover:from-[#691616] hover:to-[#991B1B] transition shadow-md">
                  <span>
                    {t.nav.orderNow} — {unitPrice} {t.nav.currency}
                  </span>
                </OrderTriggerButton>
              </MotionFadeUp>

              <MotionFadeUp delay={0.1} className="md:col-span-6 flex justify-center">
                <div className="w-full max-w-[320px] rounded-[2rem] overflow-hidden shadow-2xl shadow-red-900/15 border-4 border-[#F5D0D0] bg-black">
                  <video
                    src="/videos/nuvora-ad.mp4"
                    poster="/videos/video-poster.jpg"
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full aspect-[9/16] object-cover"
                  />
                </div>
              </MotionFadeUp>
            </div>
          </section>

          {/* SECTION 4 & 5: FEATURES */}
          <section id="features" className="py-16 sm:py-24 bg-[#FCF8F8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <MotionFadeUp className="text-center max-w-2xl mx-auto space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#F5D0D0] text-[#991B1B] font-extrabold text-xs px-4 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                  {t.features.badge}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215]">
                  {t.features.title}
                </h2>
              </MotionFadeUp>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {t.features.items.map((item, idx) => {
                  const Icon = FEATURE_ICONS[idx];
                  return (
                    <MotionFadeUp key={item.title} delay={idx * 0.08}>
                      <div className="nuvora-card h-full p-7 space-y-4 hover:border-[#B91C1C]/40 hover:-translate-y-1 transition duration-300">
                        <div className="h-12 w-12 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center text-[#991B1B]">
                          <Icon className="h-6 w-6 text-[#991B1B]" />
                        </div>
                        <h3 className="text-lg font-extrabold text-[#2A1215]">{item.title}</h3>
                        <p className="text-sm text-[#2A1215]/75 leading-relaxed">{item.desc}</p>
                      </div>
                    </MotionFadeUp>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 6: HOW IT WORKS */}
          <section
            id="how-it-works"
            className="py-16 sm:py-20 bg-gradient-to-b from-white to-[#FEF2F2]/60 border-y border-[#F5D0D0]/50"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
              <MotionFadeUp className="text-center space-y-2">
                <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215]">
                  {t.steps.title}
                </h2>
                <p className="text-sm text-[#2A1215]/70 font-medium">{t.steps.subtitle}</p>
              </MotionFadeUp>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {t.steps.items.map((s, idx) => {
                  const Icon = STEP_ICONS[idx];
                  return (
                    <MotionFadeUp key={s.step} delay={idx * 0.08}>
                      <div className="rounded-3xl bg-white p-6 border border-[#F5D0D0] shadow-sm hover:shadow-md transition space-y-3 text-center h-full">
                        <span className="inline-block rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-extrabold text-[#991B1B]">
                          {s.step}
                        </span>
                        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#FEF2F2] flex items-center justify-center text-[#991B1B]">
                          <Icon className="h-6 w-6 text-[#B91C1C]" />
                        </div>
                        <h3 className="text-base font-extrabold text-[#2A1215]">{s.title}</h3>
                        <p className="text-xs text-[#2A1215]/75 leading-relaxed">{s.desc}</p>
                      </div>
                    </MotionFadeUp>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 7: PRODUCT GALLERY */}
          <section id="product" className="py-16 sm:py-20 bg-[#FCF8F8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <MotionFadeUp className="text-center space-y-2">
                <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215]">
                  {t.gallery.title}
                </h2>
                <p className="text-sm text-[#2A1215]/75 font-medium">{t.gallery.subtitle}</p>
              </MotionFadeUp>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {GALLERY_IMAGES.map((src, idx) => (
                  <MotionFadeUp key={src} delay={idx * 0.08}>
                    <div className="nuvora-card overflow-hidden p-2.5 hover:border-[#B91C1C]/40 transition">
                      <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#FEF2F2]">
                        <Image
                          src={src}
                          alt={t.gallery.labels[idx]}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <p className="text-center text-xs sm:text-sm font-extrabold text-[#2A1215] py-3">
                        {t.gallery.labels[idx]}
                      </p>
                    </div>
                  </MotionFadeUp>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 8 & 10: PRICE PRESENTATION + ORDER FORM */}
          <section
            id="order"
            className="py-16 sm:py-24 bg-gradient-to-b from-[#FEF2F2] via-[#FCF8F8] to-[#FEF2F2]"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <MotionFadeUp className="lg:col-span-5">
                <div className="nuvora-card nouvora-soft-glow overflow-hidden border border-[#F5D0D0] bg-white">
                  <div className="bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] text-white p-6 text-center space-y-1">
                    <span className="inline-block rounded-full bg-white/20 text-white text-xs font-black px-3 py-1 mb-1">
                      {t.pricing.badge}
                    </span>
                    <h2 className="text-2xl font-black">{t.pricing.productName}</h2>
                  </div>

                  <div className="p-8 space-y-6">
                    <div className="rounded-2xl bg-[#FEF2F2] p-5 text-center border border-[#F5D0D0]">
                      <div className="flex items-baseline justify-center gap-2">
                        <span className="text-5xl font-black text-[#7F1D1D]">{unitPrice}</span>
                        <span className="text-xl font-extrabold text-[#7F1D1D]">
                          {t.pricing.currencyLong}
                        </span>
                      </div>
                      <span className="inline-block mt-2 text-xs font-bold text-[#991B1B]">
                        {t.pricing.codNote}
                      </span>
                    </div>

                    <ul className="space-y-3.5 text-sm font-semibold text-[#2A1215]/85">
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-5 w-5 text-[#B91C1C] shrink-0" />
                        <span>{t.pricing.b1}</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Truck className="h-5 w-5 text-[#B91C1C] shrink-0" />
                        <span>{t.pricing.b2}</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <ShieldCheck className="h-5 w-5 text-[#B91C1C] shrink-0" />
                        <span>{t.pricing.b3}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </MotionFadeUp>

              <MotionFadeUp delay={0.1} className="lg:col-span-7">
                <OrderForm unitPrice={unitPrice} lang={lang} />
              </MotionFadeUp>
            </div>
          </section>

          {/* SECTION 9: FAQ */}
          <section id="faq" className="py-16 sm:py-20 bg-white">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
              <h2 className="text-3xl sm:text-4xl font-black text-center text-[#2A1215]">
                {t.faq.title}
              </h2>
              <div className="space-y-3">
                {t.faq.items.map((item, idx) => (
                  <details
                    key={idx}
                    className="group rounded-2xl border border-[#F5D0D0] bg-[#FCF8F8] p-5 open:bg-[#FEF2F2]/70 open:border-[#B91C1C]/30 transition"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between font-extrabold text-[#2A1215]">
                      <span>{item.q}</span>
                      <ChevronDown className="h-5 w-5 text-[#B91C1C] transition group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 text-sm text-[#2A1215]/80 leading-relaxed font-medium">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* SECTION 11: FOOTER */}
        <footer className="bg-[#2A1215] text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="text-2xl font-black tracking-tight">NOUVORA</div>
              <p className="text-sm text-red-100/75 leading-relaxed">{t.footer.desc}</p>
            </div>
            <div className="space-y-2 text-sm">
              <h4 className="font-bold text-red-200">{t.footer.support}</h4>
              <p className="flex items-center gap-2 text-white/85" dir="ltr">
                <Phone className="h-4 w-4 text-red-400" /> {supportPhone}
              </p>
              <p className="flex items-center gap-2 text-white/85" dir="ltr">
                <Mail className="h-4 w-4 text-red-400" /> {supportEmail}
              </p>
            </div>
            <div className="space-y-2 text-sm text-white/80">
              <h4 className="font-bold text-red-200">{t.footer.legal}</h4>
              <p>{t.footer.privacy}</p>
              <p>{t.footer.terms}</p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-white/10 text-center text-xs text-white/60">
            © {new Date().getFullYear()} NOUVORA Morocco. {t.footer.rights}
          </div>
        </footer>
      </div>
    </OrderModalProvider>
  );
}
