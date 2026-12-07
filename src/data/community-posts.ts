
export type PostComment = { id: string; author: "team"; bodyAr: string; bodyEn: string };
export type PostOption = { id: string; ar: string; en: string };

export type CommunityPost = {
  id: string;
  kind: "question" | "poll";
  questionAr: string;
  questionEn: string;
  options?: PostOption[]; // للاستطلاعات بس
  comments: PostComment[];
  reviewed: boolean;
};

const showUnreviewed =
  process.env.NODE_ENV !== "production" || process.env.SHOW_UNREVIEWED_QA === "true";

export function getCommunityPosts(): CommunityPost[] {
  return posts.filter((p) => p.reviewed || showUnreviewed);
}

const posts: CommunityPost[] = [
  {
    id: "p-safe-sleep", kind: "question", reviewed: false,
    questionAr: "إزاي أنيّم طفلي بأمان؟",
    questionEn: "How do I put my baby to sleep safely?",
    comments: [
      { id: "p1-a", author: "team",
        bodyAr: "على ضهره، وعلى سطح ثابت ومسطّح، وفي سريره الخاص. وابعدي عن السرير المخدات والبطاطين السايبة والألعاب.",
        bodyEn: "On his back, on a firm, flat surface, in his own crib. Keep pillows, loose blankets, and toys out of the crib." },
      { id: "p1-b", author: "team",
        bodyAr: "الأفضل ينام في نفس أوضتك في الشهور الأولى، بس في سريره مش في سريرك.",
        bodyEn: "It's best for him to sleep in your room in the first months, but in his own crib, not your bed." },
    ],
  },
  {
    id: "p-night-feed", kind: "poll", reviewed: true,
    questionAr: "مين صاحية بترضع دلوقتي؟",
    questionEn: "Who's up feeding right now?",
    options: [
      { id: "o-awake", ar: "أنا صاحية", en: "I'm up" },
      { id: "o-asleep", ar: "لسه نايمة", en: "Finally asleep" },
    ],
    comments: [
      { id: "p2-a", author: "team",
        bodyAr: "إضاءة خافتة وقت رضعة الليل بتخلّي الجو أهدى.",
        bodyEn: "Dim lighting during night feeds keeps things calmer." },
    ],
  },
  {
    id: "p-honey", kind: "question", reviewed: false,
    questionAr: "ينفع أدّي طفلي عسل عشان الكحة؟",
    questionEn: "Can I give my baby honey for his cough?",
    comments: [
      { id: "p3-a", author: "team",
        bodyAr: "لأ، العسل ممنوع قبل سنة، لأنه ممكن يسبب نوع خطير من التسمم عند الرضع.",
        bodyEn: "No. Honey is not safe before age one because it can cause a serious type of poisoning in infants." },
      { id: "p3-b", author: "team",
        bodyAr: "ولو عنده كحة، كلمي دكتور الأطفال بدل ما تجربي وصفات البيت.",
        bodyEn: "If he has a cough, talk to your pediatrician instead of trying home remedies." },
    ],
  },
  {
    id: "p-screens", kind: "question", reviewed: false,
    questionAr: "إزاي أقلّل وقت الشاشة عند طفلي؟",
    questionEn: "How do I reduce my toddler's screen time?",
    comments: [
      { id: "p4-a", author: "team",
        bodyAr: "ابدأي بوقت ثابت ومحدد للشاشة، وخليه جزء من الروتين مش مكافأة أو وسيلة تهدية.",
        bodyEn: "Start with a fixed, limited screen time that's part of the routine, not a reward or a way to calm him down." },
      { id: "p4-b", author: "team",
        bodyAr: "أحسن بديل هو اللعب معاه. حتى 10 دقايق بحاجات من البيت زي الملاعق والصناديق بتفرق.",
        bodyEn: "The best replacement is playing with him. Even 10 minutes with household items like spoons and boxes makes a difference." },
    ],
  },
];