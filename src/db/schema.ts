import {
  pgTable, pgEnum, serial, text, integer, boolean, timestamp, date,
  jsonb, uuid, primaryKey, index, uniqueIndex, type AnyPgColumn,
} from "drizzle-orm/pg-core";

/* ───────────── Enums ───────────── */
export const foodStatus = pgEnum("food_status", ["allowed", "caution", "avoid"]);
export const contentType = pgEnum("content_type", ["article", "video"]);
export const postType = pgEnum("post_type", ["question", "poll", "tip"]);
export const planType = pgEnum("plan_type", ["sleep", "weaning"]);
export const localeEnum = pgEnum("locale", ["ar", "en"]);
export const lifeStage = pgEnum("life_stage", ["planning", "pregnant", "baby"]);
export const avatarMode = pgEnum("avatar_mode", ["letter", "google", "custom"]);

/* ───────────── 1) Auth (Auth.js + Google فقط) ─────────────*/

export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),                 // اسمها من جوجل
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),               // صورتها من جوجل
});

export const accounts = pgTable("accounts", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),           // دايمًا "google"
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
}, (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })]);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

/* بيانات الأم الإضافية (بتتاخد منها بعد أول تسجيل دخول) */
export const profiles = pgTable("profiles", {
  userId: text("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  nickname: text("nickname"),                 // اسم مستعار للمجتمع
  babyName: text("baby_name"),
  babyBirthDate: date("baby_birth_date"),
    lifeStage: lifeStage("life_stage"),          // null = لسه ما جاوبتش
  pregnancyMonth: integer("pregnancy_month"),
  dueDate: date("due_date"),                   // تقريبي، متحسوب من الشهر
  onboardedAt: timestamp("onboarded_at"),
  preferredLocale: localeEnum("preferred_locale").default("ar").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
    avatarMode: avatarMode("avatar_mode").default("letter").notNull(),
  avatarUrl: text("avatar_url"),             // الصورة اللي الأم رفعتها (Cloudinary)
  suspendedAt: timestamp("suspended_at"),    // لو الحساب موقوف عن النشر
});

/* ───────────── 2) المراحل (جدول مرجعي) ───────────── */
export const stages = pgTable("stages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),      // pre-pregnancy, newborn, infant, toddler
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  minAgeMonths: integer("min_age_months"),    // null = ما قبل الحمل
  maxAgeMonths: integer("max_age_months"),    // null = مفتوحة
  sortOrder: integer("sort_order").notNull(),
});

/* ───────────── 3) الأكل ───────────── */
export const foods = pgTable("foods", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  category: text("category"),                 // فاكهة، لحوم، ألبان...
  isChokingHazard: boolean("is_choking_hazard").default(false).notNull(),
  prepTipAr: text("prep_tip_ar"),
  prepTipEn: text("prep_tip_en"),
});

export const foodAgeRules = pgTable("food_age_rules", {
  id: serial("id").primaryKey(),
  foodId: integer("food_id").notNull().references(() => foods.id, { onDelete: "cascade" }),
  minAgeMonths: integer("min_age_months").notNull(),
  maxAgeMonths: integer("max_age_months"),    // null = لحد ما يكبر
  status: foodStatus("status").notNull(),
  reasonAr: text("reason_ar"),
  reasonEn: text("reason_en"),
}, (t) => [index("food_rules_food_idx").on(t.foodId)]);

/* ───────────── 4) ألعاب التنمية ───────────── */
export const playActivities = pgTable("play_activities", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  minAgeMonths: integer("min_age_months").notNull(),
  maxAgeMonths: integer("max_age_months").notNull(),
  durationMinutes: integer("duration_minutes"),
  materialsAr: jsonb("materials_ar").$type<string[]>().default([]).notNull(),
  materialsEn: jsonb("materials_en").$type<string[]>().default([]).notNull(),
  stepsAr: jsonb("steps_ar").$type<string[]>().notNull(),
  stepsEn: jsonb("steps_en").$type<string[]>().notNull(),
  skillsAr: jsonb("skills_ar").$type<string[]>().default([]).notNull(),
  skillsEn: jsonb("skills_en").$type<string[]>().default([]).notNull(),
  videoUrl: text("video_url"),
  published: boolean("published").default(false).notNull(),
}, (t) => [index("play_age_idx").on(t.minAgeMonths, t.maxAgeMonths)]);

/* ───────────── 5) مقالات وفيديوهات ───────────── */
export const contentItems = pgTable("content_items", {
  id: serial("id").primaryKey(),
  type: contentType("type").notNull(),
  slug: text("slug").notNull().unique(),
  stageId: integer("stage_id").references(() => stages.id),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  summaryAr: text("summary_ar"),
  summaryEn: text("summary_en"),
  bodyAr: text("body_ar"),                    // للمقالات
  bodyEn: text("body_en"),
  videoUrl: text("video_url"),                // للفيديوهات
  minutes: integer("minutes").notNull(),      // وقت القراءة/المشاهدة
  published: boolean("published").default(false).notNull(),
  publishedAt: timestamp("published_at"),
});

/* ───────────── 6) خطط المستخدمة والتنبيهات ─────────────
   جداول النوم والفطام المرجعية (العمر ← الجدول) هتفضل في src/data كـ TypeScript
   عشان تتراجع مع الدكتور. هنا بس اللي الأم بتحفظه. */
export const savedPlans = pgTable("saved_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: planType("type").notNull(),
  input: jsonb("input").$type<Record<string, unknown>>().notNull(),     // العمر، عدد الرضعات...
  schedule: jsonb("schedule").$type<Record<string, unknown>>().notNull(), // الجدول الناتج
  remindersEnabled: boolean("reminders_enabled").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("plans_user_idx").on(t.userId)]);

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ───────────── 7) مجتمع الأمهات ───────────── */
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  minAgeMonths: integer("min_age_months").notNull(),
  maxAgeMonths: integer("max_age_months"),
});

export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: integer("room_id").notNull().references(() => rooms.id),
  authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: postType("type").default("question").notNull(),
  body: text("body").notNull(),
  isAnonymous: boolean("is_anonymous").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("posts_room_idx").on(t.roomId, t.createdAt), index("posts_author_idx").on(t.authorId)]);

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id").references((): AnyPgColumn => comments.id, { onDelete: "cascade" }), // null = تعليق رئيسي
  authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  isAnonymous: boolean("is_anonymous").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("comments_post_idx").on(t.postId),
  index("comments_author_idx").on(t.authorId),
  index("comments_parent_idx").on(t.parentId),
]);

/* "Mom-Tested Tip": أي أم تضغط "جربته وفعلاً نفع"، والبادج يظهر لما العدد يعدي حد معين */
export const commentTips = pgTable("comment_tips", {
  commentId: uuid("comment_id").notNull().references(() => comments.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [primaryKey({ columns: [t.commentId, t.userId] })]);

export const pollOptions = pgTable("poll_options", {
  id: serial("id").primaryKey(),
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

/* PK على (postId, userId) = صوت واحد لكل أم في البول */
export const pollVotes = pgTable("poll_votes", {
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  optionId: integer("option_id").notNull().references(() => pollOptions.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
},(t) => [primaryKey({ columns: [t.postId, t.userId] }), index("votes_option_idx").on(t.optionId)]); 

export const postLikes = pgTable("post_likes", {
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [primaryKey({ columns: [t.postId, t.userId] })]);

export const postSaves = pgTable("post_saves", {
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [primaryKey({ columns: [t.postId, t.userId] }), index("saves_user_idx").on(t.userId)]
);

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterId: text("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetType: text("target_type").notNull(),   // "post" أو "comment"
  targetId: uuid("target_id").notNull(),
  reason: text("reason"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [uniqueIndex("reports_unique").on(t.reporterId, t.targetType, t.targetId)]);