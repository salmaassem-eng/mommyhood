// src/app/[locale]/layout.tsx
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import "../globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; 
}) {
  const { locale } = await params;
  const dir = locale === "ar" ? "rtl" : "ltr";
  const font = locale === "ar" ? "font-[family-name:var(--font-cairo)]" : "font-[family-name:var(--font-jakarta)]";

  return (
    <html lang={locale} dir={dir} className={`${cairo.variable} ${jakarta.variable}`}>
      <body className={`${font} bg-[#FDF8F5] text-[#2B303A] antialiased`}>
        {children}
      </body>
    </html>
  );
}