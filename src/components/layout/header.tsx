import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { getStages } from "../../db/queries";
import { pick } from "../../lib/localize";
import { Logo } from "./logo";
import { StageMenu } from "./stage-menu";
import { MobileMenu } from "./mobile-menu";
import { AuthButton } from "./auth-button";
import { LanguageSwitcher } from "./language-switcher";

export async function Header() {
  const t = await getTranslations("Nav");
  const locale = (await getLocale()) as Locale;
  const stageRows = await getStages(); // مكاشية
  const stages = stageRows.map((s) => ({
    slug: s.slug,
    label: pick(locale, s.titleAr, s.titleEn) ?? s.slug,
  }));

  const links = [
    { href: "/", label: t("home") },
    { href: "/planners/sleep", label: t("planners") },
    { href: "/guides", label: t("guides") },
    { href: "/community", label: t("community") },
  ];
  const linkClass = "text-[15px] text-[#2B303A] hover:text-[#E88D67]";

  return (
    <header className="sticky top-0 z-50 border-b border-[#F5ECE6] bg-[#FDF8F5]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-300 items-center justify-between gap-3 px-4 md:h-18 md:gap-4 md:px-5">        <Logo name={t("brand")} />

        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/" className={linkClass}>{links[0].label}</Link>
          <StageMenu label={t("stages")} items={stages} />
          {links.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>{l.label}</Link>
          ))}
        </nav>

        {/* على الكمبيوتر بس */}
        <div className="hidden items-center gap-3 md:flex">
          <Suspense fallback={<div className="h-10 w-24" />}>
            <LanguageSwitcher />
          </Suspense>
          <Suspense fallback={<div className="h-10 w-24" />}>
            <AuthButton />
          </Suspense>
        </div>

        {/* على الموبايل: الثلاث شرط، واللغة والدخول جواها */}
        <MobileMenu
          menuLabel={t("menu")}
          links={links}
          stagesLabel={t("stages")}
          stages={stages}
          extra={
            <>
              <Suspense fallback={null}>
                <LanguageSwitcher />
              </Suspense>
              <Suspense fallback={null}>
                <AuthButton variant="inline" />
              </Suspense>
            </>
          }
        />
      </div>
    </header>
  );
}