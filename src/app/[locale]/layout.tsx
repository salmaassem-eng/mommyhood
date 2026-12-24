import type { ReactNode } from "react";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { Header } from "../../components/layout/header";
import "../globals.css";
import { Footer } from "../../components/layout/footer";
import { Righteous, Baloo_Bhaijaan_2 } from "next/font/google";
import { Suspense } from "react";
import { OnboardingGate } from "../../components/onboarding/onboarding-gate";
import { SleepReminders } from "../../components/reminders/sleep-reminders";
import { preconnect } from "react-dom";

const righteous = Righteous({ subsets: ["latin"], weight: "400", variable: "--font-righteous" });
const baloo = Baloo_Bhaijaan_2({ subsets: ["arabic", "latin"], variable: "--font-baloo" });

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
  preconnect("https://res.cloudinary.com");

  const isAr = locale === "ar";
  return (
    <html
      lang={locale}
      dir={isAr ? "rtl" : "ltr"}
      className={`${righteous.variable} ${baloo.variable}`}
    >
      <body
        className={`${isAr ? "font-(family-name:--font-righteous)" : "font-(family-name:--font-baloo)"
          } bg-[#FDF8F5] text-[#2B303A] antialiased`}
      >
        <NextIntlClientProvider>
          <Header />
          {children}
          <Footer />
          <Suspense fallback={null}>
            <OnboardingGate />
          </Suspense>
          <SleepReminders />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}