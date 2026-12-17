/* ⚠️ لازم يتراجع مع دكتور أطفال. الأكلات اللي مش هنا بتعرض نص "طريقة التحضير" في خطوة واحدة.
   الصور: Cloudinary public IDs بصيغة foods/<slug>-1.jpg و -2 و -3... (اختياري)
   الفيديو: حطي الملف في public/videos/foods/ واكتبي مساره في video (اختياري). */

export type Step = { ar: string; en: string };

export const foodSteps: Record<string, { steps: Step[]; video?: string }> = {
  "banana-avocado": {
    steps: [
      { ar: "اغسلي الفاكهة وقشّريها.", en: "Wash the fruit and peel it." },
      { ar: "اهرسيها بالشوكة لحد ما تبقى ناعمة.", en: "Mash it with a fork until smooth." },
      { ar: "قدّميها بملعقة صغيرة، وابدأي بكمية قليلة.", en: "Serve on a small spoon, starting with a small amount." },
    ],
  },
  "cooked-veg": {
    steps: [
      { ar: "اغسلي الخضار وقشّريها وقطّعيها.", en: "Wash, peel, and cut the vegetables." },
      { ar: "اسلقيها أو اطبخيها بالبخار لحد ما تبقى طرية جدًا.", en: "Boil or steam until very soft." },
      { ar: "سيبيها تبرد شوية.", en: "Let them cool a little." },
      { ar: "اهرسيها أو قطّعيها قطع صغيرة.", en: "Mash them or cut into small pieces." },
    ],
  },
  grapes: {
    steps: [
      { ar: "اغسلي العنب كويس.", en: "Wash the grapes well." },
      { ar: "اقطعي كل حبة طولي لأربع أجزاء.", en: "Cut each grape lengthwise into quarters." },
      { ar: "قعّدي طفلك وإنتي جنبه وهو بياكل.", en: "Seat your baby and stay beside him while he eats." },
    ],
  },
  egg: {
    steps: [
      { ar: "اسلقي البيضة لحد ما الصفار والبياض يبقوا متجمدين.", en: "Boil the egg until yolk and white are firm." },
      { ar: "سيبيها تبرد وقشّريها.", en: "Let it cool and peel it." },
      { ar: "اهرسيها بالشوكة.", en: "Mash it with a fork." },
      { ar: "قدّميها بملعقة صغيرة وراقبي أي رد فعل.", en: "Serve on a small spoon and watch for any reaction." },
    ],
  },
  "meat-chicken": {
    steps: [
      { ar: "اسلقي اللحمة أو الفراخ كويس لحد ما تبقى سوا بالكامل.", en: "Cook the meat or chicken until fully done." },
      { ar: "شيلي الجلد والعضم تمامًا.", en: "Remove all skin and bones." },
      { ar: "افرميها أو اهرسيها ناعم.", en: "Mince or mash it smooth." },
      { ar: "قدّميها دافية مش سخنة.", en: "Serve warm, not hot." },
    ],
  },
};