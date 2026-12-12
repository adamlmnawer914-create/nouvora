import React from "react";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { NuvoraLogo } from "@/components/NuvoraLogo";
import { OrderForm } from "@/components/OrderForm";
import { OrderModalProvider, OrderTriggerButton } from "@/components/OrderModal";
import { MotionFadeUp } from "@/components/MotionSection";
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
} from "lucide-react";

const DEFAULT_FAQS = [
  {
    q: "كيفاش كيخدم مجفف الأحذية NOUVORA؟",
    a: "الجهاز كيوزع الهواء الدافئ عبر أنبوبين مخصصين داخل الأحذية، مع لوحة تحكم رقمية ومؤقت زمني كتختار فيه المدة المناسبة.",
  },
  {
    q: "كيفاش نستعملو؟",
    a: "1) ركّب الجهاز في الكهرباء. 2) حط كل أنبوب داخل فردة من الصباط. 3) اضغط مطوّلاً على زر التشغيل واختر المدة الزمنية من لوحة التحكم.",
  },
  {
    q: "شحال الثمن ديالو؟",
    a: "الثمن هو 299 درهم مغربي فقط للوحدة.",
  },
  {
    q: "كيفاش نقدر نطلب المنتج؟",
    a: "اضغط على زر اطلب الآن أو عمر استمارة الطلب أسفل الصفحة بالاسم الكامل، رقم الهاتف، المدينة، والعنوان.",
  },
  {
    q: "كيفاش كيكون الدفع؟",
    a: "الدفع عند الاستلام (Cash on Delivery) — ما كتخلص والو حتى كيوصل عندك الطلب.",
  },
];

export default async function LandingPage() {
  let productConfig = null;
  let siteSettings = null;
  try {
    [productConfig, siteSettings] = await Promise.all([
      prisma.productConfig.findUnique({ where: { id: "nuvora-shoe-dryer" } }),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
    ]);
  } catch {
    // Fallback gracefully if database is not yet provisioned in serverless environment
  }

  const unitPrice = productConfig?.sellingPrice ?? 299;
  const headline = siteSettings?.heroHeadline ?? "صباطك باقي رطب؟ الحل عندنا!";
  const subheadline = (
    siteSettings?.heroSubheadline ??
    "مجفف الأحذية الكهربائي من NOUVORA كينشف الصباط بسرعة، بأمان، وبلا ما يخسر الشكل ديالو. مثالي للشتاء والرياضة والاستعمال اليومي."
  ).replace(/NUVORA/g, "NOUVORA");
  const supportPhone = siteSettings?.supportPhone ?? "+212 642-394756";
  const supportEmail = siteSettings?.supportEmail ?? "support@nouvora.ma";

  let faqs: { q: string; a: string }[] = DEFAULT_FAQS;
  try {
    const parsed = JSON.parse(siteSettings?.faqJson || "[]");
    if (Array.isArray(parsed) && parsed.length > 0) faqs = parsed;
  } catch {
    faqs = DEFAULT_FAQS;
  }

  return (
    <OrderModalProvider unitPrice={unitPrice}>
      <div className="min-h-screen flex flex-col bg-[#FCF8F8] text-[#2A1215]">
      {/* SECTION 1: PREMIUM NAVIGATION */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 border-b border-[#F5D0D0]/70 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" aria-label="NOUVORA Home">
            <NuvoraLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-[#2A1215]/75">
            <a href="#product" className="hover:text-[#991B1B] transition">
              المنتج
            </a>
            <a href="#features" className="hover:text-[#991B1B] transition">
              المميزات
            </a>
            <a href="#how-it-works" className="hover:text-[#991B1B] transition">
              كيف يعمل
            </a>
            <a href="#faq" className="hover:text-[#991B1B] transition">
              الأسئلة الشائعة
            </a>
          </nav>

          <OrderTriggerButton className="rounded-xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold text-sm px-5 py-2.5 shadow-md shadow-red-900/15 transition flex items-center gap-2">
            <span>اطلب الآن</span>
            <span className="rounded-lg bg-white/20 text-white px-2 py-0.5 text-xs font-black">
              {unitPrice} DH
            </span>
          </OrderTriggerButton>
        </div>
      </header>

      <main className="flex-1">
        {/* SECTION 2: HERO SECTION (Low-glare Soft Glowing Red) */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#FEF2F2] via-[#FCF8F8] to-white pt-10 pb-20 sm:pt-14 sm:pb-24">
          {/* Subtle low-glare ambient red glow */}
          <div className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-red-500/10 blur-3xl" />
          <div className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-rose-400/10 blur-3xl" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Right Card: Hero Copy & CTA */}
            <MotionFadeUp className="lg:col-span-6">
              <div className="h-full rounded-[2rem] bg-white p-8 sm:p-10 nouvora-soft-glow border border-[#F5D0D0]/80 flex flex-col justify-center space-y-6 text-center lg:text-right">
                <div className="inline-flex items-center gap-2 self-center lg:self-start rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-4 py-1.5 text-xs font-extrabold text-[#991B1B]">
                  <span className="h-2 w-2 rounded-full bg-[#DC2626]/80" />
                  <span>متجر NOUVORA الرسمي — الدفع عند الاستلام</span>
                </div>

                <h1 className="text-4xl sm:text-5xl font-black text-[#2A1215] leading-[1.2]">
                  {headline}
                </h1>

                <p className="text-base sm:text-lg text-[#2A1215]/75 leading-relaxed">
                  {subheadline}
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 rounded-2xl bg-[#FEF2F2]/80 border border-[#F5D0D0] p-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-[#7F1D1D]">{unitPrice}</span>
                    <span className="text-base font-extrabold text-[#B91C1C]">درهم</span>
                  </div>
                  <div className="h-8 w-px bg-[#F5D0D0] hidden sm:block" />
                  <div className="text-right text-xs sm:text-sm font-bold text-[#2A1215]/80">
                    <span className="block text-[#991B1B]">الدفع نقداً عند الاستلام</span>
                    <span>توصيل لجميع المدن المغربية</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                  <OrderTriggerButton className="w-full sm:w-auto rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] hover:from-[#691616] hover:to-[#991B1B] text-white font-extrabold px-8 py-4 text-base shadow-lg shadow-red-900/20 transition flex items-center justify-center gap-2">
                    <span>اطلب الآن</span>
                    <ArrowDown className="h-4 w-4 text-[#FECACA]" />
                  </OrderTriggerButton>
                  <a
                    href="#video"
                    className="w-full sm:w-auto rounded-2xl bg-[#FCF8F8] hover:bg-[#FEF2F2] border border-[#F5D0D0] text-[#2A1215] font-bold px-7 py-4 text-base flex items-center justify-center gap-2 transition"
                  >
                    <Play className="h-4 w-4 text-[#B91C1C] fill-[#B91C1C]" />
                    <span>كيف يعمل الجهاز؟</span>
                  </a>
                </div>
              </div>
            </MotionFadeUp>

            {/* Left Card: Real Product Showcase using uploaded hero-showcase.jpg */}
            <MotionFadeUp delay={0.1} className="lg:col-span-6">
              <div className="h-full rounded-[2rem] bg-white p-6 sm:p-8 nouvora-soft-glow border border-[#F5D0D0]/80 flex flex-col justify-between space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-3.5 py-1 text-xs font-bold text-[#991B1B]">
                    <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                    تصوير حقيقي للمنتج
                  </span>
                  <span className="nuvora-silver-badge rounded-xl px-3 py-1 text-xs font-extrabold text-[#7F1D1D]">
                    NOUVORA Original
                  </span>
                </div>

                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#1a1112] border border-[#F5D0D0]/60">
                  <Image
                    src="/products/hero-showcase.jpg"
                    alt="مجفف الأحذية الكهربائي NOUVORA"
                    fill
                    priority
                    className="object-cover"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center text-xs font-bold text-[#2A1215]">
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0]/70 py-3 px-2">
                    أنبوبان للتجفيف
                  </div>
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0]/70 py-3 px-2">
                    لوحة تحكم رقمية
                  </div>
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#F5D0D0]/70 py-3 px-2">
                    تصميم قابل للطي
                  </div>
                </div>
              </div>
            </MotionFadeUp>
          </div>
        </section>

        {/* SECTION 3: ADVERTISEMENT VIDEO (using uploaded video-poster.jpg) */}
        <section id="video" className="py-16 sm:py-20 bg-white border-y border-[#F5D0D0]/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <MotionFadeUp className="md:col-span-6 space-y-5 text-center md:text-right">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF2F2] border border-[#F5D0D0] px-4 py-1.5 text-xs font-extrabold text-[#991B1B]">
                <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                <span>فيديو إعلاني (25 ثانية)</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215] leading-snug">
                شاهد كيفاش كيخدم مجفف NOUVORA على أرض الواقع
              </h2>
              <p className="text-[#2A1215]/75 leading-relaxed">
                فيديو حقيقي يوضح تفاصيل الجهاز، طريقة فتح الأنابيب، شاشة المؤقت الرقمية، وسهولة الاستعمال اليومي.
              </p>
              <OrderTriggerButton className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-[#7F1D1D] to-[#B91C1C] text-white font-bold px-7 py-3.5 text-sm hover:from-[#691616] hover:to-[#991B1B] transition shadow-md">
                <span>اطلب الآن — {unitPrice} درهم</span>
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
                مميزات حقيقية ومؤكدة
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215]">
                تصميم عملي يناسب كل بيت مغربي
              </h2>
            </MotionFadeUp>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Wind,
                  title: "أنبوبان للتجفيف",
                  desc: "توزيع متوازن للهواء الدافئ داخل فردتي الحذاء في نفس الوقت.",
                },
                {
                  icon: Sliders,
                  title: "لوحة تحكم رقمية",
                  desc: "أزرار واضحة للتحكم في التشغيل، الوضع، والمؤقت بكل سهولة.",
                },
                {
                  icon: Clock,
                  title: "مؤقت زمني مدمج",
                  desc: "إمكانية اختيار مدة العمل بالدقائق حسب حاجة الحذاء.",
                },
                {
                  icon: Minimize2,
                  title: "تصميم قابل للطي",
                  desc: "حجم مدمج كيتجمع بسهولة وما كياخدش مساحة في التخزين.",
                },
              ].map((item, idx) => (
                <MotionFadeUp key={item.title} delay={idx * 0.08}>
                  <div className="nuvora-card h-full p-7 space-y-4 hover:border-[#B91C1C]/40 hover:-translate-y-1 transition duration-300">
                    <div className="h-12 w-12 rounded-2xl bg-[#FEF2F2] border border-[#F5D0D0] flex items-center justify-center text-[#991B1B]">
                      <item.icon className="h-6 w-6 text-[#991B1B]" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#2A1215]">{item.title}</h3>
                    <p className="text-sm text-[#2A1215]/75 leading-relaxed">{item.desc}</p>
                  </div>
                </MotionFadeUp>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: HOW IT WORKS */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-gradient-to-b from-white to-[#FEF2F2]/60 border-y border-[#F5D0D0]/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <MotionFadeUp className="text-center space-y-2">
              <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215]">
                طريقة الاستعمال والطلب خطوة بخطوة
              </h2>
              <p className="text-sm text-[#2A1215]/70 font-medium">
                ببساطة ووضوح — من الطلب حتى التجفيف
              </p>
            </MotionFadeUp>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              {[
                {
                  step: "الخطوة 1",
                  icon: Zap,
                  title: "ضع الأنبوبين",
                  desc: "افتح أنبوبي التجفيف داخل فردتي الحذاء وصل الجهاز بالكهرباء.",
                },
                {
                  step: "الخطوة 2",
                  icon: Sliders,
                  title: "شغّل الجهاز",
                  desc: "اضغط مطولاً على زر التشغيل في لوحة التحكم الرقمية.",
                },
                {
                  step: "الخطوة 3",
                  icon: Clock,
                  title: "اضبط المؤقت",
                  desc: "الرقم الظاهر على الشاشة يمثل مدة عمل الجهاز بالدقائق.",
                },
                {
                  step: "الخطوة 4",
                  icon: Box,
                  title: "اطوِ واحفظ",
                  desc: "بعد الانتهاء، اطوِ الأنابيب بسهولة لتخزين مدمج وأنيق.",
                },
              ].map((s, idx) => (
                <MotionFadeUp key={s.step} delay={idx * 0.08}>
                  <div className="rounded-3xl bg-white p-6 border border-[#F5D0D0] shadow-sm hover:shadow-md transition space-y-3 text-center h-full">
                    <span className="inline-block rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-extrabold text-[#991B1B]">
                      {s.step}
                    </span>
                    <div className="mx-auto h-12 w-12 rounded-2xl bg-[#FEF2F2] flex items-center justify-center text-[#991B1B]">
                      <s.icon className="h-6 w-6 text-[#B91C1C]" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#2A1215]">{s.title}</h3>
                    <p className="text-xs text-[#2A1215]/75 leading-relaxed">{s.desc}</p>
                  </div>
                </MotionFadeUp>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7: PRODUCT GALLERY */}
        <section id="product" className="py-16 sm:py-20 bg-[#FCF8F8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <MotionFadeUp className="text-center space-y-2">
              <h2 className="text-3xl sm:text-4xl font-black text-[#2A1215]">
                صور حقيقية للمنتج والعلبة
              </h2>
              <p className="text-sm text-[#2A1215]/75 font-medium">
                نفس الجهاز لي غادي يوصلك حتى للباب
              </p>
            </MotionFadeUp>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[
                { src: "/products/dryer-open.jpg", label: "الأنبوبان مفتوحان" },
                { src: "/products/dryer-angle.jpg", label: "لوحة التحكم الرقمية" },
                { src: "/products/dryer-folded.jpg", label: "التصميم المدمج المطوي" },
                { src: "/products/dryer-box.jpg", label: "العلبة الأصلية للمنتج" },
              ].map((img, idx) => (
                <MotionFadeUp key={img.src} delay={idx * 0.08}>
                  <div className="nuvora-card overflow-hidden p-2.5 hover:border-[#B91C1C]/40 transition">
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#FEF2F2]">
                      <Image src={img.src} alt={img.label} fill className="object-cover" />
                    </div>
                    <p className="text-center text-xs sm:text-sm font-extrabold text-[#2A1215] py-3">
                      {img.label}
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
                    عرض NOUVORA الرسمي
                  </span>
                  <h2 className="text-2xl font-black">
                    مجفف الأحذية الكهربائي متعدد الوظائف
                  </h2>
                </div>

                <div className="p-8 space-y-6">
                  <div className="rounded-2xl bg-[#FEF2F2] p-5 text-center border border-[#F5D0D0]">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-5xl font-black text-[#7F1D1D]">{unitPrice}</span>
                      <span className="text-xl font-extrabold text-[#7F1D1D]">درهم مغربي</span>
                    </div>
                    <span className="inline-block mt-2 text-xs font-bold text-[#991B1B]">
                      الدفع نقداً عند الاستلام (Cash on Delivery)
                    </span>
                  </div>

                  <ul className="space-y-3.5 text-sm font-semibold text-[#2A1215]/85">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-5 w-5 text-[#B91C1C] shrink-0" />
                      <span>تأكيد هاتفي قبل إرسال الطلب</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Truck className="h-5 w-5 text-[#B91C1C] shrink-0" />
                      <span>توصيل عبر شريكنا اللوجستي CODPLUS</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <ShieldCheck className="h-5 w-5 text-[#B91C1C] shrink-0" />
                      <span>معاينة المنتج عند الاستلام</span>
                    </li>
                  </ul>
                </div>
              </div>
            </MotionFadeUp>

            <MotionFadeUp delay={0.1} className="lg:col-span-7">
              <OrderForm unitPrice={unitPrice} />
            </MotionFadeUp>
          </div>
        </section>

        {/* SECTION 9: FAQ */}
        <section id="faq" className="py-16 sm:py-20 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
            <h2 className="text-3xl sm:text-4xl font-black text-center text-[#2A1215]">
              الأسئلة الشائعة
            </h2>
            <div className="space-y-3">
              {faqs.map((item, idx) => (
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
            <p className="text-sm text-red-100/75 leading-relaxed">
              متجر NOUVORA الرسمي لبيع مجفف الأحذية الكهربائي متعدد الوظائف في المغرب.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="font-bold text-red-200">خدمة العملاء</h4>
            <p className="flex items-center gap-2 text-white/85" dir="ltr">
              <Phone className="h-4 w-4 text-red-400" /> {supportPhone}
            </p>
            <p className="flex items-center gap-2 text-white/85" dir="ltr">
              <Mail className="h-4 w-4 text-red-400" /> {supportEmail}
            </p>
          </div>
          <div className="space-y-2 text-sm text-white/80">
            <h4 className="font-bold text-red-200">المعلومات القانونية</h4>
            <p>سياسة الخصوصية: تُستخدم بياناتك فقط لتأكيد وتوصيل طلبك عبر CODPLUS.</p>
            <p>شروط البيع: الدفع نقداً عند الاستلام.</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-white/10 text-center text-xs text-white/60">
          © {new Date().getFullYear()} NOUVORA Morocco. جميع الحقوق محفوظة.
        </div>
      </footer>
    </div>
    </OrderModalProvider>
  );
}
