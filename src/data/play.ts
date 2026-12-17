/* ⚠️ لازم يتراجع مع دكتور أطفال قبل النشر، وبعدها reviewed: true.
   الشاشات: حسب توصيات منظمة الصحة العالمية 2019 (تحت سنة: لا، سنة: مش مُنصح، من سنتين: ساعة بحد أقصى).
   الصور: Cloudinary public IDs بصيغة play/<slug>.jpg وللخطوات <slug>-1.jpg ...
   الفيديو (اختياري): public/videos/play/<slug>.mp4 واكتبي مساره في video. */

export type L = { ar: string; en: string };
const l = (ar: string, en: string): L => ({ ar, en });

export type AgeId = "b0" | "b3" | "b6" | "b12" | "b24";
export type PlayCategory = "toy" | "home" | "create" | "learn" | "move";
export type PlayIconKey =
  | "baby" | "music" | "smile" | "eye" | "hand" | "blocks" | "palette"
  | "pencil" | "book" | "puzzle" | "droplets" | "shapes" | "footprints" | "utensils";

export const AGES: { id: AgeId; color: string; icon: PlayIconKey }[] = [
  { id: "b0", color: "#E88D67", icon: "baby" },
  { id: "b3", color: "#7A9E7E", icon: "smile" },
  { id: "b6", color: "#8FA6D6", icon: "blocks" },
  { id: "b12", color: "#D4A017", icon: "palette" },
  { id: "b24", color: "#4FA8BC", icon: "puzzle" },
];

export const SCREEN_BY_AGE: Record<AgeId, "none" | "avoid" | "limited"> = {
  b0: "none", b3: "none", b6: "none", b12: "avoid", b24: "limited",
};

export type Activity = {
  slug: string;
  age: AgeId;
  category: PlayCategory;
  icon: PlayIconKey;
  minutes: number;
  title: L;
  desc: L;
  materials: L[];
  steps: L[];
  skills: L[];
  safety?: L;
  video?: string;
  reviewed: boolean;
};

const showUnreviewed =
  process.env.NODE_ENV !== "production" || process.env.SHOW_UNREVIEWED_QA === "true";

export const getActivities = () => activities.filter((a) => a.reviewed || showUnreviewed);
export const getActivity = (slug: string) => getActivities().find((a) => a.slug === slug);
export const allActivityParams = () => activities.map((a) => ({ age: a.age, slug: a.slug }));

const activities: Activity[] = [
  /* ───── 0–3 شهور ───── */
  {
    slug: "talk-sing", age: "b0", category: "learn", icon: "music", minutes: 5, reviewed: false,
    title: l("اتكلمي وغنّي له", "Talk and sing to him"),
    desc: l("صوتك وحضنك هما ألعابه المفضلة.", "Your voice and your arms are his favorite toys."),
    materials: [l("صوتك وبس", "Just your voice")],
    steps: [
      l("قرّبي وشك منه على مسافة قريبة.", "Bring your face close to his."),
      l("كلميه وغنّي له بصوت هادي.", "Talk and sing softly."),
      l("استني لحظة وشوفي بيرد إزاي، وكرري.", "Pause, watch how he responds, and repeat."),
    ],
    skills: [l("اللغة", "Language"), l("الارتباط بيكي", "Bonding")],
  },
  {
    slug: "contrast-cards", age: "b0", category: "toy", icon: "eye", minutes: 3, reviewed: false,
    title: l("كروت أبيض وأسود", "Black-and-white cards"),
    desc: l("أشكال بسيطة بتشدّ نظره.", "Simple shapes that catch his eyes."),
    materials: [l("ورق أبيض", "White paper"), l("قلم أسود عريض", "A thick black marker")],
    steps: [
      l("ارسمي أشكال بسيطة (دواير وخطوط) بالأسود على ورق أبيض.", "Draw simple shapes (circles and lines) in black on white paper."),
      l("امسكيها قدام وشه على مسافة قريبة.", "Hold it close in front of his face."),
      l("حرّكيها ببطء يمين وشمال وشوفي عينيه بتتبعها.", "Move it slowly side to side and watch his eyes follow."),
    ],
    skills: [l("النظر والتركيز", "Vision and focus")],
    safety: l("جلسات قصيرة، وسيبيه لو بقى متضايق.", "Keep it short and stop if he gets fussy."),
  },
  {
    slug: "tummy-time", age: "b0", category: "move", icon: "baby", minutes: 5, reviewed: false,
    title: l("وقت البطن", "Tummy time"),
    desc: l("بيقوّي رقبته وضهره.", "Strengthens his neck and back."),
    materials: [l("بطانية على الأرض", "A blanket on the floor"), l("لعبة ملوّنة", "A colorful toy")],
    steps: [
      l("افرشي بطانية على الأرض.", "Spread a blanket on the floor."),
      l("حطيه على بطنه وهو صاحي وإنتي جنبه.", "Place him on his tummy while awake, with you beside him."),
      l("اتكلمي معاه من قدامه وحرّكي اللعبة.", "Talk to him face to face and move the toy."),
    ],
    skills: [l("قوة الرقبة والضهر", "Neck and back strength")],
    safety: l("وهو صاحي وتحت عينك دايمًا، ومتنيّميهوش على بطنه.", "Only while awake and watched; never put him to sleep on his tummy."),
  },
  {
    slug: "soft-rattle", age: "b0", category: "toy", icon: "music", minutes: 3, reviewed: false,
    title: l("خشخيشة ناعمة", "Soft rattle"),
    desc: l("صوت هادي بيلفت انتباهه.", "A gentle sound that grabs his attention."),
    materials: [l("خشخيشة ناعمة مناسبة لسنه", "A soft rattle suited to his age")],
    steps: [
      l("هزّي الخشخيشة بهدوء على جنب، بعيد شوية عن وشه.", "Shake it gently to one side, a little away from his face."),
      l("استني يلف ناحية الصوت.", "Wait for him to turn toward the sound."),
      l("غيّري الجنب وكرري.", "Switch sides and repeat."),
    ],
    skills: [l("السمع", "Hearing"), l("لف الراس", "Turning his head")],
    safety: l("اختاري لعبة من غير أجزاء صغيرة تتفك.", "Choose a toy with no small parts that can come off."),
  },

  /* ───── 3–6 شهور ───── */
  {
    slug: "teether", age: "b3", category: "toy", icon: "smile", minutes: 10, reviewed: false,
    title: l("العضاضة", "The teether"),
    desc: l("بتهدّي لثّته وهو بيمسك ويجرّب.", "Soothes his gums while he grips and explores."),
    materials: [l("عضاضة آمنة مناسبة لسنه", "A safe teether suited to his age")],
    steps: [
      l("اغسلي العضاضة كويس قبل كل استخدام.", "Wash the teether well before every use."),
      l("لو عايزاها باردة، سيبيها في التلاجة مش الفريزر.", "If you want it cool, use the fridge, not the freezer."),
      l("سيبيه يمسكها ويجرّب بنفسه وإنتي جنبه.", "Let him hold and explore it himself while you stay close."),
    ],
    skills: [l("مسك الأشياء", "Gripping"), l("استكشاف بالفم", "Mouth exploring")],
    safety: l("فتّشيها دايمًا وغيّريها لو اتشققت، ومتربطيهاش في رقبته.", "Check it often, replace it if it cracks, and never tie it around his neck."),
  },
  {
    slug: "reach-grab", age: "b3", category: "toy", icon: "hand", minutes: 5, reviewed: false,
    title: l("امسك اللعبة", "Reach and grab"),
    desc: l("بيتعلم إيده توصل لفين.", "He learns where his hands can reach."),
    materials: [l("لعبة خفيفة بتتمسك", "A light toy he can grip")],
    steps: [
      l("قرّبي لعبة خفيفة من إيده.", "Bring a light toy near his hand."),
      l("سيبيه يحاول يمسكها لوحده.", "Let him try to grab it himself."),
      l("افرحي وصقّفي لما يمسكها.", "Cheer and clap when he gets it."),
    ],
    skills: [l("تنسيق العين واليد", "Hand-eye coordination")],
  },
  {
    slug: "mirror", age: "b3", category: "learn", icon: "eye", minutes: 5, reviewed: false,
    title: l("المراية", "The mirror"),
    desc: l("بيشوف نفسه ويبتسم.", "He sees himself and smiles."),
    materials: [l("مراية أطفال غير قابلة للكسر", "An unbreakable baby mirror")],
    steps: [
      l("امسكي المراية قدام وشه.", "Hold the mirror in front of his face."),
      l("قولي له: ده إنت!", "Say: that's you!"),
      l("سيبيه يلمس المراية ويبتسم لنفسه.", "Let him touch it and smile at himself."),
    ],
    skills: [l("التفاعل الاجتماعي", "Social interaction"), l("التعرّف على نفسه", "Self-awareness")],
    safety: l("مراية مخصوصة للأطفال وغير قابلة للكسر.", "Use a mirror made for babies and unbreakable."),
  },
  {
    slug: "tummy-toy", age: "b3", category: "move", icon: "baby", minutes: 5, reviewed: false,
    title: l("لعبة قدام وشه", "A toy in front of him"),
    desc: l("بتشجّعه يرفع راسه.", "Encourages him to lift his head."),
    materials: [l("بطانية", "A blanket"), l("لعبة ملوّنة", "A colorful toy")],
    steps: [
      l("حطيه على بطنه وهو صاحي.", "Place him on his tummy while awake."),
      l("حطي لعبة ملوّنة قدامه.", "Put a colorful toy in front of him."),
      l("حرّكيها ببطء وشجّعيه يرفع راسه.", "Move it slowly and encourage him to lift his head."),
    ],
    skills: [l("قوة الرقبة", "Neck strength")],
    safety: l("وهو صاحي وتحت عينك دايمًا.", "Only while awake and watched."),
  },

  /* ───── 6–12 شهر ───── */
  {
    slug: "peekaboo", age: "b6", category: "learn", icon: "smile", minutes: 5, reviewed: false,
    title: l("كوكو سِتّ", "Peekaboo"),
    desc: l("أحلى ضحكة وفيها تعليم.", "The best giggles, with learning built in."),
    materials: [l("إيديكي أو منديل خفيف", "Your hands or a light cloth")],
    steps: [
      l("غطّي وشك بإيديكي أو بمنديل خفيف.", "Cover your face with your hands or a light cloth."),
      l("اكشفي وشك وقولي: كوكو!", "Reveal your face and say: peekaboo!"),
      l("كرري وسيبيه يشدّ المنديل بنفسه.", "Repeat, and let him pull the cloth himself."),
    ],
    skills: [l("الذاكرة", "Memory"), l("التفاعل", "Social play")],
    safety: l("منديل خفيف وإنتي معاه دايمًا.", "A light cloth, and always stay with him."),
  },
  {
    slug: "stack-cups", age: "b6", category: "home", icon: "blocks", minutes: 10, reviewed: false,
    title: l("تكويم الأكواب", "Stacking cups"),
    desc: l("يبني ويوقّع ويضحك.", "Build, knock down, laugh."),
    materials: [l("أكواب بلاستيك آمنة", "Safe plastic cups")],
    steps: [
      l("ركّبي برج صغير من الأكواب.", "Build a small tower of cups."),
      l("سيبيه يوقّعه ويضحك.", "Let him knock it down and laugh."),
      l("ابني تاني وخلّيه يجرّب يركّب بنفسه.", "Rebuild and let him try stacking himself."),
    ],
    skills: [l("السبب والنتيجة", "Cause and effect"), l("تنسيق اليد", "Hand coordination")],
  },
  {
    slug: "pots-drums", age: "b6", category: "home", icon: "utensils", minutes: 10, reviewed: false,
    title: l("طبل المطبخ", "Kitchen drums"),
    desc: l("حلة ومعلقة وإيقاع.", "A pot, a spoon, and a beat."),
    materials: [l("حلة بلاستيك أو معدن", "A plastic or metal pot"), l("معلقة خشب كبيرة", "A large wooden spoon")],
    steps: [
      l("حطي حلة مقلوبة قدامه.", "Place a pot upside down in front of him."),
      l("سلّميه معلقة خشب كبيرة.", "Hand him a large wooden spoon."),
      l("اضربي إيقاع وخلّيه يقلّدك.", "Tap a rhythm and let him copy you."),
    ],
    skills: [l("الإيقاع", "Rhythm"), l("السمع", "Hearing")],
    safety: l("مفيش أجزاء صغيرة، وإنتي جنبه طول الوقت.", "No small parts, and stay beside him the whole time."),
  },
  {
    slug: "board-books", age: "b6", category: "learn", icon: "book", minutes: 10, reviewed: false,
    title: l("كتب مقوّى", "Board books"),
    desc: l("القراية معاه من بدري.", "Reading together, early."),
    materials: [l("كتاب مقوّى بصور كبيرة", "A board book with big pictures")],
    steps: [
      l("اقعدي بيه في حضنك.", "Sit with him on your lap."),
      l("أشّري على الصور وسمّيها.", "Point to the pictures and name them."),
      l("سيبيه يقلّب الصفحات بنفسه.", "Let him turn the pages himself."),
    ],
    skills: [l("اللغة", "Language"), l("التركيز", "Focus")],
  },

  /* ───── سنة – سنتين ───── */
  {
    slug: "big-crayons", age: "b12", category: "create", icon: "palette", minutes: 10, reviewed: false,
    title: l("خربشة بألوان كبيرة", "Scribbling with big crayons"),
    desc: l("أول رسمة في حياته.", "His very first drawing."),
    materials: [l("ألوان شمع كبيرة قابلة للغسل", "Big washable crayons"), l("ورقة كبيرة", "A large sheet of paper")],
    steps: [
      l("افرشي ورقة كبيرة على الأرض.", "Lay a large sheet of paper on the floor."),
      l("اديه لون وسيبيه يخربش براحته.", "Hand him a crayon and let him scribble freely."),
      l("سمّي الألوان وإنتي بترسمي جنبه.", "Name the colors while you draw beside him."),
    ],
    skills: [l("التحكم في اليد", "Hand control"), l("الألوان", "Colors")],
    safety: l("ألوان آمنة وقابلة للغسل، وإنتي جنبه لأنه ممكن يحطها في بقه.", "Safe, washable crayons, and stay close because he may mouth them."),
  },
  {
    slug: "hide-find", age: "b12", category: "home", icon: "puzzle", minutes: 5, reviewed: false,
    title: l("فين اللعبة؟", "Where's the toy?"),
    desc: l("استغماية بسيطة جدًا.", "A very simple hide-and-seek."),
    materials: [l("لعبة بيحبها", "A toy he loves"), l("قطعة قماش", "A piece of cloth")],
    steps: [
      l("وريه اللعبة وبعدين غطّيها بالقماشة.", "Show him the toy, then cover it with the cloth."),
      l("اسأليه: فين اللعبة؟", "Ask him: where's the toy?"),
      l("افرحي لما يكشفها.", "Celebrate when he uncovers it."),
    ],
    skills: [l("الذاكرة", "Memory"), l("التفكير", "Thinking")],
  },
  {
    slug: "dance-songs", age: "b12", category: "move", icon: "music", minutes: 10, reviewed: false,
    title: l("رقص وغنا", "Dance and sing"),
    desc: l("حركة وإيقاع وضحك.", "Movement, rhythm, and laughter."),
    materials: [l("صوتك أو أغنية من سبيكر", "Your voice or a song from a speaker")],
    steps: [
      l("غنّي أغنية بسيطة وعملي حركات بإيديكي.", "Sing a simple song with hand movements."),
      l("صفّقي وهزّي وخلّيه يقلّدك.", "Clap and sway and let him copy you."),
      l("وقّفي فجأة وكملي تاني.", "Stop suddenly, then start again."),
    ],
    skills: [l("الحركة", "Movement"), l("الإيقاع واللغة", "Rhythm and language")],
  },
  {
    slug: "name-pictures", age: "b12", category: "learn", icon: "book", minutes: 10, reviewed: false,
    title: l("سمّي الصور", "Name the pictures"),
    desc: l("كلمة جديدة كل يوم.", "A new word every day."),
    materials: [l("كتاب صور بسيط", "A simple picture book")],
    steps: [
      l("افتحي كتاب فيه صور واضحة.", "Open a book with clear pictures."),
      l("أشّري على صورة وسمّيها.", "Point to a picture and name it."),
      l("اطلبي منه يشاور على صورة تسمّيها.", "Ask him to point to a picture you name."),
    ],
    skills: [l("اللغة", "Language"), l("الإشارة", "Pointing")],
  },

  /* ───── سنتين – 3 سنين ───── */
  {
    slug: "lines-circles", age: "b24", category: "create", icon: "pencil", minutes: 10, reviewed: false,
    title: l("خطوط ودواير", "Lines and circles"),
    desc: l("الرسم هو بداية الكتابة.", "Drawing is where writing begins."),
    materials: [l("ألوان شمع كبيرة", "Big crayons"), l("ورق", "Paper")],
    steps: [
      l("ارسمي خط وخلّيه يقلّده.", "Draw a line and let him copy it."),
      l("جرّبوا دايرة، وبعدين خطوط متعرجة.", "Try a circle, then wavy lines."),
      l("علّقي رسمته وامدحيه.", "Hang up his drawing and praise him."),
    ],
    skills: [l("التحكم في اليد", "Hand control"), l("تمهيد للكتابة", "Pre-writing")],
  },
  {
    slug: "trace-sand", age: "b24", category: "create", icon: "pencil", minutes: 10, reviewed: false,
    title: l("اكتبي بصباعك", "Write with a finger"),
    desc: l("حروف وخطوط في الدقيق.", "Letters and lines in flour."),
    materials: [l("صينية", "A tray"), l("دقيق أو سميد", "Flour or semolina")],
    steps: [
      l("افرشي طبقة رفيعة من الدقيق في الصينية.", "Spread a thin layer of flour in the tray."),
      l("ارسمي خط أو حرف بصباعك.", "Draw a line or a letter with your finger."),
      l("سيبيه يقلّدك بصباعه.", "Let him copy you with his finger."),
    ],
    skills: [l("تمهيد للكتابة", "Pre-writing"), l("اللمس", "Touch")],
    safety: l("لو في حساسية من القمح استخدمي حاجة تانية، وإنتي جنبه.", "If wheat allergy is a concern, use something else, and stay beside him."),
  },
  {
    slug: "pretend-tea", age: "b24", category: "home", icon: "utensils", minutes: 15, reviewed: false,
    title: l("حفلة شاي", "Tea party"),
    desc: l("خيال وكلام وضحك.", "Imagination, talking, and laughter."),
    materials: [l("أكواب وأطباق بلاستيك", "Plastic cups and plates"), l("دبدوب أو عروسة", "A teddy or doll")],
    steps: [
      l("جهّزي الأكواب والأطباق.", "Set out the cups and plates."),
      l("اعزمي الدبدوب على الشاي.", "Invite the teddy to tea."),
      l("خلّيه يصبّ ويقدّم ويتكلم معاه.", "Let him pour, serve, and chat with it."),
    ],
    skills: [l("الخيال", "Imagination"), l("اللغة", "Language")],
  },
  {
    slug: "simple-puzzle", age: "b24", category: "learn", icon: "puzzle", minutes: 10, reviewed: false,
    title: l("أحجية بسيطة", "A simple puzzle"),
    desc: l("يفكّر ويجرّب ويفرح.", "Think, try, and cheer."),
    materials: [l("أحجية كبيرة من 3 لـ 6 قطع", "A chunky puzzle with 3 to 6 pieces")],
    steps: [
      l("ابدئي بأحجية فيها قطع قليلة.", "Start with a puzzle with few pieces."),
      l("وريه إزاي القطعة بتتركّب.", "Show him how a piece fits."),
      l("سيبيه يجرّب ولو احتاج ساعديه.", "Let him try and help if he needs it."),
    ],
    skills: [l("حلّ المشكلات", "Problem solving"), l("الصبر", "Patience")],
  },
  {
    slug: "sort-colors", age: "b24", category: "learn", icon: "shapes", minutes: 10, reviewed: false,
    title: l("فرز الألوان", "Sorting colors"),
    desc: l("كل لون في طبقه.", "Every color in its own bowl."),
    materials: [l("3 أطباق", "3 bowls"), l("أغراض كبيرة بألوان مختلفة", "Big objects in different colors")],
    steps: [
      l("حطي 3 أطباق قدامه.", "Put 3 bowls in front of him."),
      l("وزّعي الأغراض بين الأطباق حسب اللون.", "Sort the objects into the bowls by color."),
      l("سمّي اللون وإنتي بتفرزي.", "Name each color as you sort."),
    ],
    skills: [l("الألوان", "Colors"), l("المطابقة", "Matching")],
    safety: l("أغراض كبيرة مش صغيرة تتبلع.", "Big objects, not small ones that can be swallowed."),
  },
  {
    slug: "water-play", age: "b24", category: "home", icon: "droplets", minutes: 15, reviewed: false,
    title: l("لعب بالميّه", "Water play"),
    desc: l("صبّ وملّي وفاضي وملان.", "Pour, fill, empty, full."),
    materials: [l("حوض صغير", "A small basin"), l("أكواب وملاعق", "Cups and spoons")],
    steps: [
      l("حطي شوية ميّه في حوض واسع.", "Put a little water in a wide basin."),
      l("اديله أكواب يصبّ منها ويملا.", "Give him cups to pour and fill."),
      l("اتكلموا عن فاضي وملان.", "Talk about empty and full."),
    ],
    skills: [l("مفاهيم القياس", "Measuring concepts"), l("التحكم في اليد", "Hand control")],
    safety: l("ولا لحظة بعيد عنه حوالين الميّه، حتى لو قليلة.", "Never leave him alone near water, even a little."),
  },
];