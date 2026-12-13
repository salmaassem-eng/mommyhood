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
    <header className="sticky top-0 z-50 border-b-[1px] border-[#F5ECE6] bg-[#FDF8F5]/85 backdrop-blur-[12px]">
      <div className="mx-auto flex h-[56px] max-w-[1200px] items-center justify-between gap-[12px] px-[16px] md:h-[72px] md:gap-[16px] md:px-[20px]">        <Logo name={t("brand")} />

        <nav className="hidden items-center gap-[32px] md:flex">
          <Link href="/" className={linkClass}>{links[0].label}</Link>
          <StageMenu label={t("stages")} items={stages} />
          {links.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>{l.label}</Link>
          ))}
        </nav>

        {/* على الكمبيوتر بس */}
        <div className="hidden items-center gap-[12px] md:flex">
          <LanguageSwitcher />
          <Suspense fallback={<div className="h-[40px] w-[96px]" />}>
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
              <LanguageSwitcher />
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