const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));

const DRUGS = [
  "باراسيتامول", "بنادول", "بانادول", "سيتال", "أدول", "ابيمول", "إبيمول", "فيفادول", "بروفين", "بروفينال",
  "ايبوبروفين", "إيبوبروفين", "نوروفين", "ادفيل", "فولتارين", "ديكلوفيناك", "اسبرين", "أسبرين",
  "اوجمنتين", "أوجمنتين", "اموكسيسيلين", "أموكسيسيلين", "زيثروماكس", "مضاد حيوي", "مضادات حيوية",
  "كورتيزون", "فنتولين",
  "paracetamol", "acetaminophen", "tylenol", "panadol", "calpol", "ibuprofen", "advil", "nurofen", "brufen",
  "aspirin", "amoxicillin", "augmentin", "antibiotic", "cortisone", "ventolin",
].map(normalize);

const DOSE_AMOUNT =
  /\d+(?:[.,٫]\d+)?\s*(?:ml|mg|mcg|cc|drops?|tsp|tbsp|مل|ملي|ملجم|ملغ|مجم|مج|ملليجرام|ميليجرام|جرام|جم|قطره|قطرات|ملعقه)/u;
const DOSE_WORDS =
  /(?:جرعه|جرعات|dose|dosage|كام مل|كم مل|كام قطره|كم قطره|ملعقه|spoon|teaspoon)/u;

/** true = النص فيه اسم دوا مع جرعة أو كمية */
export function violatesMedicalRule(text: string): boolean {
  const t = normalize(text);
  if (!DRUGS.some((d) => t.includes(d))) return false;
  return DOSE_AMOUNT.test(t) || DOSE_WORDS.test(t);
}