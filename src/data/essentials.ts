export type EssentialIcon = "moon" | "milk" | "bath" | "baby";

export const essentials: {
  slug: string;
  icon: EssentialIcon;
  image: string | null; // مثال: "/images/essentials/sleep.jpg"
  titleAr: string; titleEn: string;
  descAr: string; descEn: string;
}[] = [
  { slug: "sleep", icon: "moon", image: "/images/essentials/sleep.jpg",
    titleAr: "النوم", titleEn: "Sleep",
    descAr: "حاجات تساعد طفلك ينام مرتاح وإنتي كمان.",
    descEn: "Things that help your baby (and you) rest well." },
  { slug: "feeding", icon: "milk", image: "/images/essentials/feeding.jpg",
    titleAr: "الرضاعة والأكل", titleEn: "Feeding",
    descAr: "من الرضاعة لأول لقمة، كل اللي يسهّل الأكل.",
    descEn: "From the first feed to the first bite." },
  { slug: "bath-care", icon: "bath", image: "/images/essentials/bath.jpg",
    titleAr: "الاستحمام والعناية", titleEn: "Bath & care",
    descAr: "حاجات لطيفة على بشرة طفلك وروتين استحمام هادي.",
    descEn: "Gentle on baby's skin, for a calm bath routine." },
  { slug: "diapers", icon: "baby", image: "/images/essentials/diapers.jpg",
    titleAr: "الحفاضات والتغيير", titleEn: "Diapering",
    descAr: "كل اللي يخلّي التغيير أسهل وأنضف.",
    descEn: "Everything that makes changing easier and cleaner." },
];