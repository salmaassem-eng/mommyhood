import type { ReactNode } from "react";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { Header } from "../../components/layout/header";
import "../globals.css";
import { Footer } from "../../components/layout/footer";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale); // لازم قبل أي دالة next-intl تانية

  const isAr = locale === "ar";
  return (
    <html
      lang={locale}
      dir={isAr ? "rtl" : "ltr"}
      className={`${cairo.variable} ${jakarta.variable}`}
    >
      <body
        className={`${
          isAr ? "font-[family-name:var(--font-cairo)]" : "font-[family-name:var(--font-jakarta)]"
        } bg-[#FDF8F5] text-[#2B303A] antialiased`}
      >
        <NextIntlClientProvider>
          <Header />
          {children}
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}