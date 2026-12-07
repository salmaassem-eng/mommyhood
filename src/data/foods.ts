/* ⚠️ لازم يتراجع مع دكتور أطفال قبل النشر، وبعدها reviewed: true.
   الشكل ده (rules بحسب العمر) هو نفس جدول food_age_rules في الداتابيز، فالنقل بعدين سهل. */

export type FoodStatus = "allowed" | "caution" | "avoid";
export type FoodIcon =
  | "apple" | "carrot" | "beef" | "milk" | "wheat" | "fish" | "egg" | "nut"
  | "cookie" | "cherry" | "droplets" | "candy" | "ban";

export type FoodRule = {
  minMonths: number;
  maxMonths: number | null; // null = لحد ما يكبر
  status: FoodStatus;
  reasonAr: string;
  reasonEn: string;
};

export type Food = {
  slug: string;
  icon: FoodIcon;
  nameAr: string; nameEn: string;
  choking: boolean;
  prepAr: string; prepEn: string;
  rules: FoodRule[];
  reviewed: boolean;
};

export const AGE_BANDS = [
  { id: "b6", startMonths: 6 },
  { id: "b9", startMonths: 9 },
  { id: "b12", startMonths: 12 },
] as const;

const showUnreviewed =
  process.env.NODE_ENV !== "production" || process.env.SHOW_UNREVIEWED_QA === "true";

export function getFoods(): Food[] {
  return foods.filter((f) => f.reviewed || showUnreviewed);
}

export function statusAt(food: Food, months: number): FoodRule | null {
  return (
    food.rules.find(
      (r) => months >= r.minMonths && (r.maxMonths === null || months < r.maxMonths),
    ) ?? null
  );
}

export function getFoodBySlug(slug: string): Food | undefined {
  return getFoods().find((f) => f.slug === slug);
}

// كل الـ slugs من غير فلتر المراجعة، عشان generateStaticParams
export function allFoodSlugs(): string[] {
  return foods.map((f) => f.slug);
}

const foods: Food[] = [
  {
    slug: "honey", icon: "droplets", choking: false, reviewed: false,
    nameAr: "العسل", nameEn: "Honey",
    prepAr: "ممنوع بكل أشكاله قبل سنة، حتى لو مطبوخ أو في الحلويات.",
    prepEn: "Avoid in every form before age one, even cooked or baked.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "avoid",
        reasonAr: "ممكن يسبب نوع خطير من التسمم عند الرضع.",
        reasonEn: "Can cause a serious type of poisoning in infants." },
      { minMonths: 12, maxMonths: null, status: "allowed",
        reasonAr: "آمن بعد السنة بكميات قليلة.",
        reasonEn: "Safe after age one in small amounts." },
    ],
  },
  {
    slug: "cow-milk", icon: "milk", choking: false, reviewed: false,
    nameAr: "لبن البقر كمشروب", nameEn: "Cow's milk as a drink",
    prepAr: "كميات صغيرة في الطبيخ ممكن قبل السنة، واسألي الدكتور الأول.",
    prepEn: "Small amounts in cooking may be fine before one; ask your doctor first.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "avoid",
        reasonAr: "مش مناسب كمشروب أساسي قبل سنة، فلبن الأم أو الصناعي هو الأساس.",
        reasonEn: "Not suitable as a main drink before one; breast milk or formula stays primary." },
      { minMonths: 12, maxMonths: null, status: "allowed",
        reasonAr: "ينفع كمشروب بعد السنة بكمية معقولة.",
        reasonEn: "Fine as a drink after age one, in reasonable amounts." },
    ],
  },
  {
    slug: "banana-avocado", icon: "apple", choking: false, reviewed: false,
    nameAr: "موز وأفوكادو مهروس", nameEn: "Mashed banana & avocado",
    prepAr: "مهروس ناعم، أو شرايح طويلة طرية يقدر يمسكها.",
    prepEn: "Mashed smooth, or soft long strips he can hold.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "allowed",
        reasonAr: "من أنسب الأكلات لأول مرة.",
        reasonEn: "One of the most suitable first foods." },
    ],
  },
  {
    slug: "cooked-veg", icon: "carrot", choking: false, reviewed: false,
    nameAr: "خضار مسلوقة طرية", nameEn: "Soft cooked vegetables",
    prepAr: "اسلقيها لحد ما تبقى طرية جدًا، وبعدها اهرسيها أو قطّعيها صغيرة.",
    prepEn: "Cook until very soft, then mash or cut small.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "allowed",
        reasonAr: "جزر وكوسة وبطاطس وغيرهم، أساس مناسب.",
        reasonEn: "Carrots, zucchini, potatoes and more are a good base." },
    ],
  },
  {
    slug: "meat-chicken", icon: "beef", choking: false, reviewed: false,
    nameAr: "لحمة أو فراخ مسلوقة", nameEn: "Cooked meat or chicken",
    prepAr: "مسلوقة كويس ومفرومة أو مهروسة ناعم، من غير جلد أو عضم.",
    prepEn: "Cooked well and minced or mashed smooth, without skin or bones.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "allowed",
        reasonAr: "مصدر مهم للحديد.",
        reasonEn: "An important source of iron." },
    ],
  },
  {
    slug: "oats-rice", icon: "wheat", choking: false, reviewed: false,
    nameAr: "شوفان وأرز مطبوخ", nameEn: "Cooked oats & rice",
    prepAr: "مطبوخ لحد ما يبقى طري، من غير ملح أو سكر مضاف.",
    prepEn: "Cooked until soft, with no added salt or sugar.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "allowed",
        reasonAr: "نشويات مناسبة وسهلة الهضم.",
        reasonEn: "Suitable, easy-to-digest starches." },
    ],
  },
  {
    slug: "egg", icon: "egg", choking: false, reviewed: false,
    nameAr: "بيض مسلوق كويس", nameEn: "Well-cooked egg",
    prepAr: "مسلوق لحد ما الصفار والبياض يبقوا متجمدين، ومهروس.",
    prepEn: "Boiled until yolk and white are firm, then mashed.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "caution",
        reasonAr: "ممكن يسبب حساسية. جرّبيه لوحده وراقبي أي رد فعل، ولو في حساسية في العيلة اسألي الدكتور.",
        reasonEn: "Can trigger allergies. Try it on its own and watch for reactions; ask your doctor if allergies run in the family." },
      { minMonths: 12, maxMonths: null, status: "allowed",
        reasonAr: "مناسب لو مطبوخ كويس.",
        reasonEn: "Fine when well cooked." },
    ],
  },
  {
    slug: "fish", icon: "fish", choking: false, reviewed: false,
    nameAr: "سمك مطبوخ", nameEn: "Cooked fish",
    prepAr: "مطبوخ كويس، وافحصيه كويس إنه من غير شوك خالص.",
    prepEn: "Cooked well, and check carefully that there are no bones.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "caution",
        reasonAr: "حساسية محتملة وخطر الشوك. جرّبيه لوحده وراقبي.",
        reasonEn: "Possible allergy and bone risk. Try it on its own and watch." },
      { minMonths: 12, maxMonths: null, status: "allowed",
        reasonAr: "مناسب لو من غير شوك ومطبوخ كويس.",
        reasonEn: "Fine when boneless and well cooked." },
    ],
  },
  {
    slug: "peanut-butter", icon: "nut", choking: true, reviewed: false,
    nameAr: "زبدة الفول السوداني", nameEn: "Peanut butter",
    prepAr: "طبقة رقيقة جدًا على توست أو متقلّبة في شوفان، مش ملعقة كاملة. ولو في حساسية في العيلة اسألي الدكتور.",
    prepEn: "A very thin layer on toast or stirred into oats, never a spoonful. Ask your doctor if allergies run in the family.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "caution",
        reasonAr: "حساسية محتملة، وكمية كبيرة منها لزجة وممكن تخنق.",
        reasonEn: "Possible allergy, and a thick spoonful can be a choking risk." },
      { minMonths: 12, maxMonths: null, status: "allowed",
        reasonAr: "مناسبة بطبقة رقيقة.",
        reasonEn: "Fine in a thin layer." },
    ],
  },
  {
    slug: "grapes", icon: "cherry", choking: true, reviewed: false,
    nameAr: "العنب", nameEn: "Grapes",
    prepAr: "اتقطّعي طولي أرباع، وقعّديه وإنتي جنبه.",
    prepEn: "Cut lengthwise into quarters, and stay beside him while he sits and eats.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "caution",
        reasonAr: "شكله الدايري بيسد الحلق بسهولة لو اتاكل كامل.",
        reasonEn: "The round shape can block the throat easily if eaten whole." },
    ],
  },
  {
    slug: "whole-nuts", icon: "nut", choking: true, reviewed: false,
    nameAr: "المكسرات الكاملة", nameEn: "Whole nuts",
    prepAr: "الأمان إنها تكون مطحونة ناعم، لو مفيش حساسية.",
    prepEn: "Only safe finely ground, if there is no allergy.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "avoid",
        reasonAr: "خطر اختناق عالي للصغيرين، لحد حوالي 5 سنين.",
        reasonEn: "A high choking risk for young children, until around age five." },
    ],
  },
  {
    slug: "popcorn", icon: "cookie", choking: true, reviewed: false,
    nameAr: "الفشار", nameEn: "Popcorn",
    prepAr: "بلاش خالص للصغيرين.",
    prepEn: "Best skipped for young children entirely.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "avoid",
        reasonAr: "خطر اختناق، ومش بيتنصح بيه للصغيرين.",
        reasonEn: "A choking risk, not recommended for young children." },
    ],
  },
  {
    slug: "raw-hard-veg", icon: "carrot", choking: true, reviewed: false,
    nameAr: "جزر وخيار نيّ (قطع)", nameEn: "Raw carrot & cucumber pieces",
    prepAr: "اسلقيها لحد ما تبقى طرية، أو اتبشّر ناعم.",
    prepEn: "Cook until soft, or grate finely.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "avoid",
        reasonAr: "القطع القاسية ممكن تسد الحلق.",
        reasonEn: "Hard pieces can block the throat." },
    ],
  },
  {
    slug: "salt-sugar", icon: "candy", choking: false, reviewed: false,
    nameAr: "ملح وسكر مضاف", nameEn: "Added salt & sugar",
    prepAr: "اطبخي من غير ملح وسكر، وسيبي الطعم الطبيعي للأكل.",
    prepEn: "Cook without added salt or sugar and let the natural taste shine.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "avoid",
        reasonAr: "طفلك مش محتاجهم، وبيأثروا على صحته وأسنانه.",
        reasonEn: "Your baby doesn't need them, and they affect health and teeth." },
      { minMonths: 12, maxMonths: null, status: "caution",
        reasonAr: "قلّلي منهم قد ما تقدري.",
        reasonEn: "Keep them as low as you can." },
    ],
  },
  {
    slug: "juice", icon: "droplets", choking: false, reviewed: false,
    nameAr: "العصير", nameEn: "Juice",
    prepAr: "الفاكهة نفسها أحسن من العصير.",
    prepEn: "Whole fruit is better than juice.",
    rules: [
      { minMonths: 6, maxMonths: 12, status: "avoid",
        reasonAr: "مش مطلوب وبيزوّد السكر، والرضاعة والمياه كفاية.",
        reasonEn: "Not needed and adds sugar; milk feeds and water are enough." },
      { minMonths: 12, maxMonths: null, status: "caution",
        reasonAr: "كمية قليلة جدًا، ومش بديل للفاكهة.",
        reasonEn: "A very small amount, and not a replacement for fruit." },
    ],
  },
  {
    slug: "raw-animal", icon: "ban", choking: false, reviewed: false,
    nameAr: "لحمة أو بيض أو سمك نيّ أو ناقص سواه", nameEn: "Raw or undercooked meat, eggs, fish",
    prepAr: "اطبخي كويس لحد ما يبقى سوا بالكامل.",
    prepEn: "Cook until fully done.",
    rules: [
      { minMonths: 6, maxMonths: null, status: "avoid",
        reasonAr: "خطر تسمم غذائي.",
        reasonEn: "A food poisoning risk." },
    ],
  },
];