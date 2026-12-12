import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { MetaPixelBase } from "@/components/MetaPixel";
import "./globals.css";

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-alexandria",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
});

export const metadata: Metadata = {
  title: "NOUVORA | مجفف الأحذية الكهربائي متعدد الوظائف",
  description:
    "صباطك باقي رطب؟ الحل عندنا! مجفف الأحذية الكهربائي من NOUVORA بـ 299 درهم فقط مع الدفع عند الاستلام في جميع مدن المغرب.",
  openGraph: {
    title: "NOUVORA | مجفف الأحذية الكهربائي متعدد الوظائف",
    description: "جفف أحذيتك بسرعة وأمان مع مجفف NOUVORA. الدفع عند الاستلام — 299 درهم.",
    locale: "ar_MA",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${alexandria.variable} ${ibmPlexArabic.variable}`}>
      <body className="font-sans antialiased bg-[#FCF8F8] text-[#2A1215] selection:bg-[#FECACA] selection:text-[#7F1D1D]">
        <MetaPixelBase />
        {children}
      </body>
    </html>
  );
}
