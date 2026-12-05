
export type QAComment = {
  id: string;
  author: "team";
  bodyAr: string;
  bodyEn: string;
};

export type QAPost = {
  id: string;
  questionAr: string;
  questionEn: string;
  comments: QAComment[];
  reviewed: boolean;
};

const showUnreviewed =
  process.env.NODE_ENV !== "production" || process.env.SHOW_UNREVIEWED_QA === "true";

export function getStageQA(slug: string): QAPost[] {
  return (stageQA[slug] ?? []).filter((p) => p.reviewed || showUnreviewed);
}

export const stageQA: Record<string, QAPost[]> = {
  "pre-pregnancy": [
    {
      id: "pp-1", reviewed: true,
      questionAr: "انا بفكر  الحمل. أبدأ بإيه؟",
      questionEn: "I'm thinking of getting pregnant. Where do I start?",
      comments: [
        { id: "pp-1-a", author: "team",
          bodyAr: "أول خطوة زيارة دكتور النسا لفحص عام ومراجعة أي أدوية بتاخديها. وهو اللي يحدد المكملات المناسبة ليكي، زي الفوليك أسيد.",
          bodyEn: "The first step is a visit to your OB-GYN for a general checkup and a review of any medicines you take. They'll advise on the right supplements for you, like folic acid." },
        { id: "pp-1-b", author: "team",
          bodyAr: "ونمط حياتك بيفرق: أكل متوازن، ونوم كفاية.",
          bodyEn: "Lifestyle matters too: balanced meals, enough sleep." },
      ],
    },
    {
      id: "pp-2", reviewed: true,
      questionAr: "هل لازم أغيّر نظام أكلي قبل الحمل؟",
      questionEn: "Do I need to change my diet before pregnancy?",
      comments: [
        { id: "pp-2-a", author: "team",
          bodyAr: "مفيش داعي لحميات قاسية. أكل متوازن فيه خضار وفاكهة وبروتين كفاية، وقلّلي الأكل الجاهز.",
          bodyEn: "No need for strict diets. Aim for balanced meals with vegetables, fruit, and enough protein, and cut back on processed food." },
        { id: "pp-2-b", author: "team",
          bodyAr: "ولو عندك مرض مزمن زي السكر أو الضغط أو الغدة، كلمي دكتورك قبل ما تحاولي تحملي.",
          bodyEn: "If you have a chronic condition like diabetes, blood pressure, or thyroid issues, talk to your doctor before trying to conceive." },
      ],
    },
  ],

  newborn: [
    {
      id: "nb-1", reviewed: true,
      questionAr: "طفلي لسه مولود وبينام كتير. أصحّيه عشان يرضع ولا أسيبه؟",
      questionEn: "My newborn sleeps a lot. Should I wake him to feed?",
      comments: [
        { id: "nb-1-a", author: "team",
          bodyAr: "في الأسابيع الأولى معظم المواليد بيحتاجوا رضعات متقاربة، وده طبيعي. لو نام فترة طويلة أوي، اسألي دكتور الأطفال عن الأنسب لوزنه وسنّه.",
          bodyEn: "In the first weeks most newborns need frequent feeds, and that's normal. If your baby sleeps for a very long stretch, ask your pediatrician what's right for his weight and age." },
        { id: "nb-1-b", author: "team",
          bodyAr: "علامات إنه بياخد كفايته: حفاضات مبلولة كتير، وزيادة في الوزن، وهدوء بعد الرضعة.",
          bodyEn: "Signs he's getting enough: plenty of wet diapers, steady weight gain, and calm after feeds." },
      ],
    },
    {
      id: "nb-2", reviewed: true,
      questionAr: "إزاي أنيّم طفلي بأمان؟",
      questionEn: "How do I put my baby to sleep safely?",
      comments: [
        { id: "nb-2-a", author: "team",
          bodyAr: "على ضهره، وعلى سطح ثابت ومسطّح، وفي سريره الخاص. وابعدي عن السرير المخدات والبطاطين السايبة والألعاب.",
          bodyEn: "On his back, on a firm, flat surface, in his own crib. Keep pillows, loose blankets, and toys out of the crib." },
        { id: "nb-2-b", author: "team",
          bodyAr: "الأفضل ينام في نفس أوضتك في الشهور الأولى، بس في سريره مش في سريرك. ولو نام في حضنك وإنتي تعبانة، رجّعيه سريره أول ما تقدري.",
          bodyEn: "It's best for him to sleep in your room in the first months, but in his own crib, not your bed. If he falls asleep in your arms and you're tired, move him to his crib as soon as you can." },
      ],
    },
    {
      id: "nb-3", reviewed: true,
      questionAr: "طفلي حرارته عالية. أعمل إيه؟",
      questionEn: "My baby has a fever. What should I do?",
      comments: [
        { id: "nb-3-a", author: "team",
          bodyAr: "في أول 3 شهور، أي ارتفاع في الحرارة لازم تكلمي دكتور الأطفال أو تروحي الطوارئ فورًا. متستنيش ومتدّيهوش أي دوا من نفسك.",
          bodyEn: "In the first 3 months, any fever means calling your pediatrician or going to the ER right away. Don't wait, and don't give any medicine on your own." },
        { id: "nb-3-b", author: "team",
          bodyAr: "قبل ما تتصلي، قيسي الحرارة بترمومتر مناسب لسنّه، وجهّزي القراءة ووقت ما بدأت عشان تقوليهم للدكتور.",
          bodyEn: "Before you call, take his temperature with a thermometer suitable for his age, and note the reading and when it started to tell the doctor." },
      ],
    },
  ],

  infant: [
    {
      id: "in-1", reviewed: true,
      questionAr: "إمتى أبدأ أديه أكل غير اللبن؟",
      questionEn: "When can I start solid foods?",
      comments: [
        { id: "in-1-a", author: "team",
          bodyAr: "معظم الأطفال بيبقوا جاهزين حوالي 6 شهور، ودكتور الأطفال هو اللي يأكد الوقت المناسب لطفلك.",
          bodyEn: "Most babies are ready around 6 months, and your pediatrician can confirm the right time for yours." },
        { id: "in-1-b", author: "team",
          bodyAr: "علامات الاستعداد: بيقعد بدعم، ومسيطر على رقبته، وبيبص للأكل. ابدأي بكميات صغيرة وصنف جديد كل مرة، وراقبي أي رد فعل.",
          bodyEn: "Signs of readiness: sits with support, has good neck control, and shows interest in food. Start with small amounts, one new food at a time, and watch for any reaction." },
      ],
    },
    {
      id: "in-2", reviewed: false,
      questionAr: "ينفع أديه عسل عشان الكحة؟",
      questionEn: "Can I give him honey for his cough?",
      comments: [
        { id: "in-2-a", author: "team",
          bodyAr: "لأ، العسل ممنوع قبل سنة، لأنه ممكن يسبب نوع خطير من التسمم عند الرضع.",
          bodyEn: "No. Honey is not safe before age one because it can cause a serious type of poisoning in infants." },
        { id: "in-2-b", author: "team",
          bodyAr: "ولو عنده كحة، كلمي دكتور الأطفال بدل ما تجربي وصفات البيت.",
          bodyEn: "If he has a cough, talk to your pediatrician instead of trying home remedies." },
      ],
    },
    {
      id: "in-3", reviewed: true,
      questionAr: "طفلي بيصحى كتير بالليل. ده طبيعي؟",
      questionEn: "My baby wakes up a lot at night. Is that normal?",
      comments: [
        { id: "in-3-a", author: "team",
          bodyAr: "طبيعي جدًا في السنة الأولى. نوم الرضع بيتكوّن تدريجيًا، وروتين ثابت قبل النوم بيساعد مع الوقت.",
          bodyEn: "Very normal in the first year. Infant sleep develops gradually, and a steady bedtime routine helps over time." },
        { id: "in-3-b", author: "team",
          bodyAr: "لو الصحيان مصحوب بسخونية أو ألم أو رفض للأكل، كلمي الدكتور.",
          bodyEn: "If the waking comes with a fever, pain, or refusing food, talk to the doctor." },
      ],
    },
  ],

  toddler: [
    {
      id: "td-1", reviewed: false,
      questionAr: "طفلي رافض الأكل وبياكل أصناف قليلة. أعمل إيه؟",
      questionEn: "My toddler refuses food and eats very few things. What can I do?",
      comments: [
        { id: "td-1-a", author: "team",
          bodyAr: "ده شائع جدًا في السن ده. كرّري عرض الصنف من غير ضغط أو عقاب، ومرات كتير بيقبله بعد ما يشوفه كذا مرة.",
          bodyEn: "This is very common at this age. Offer the food again without pressure or punishment; kids often accept it after seeing it several times." },
        { id: "td-1-b", author: "team",
          bodyAr: "خليه ياكل معاكم على السفرة، لأن الطفل بيقلّد اللي حواليه. ولو قلقانة من وزنه، اسألي الدكتور.",
          bodyEn: "Let him eat with the family, since kids copy those around them. If you're worried about his weight, ask the doctor." },
      ],
    },
    {
      id: "td-2", reviewed: false,
      questionAr: "إزاي أقلّل وقت الشاشة عند طفلي؟",
      questionEn: "How do I reduce my toddler's screen time?",
      comments: [
        { id: "td-2-a", author: "team",
          bodyAr: "ابدأي بوقت ثابت ومحدد للشاشة، وخليه جزء من الروتين مش مكافأة أو وسيلة تهدية.",
          bodyEn: "Start with a fixed, limited screen time that's part of the routine, not a reward or a way to calm him down." },
        { id: "td-2-b", author: "team",
          bodyAr: "أحسن بديل هو اللعب معاه. حتى 10 دقايق بحاجات من البيت زي الملاعق والصناديق بتفرق.",
          bodyEn: "The best replacement is playing with him. Even 10 minutes with household items like spoons and boxes makes a difference." },
      ],
    },
    {
      id: "td-3", reviewed: false,
      questionAr: "نوبات الغضب والصراخ بتتعبني. أتصرف إزاي؟",
      questionEn: "Tantrums and screaming are exhausting. How do I handle them?",
      comments: [
        { id: "td-3-a", author: "team",
          bodyAr: "ده جزء طبيعي من النمو، لأنه لسه مبيعرفش يعبّر عن مشاعره بالكلام. خليكي هادية وسمّي له اللي حاسس بيه، زي إنك تقولي له إنه زعلان.",
          bodyEn: "This is a normal part of growing up because he can't yet put feelings into words. Stay calm and name what he feels, like telling him he's upset." },
        { id: "td-3-b", author: "team",
          bodyAr: "حطي حدود ثابتة وبسيطة وكرريها بنفس الطريقة كل مرة، ومدحيه لما يهدى.",
          bodyEn: "Set simple, consistent limits, repeat them the same way each time, and praise him when he calms down." },
      ],
    },
  ],

  teen: [
    {
      id: "tn-1", reviewed: false,
      questionAr: "ابني المراهق بقى بيقفل على نفسه ومبيتكلمش. أعمل إيه؟",
      questionEn: "My teenager has become withdrawn and doesn't talk to me. What should I do?",
      comments: [
        { id: "tn-1-a", author: "team",
          bodyAr: "اسمعيه من غير ما تحكمي أو تنصحي على طول، وخلّي الباب مفتوح. ساعات الكلام بيجي وانتو بتعملوا حاجة مع بعض، زي المشي أو العربية.",
          bodyEn: "Listen without judging or jumping to advice, and keep the door open. Talking often happens while you do something together, like walking or driving." },
        { id: "tn-1-b", author: "team",
          bodyAr: "لو لاحظتي حزن أو انعزال مستمر أو تغيّر كبير في نومه وأكله، استشيري أخصائي نفسي.",
          bodyEn: "If you notice lasting sadness, isolation, or big changes in his sleep or eating, consult a mental health professional." },
      ],
    },
    {
      id: "tn-2", reviewed: false,
      questionAr: "المراهق بيسهر وبيصحى متأخر. ده طبيعي؟",
      questionEn: "My teen stays up late and wakes up late. Is that normal?",
      comments: [
        { id: "tn-2-a", author: "team",
          bodyAr: "الساعة البيولوجية بتتأخر عادةً في المراهقة، فالسهر شائع. روتين نوم ثابت وإبعاد الموبايل قبل النوم بساعة بيفرقوا.",
          bodyEn: "The body clock usually shifts later in the teen years, so late nights are common. A steady routine and keeping the phone away an hour before bed help." },
        { id: "tn-2-b", author: "team",
          bodyAr: "اتفقي معاه على مواعيد واضحة بالحوار، لأن الفرض بالقوة بيعمل مقاومة.",
          bodyEn: "Agree on clear times through conversation, because forcing it tends to create resistance." },
      ],
    },
  ],
};