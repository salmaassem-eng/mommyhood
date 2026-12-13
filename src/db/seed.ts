import { db } from "./index";
import { stages, rooms } from "./schema";

async function main() {
  await db.insert(stages).values([
    {
      slug: "pre-pregnancy", titleAr: "ما قبل الحمل", titleEn: "Pre-Pregnancy",
      descriptionAr: "التجهيز والتحضير قبل الحمل", descriptionEn: "Preparing before pregnancy",
      minAgeMonths: null, maxAgeMonths: null, sortOrder: 1
    },
    {
      slug: "newborn", titleAr: "حديثي الولادة", titleEn: "Newborn",
      descriptionAr: "من الولادة لحد 3 شهور", descriptionEn: "Birth to 3 months",
      minAgeMonths: 0, maxAgeMonths: 3, sortOrder: 2
    },
    {
      slug: "infant", titleAr: "الرضع", titleEn: "Infant",
      descriptionAr: "من 3 لـ 12 شهر", descriptionEn: "3 to 12 months",
      minAgeMonths: 3, maxAgeMonths: 12, sortOrder: 3
    },
    {
      slug: "toddler", titleAr: "الأطفال", titleEn: "Toddlers & Kids",
      descriptionAr: "من سنة لحد 13 سنة", descriptionEn: "1 to 13 years",
      minAgeMonths: 12, maxAgeMonths: 156, sortOrder: 4
    },
    {
      slug: "teen", titleAr: "المراهقة", titleEn: "Teenagers",
      descriptionAr: "من 13 سنة وطالع", descriptionEn: "13 years and up",
      minAgeMonths: 156, maxAgeMonths: null, sortOrder: 5
    },
  ]).onConflictDoNothing({ target: stages.slug });

  await db.insert(rooms).values([
    { slug: "m0-1", nameAr: "أول شهر", nameEn: "First month", minAgeMonths: 0, maxAgeMonths: 1 },
    { slug: "m1-3", nameAr: "من 1 لـ 3 شهور", nameEn: "1–3 months", minAgeMonths: 1, maxAgeMonths: 3 },
    { slug: "m3-6", nameAr: "من 3 لـ 6 شهور", nameEn: "3–6 months", minAgeMonths: 3, maxAgeMonths: 6 },
    { slug: "m6-9", nameAr: "من 6 لـ 9 شهور", nameEn: "6–9 months", minAgeMonths: 6, maxAgeMonths: 9 },
    { slug: "m9-12", nameAr: "من 9 لـ 12 شهر", nameEn: "9–12 months", minAgeMonths: 9, maxAgeMonths: 12 },
    { slug: "m12-24", nameAr: "السنة التانية", nameEn: "Second year", minAgeMonths: 12, maxAgeMonths: 24 },
    { slug: "m24-36", nameAr: "السنة التالتة", nameEn: "Third year", minAgeMonths: 24, maxAgeMonths: 36 },
    { slug: "general", nameAr: "عام", nameEn: "General", minAgeMonths: 0, maxAgeMonths: null },
  ]).onConflictDoNothing({ target: rooms.slug });

  console.log("✅ Seed done");
}

main().catch((e) => { console.error(e); process.exit(1); });