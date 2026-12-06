import { getTranslations } from "next-intl/server";
import { FeatureSection } from "./feature-section";
import { MockSleep } from "./mock-sleep";
import { MockFood } from "./mock-food";
import { MockCommunity } from "./mock-community";

export async function FeaturesSection() {
  const t = await getTranslations("Features");
  return (
    <section className="mx-auto max-w-[1200px] space-y-[72px] px-[20px] py-[40px] md:space-y-[112px] md:py-[72px]">
      <FeatureSection
        eyebrow={t("sleep.eyebrow")} title={t("sleep.title")} desc={t("sleep.desc")}
        cta={t("sleep.cta")} href="/planners/sleep"
      >
        <MockSleep
          cardTitle={t("sleep.cardTitle")}
          rows={[
            { label: t("sleep.r1"), time: t("sleep.t1") },
            { label: t("sleep.r2"), time: t("sleep.t2") },
            { label: t("sleep.r3"), time: t("sleep.t3") },
          ]}
          toast={t("sleep.toast")}
          toastSub={t("sleep.toastSub")}
        />
      </FeatureSection>

      <FeatureSection
        reverse
        eyebrow={t("food.eyebrow")} title={t("food.title")} desc={t("food.desc")}
        cta={t("food.cta")} href="/guides/food"
      >
        <MockFood
          ageLabel={t("food.age")}
          items={[
            { name: t("food.i1"), tag: t("food.tag1"), tone: "avoid" },
            { name: t("food.i2"), tag: t("food.tag2"), tone: "allowed" },
            { name: t("food.i3"), tag: t("food.tag3"), tone: "caution" },
          ]}
        />
      </FeatureSection>

      <FeatureSection
        eyebrow={t("community.eyebrow")} title={t("community.title")} desc={t("community.desc")}
        cta={t("community.cta")} href="/community"
      >
        <MockCommunity
          anon={t("community.anon")} question={t("community.q")}
          o1={t("community.o1")} o2={t("community.o2")}
          badge={t("community.badge")} reply={t("community.reply")}
        />
      </FeatureSection>
    </section>
  );
}