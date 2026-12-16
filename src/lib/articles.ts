import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { cacheLife } from "next/cache";
import { getCloudinaryArticleUrl } from "./cloudinary";

const ROOT = path.join(process.cwd(), "content", "articles");
const SAFE = /^[a-z0-9-]+$/;
type Loc = "ar" | "en";

/* في الـ production المقالات اللي reviewed: false مش بتظهر إلا لو SHOW_UNREVIEWED_QA=true */
const showUnreviewed =
  process.env.NODE_ENV !== "production" || process.env.SHOW_UNREVIEWED_QA === "true";

export type Article = {
  stage: string;
  slug: string;
  contentLocale: Loc; // لغة الملف اللي اتقرا فعلًا
  title: string;
  summary: string;
  date: string | null;
  image: string;
  minutes: number;
  reviewed: boolean;
  body: string;
};

async function readDir(stage: string): Promise<string[]> {
  if (!SAFE.test(stage)) return [];
  try {
    return await fs.readdir(path.join(ROOT, stage));
  } catch {
    return [];
  }
}

/** كل مقالات المرحلة (من غير فلتر المراجعة)، بنستخدمها في generateStaticParams */
export async function listArticleSlugs(stage: string): Promise<string[]> {
  const slugs = new Set<string>();
  for (const f of await readDir(stage)) {
    const m = /^([a-z0-9-]+)\.(ar|en)\.md$/.exec(f);
    if (m) slugs.add(m[1]);
  }
  return [...slugs];
}

async function load(stage: string, slug: string, locale: Loc): Promise<Article | null> {
  if (!SAFE.test(stage) || !SAFE.test(slug)) return null;
  const order: Loc[] = locale === "ar" ? ["ar", "en"] : ["en", "ar"];

  for (const loc of order) {
    let raw: string;
    try {
      raw = await fs.readFile(path.join(ROOT, stage, `${slug}.${loc}.md`), "utf8");
    } catch {
      continue;
    }
    const { data, content } = matter(raw);
    const date =
      data.date instanceof Date
        ? data.date.toISOString().slice(0, 10)
        : typeof data.date === "string"
          ? data.date
          : null;
   const words = content.trim().split(/\s+/).filter(Boolean).length;
    const img = typeof data.image === "string" ? data.image.trim() : "";

    const image =
      img.startsWith("https://res.cloudinary.com/")
        ? img
        : img.startsWith("/") && !img.startsWith("//") && !img.includes("..")
          ? img
          : getCloudinaryArticleUrl(slug);
    return {
      stage,
      slug,
      contentLocale: loc,
      title: typeof data.title === "string" ? data.title : slug,
      summary: typeof data.summary === "string" ? data.summary : "",
      date,
      image,
      minutes: Math.max(1, Math.ceil(words / 180)),
      reviewed: data.reviewed === true,
      body: content,
    };
  }
  return null;
}

export async function getArticle(stage: string, slug: string, locale: Loc) {
  "use cache";
  if (process.env.NODE_ENV === "development") {
    cacheLife("seconds");
  } else {
    cacheLife("days");
  }

  const a = await load(stage, slug, locale);
  return a && (a.reviewed || showUnreviewed) ? a : null;
}

export async function listStageArticles(stage: string, locale: Loc): Promise<Article[]> {
  "use cache";
  if (process.env.NODE_ENV === "development") {
    cacheLife("seconds");
  } else {
    cacheLife("days");
  }

  const slugs = await listArticleSlugs(stage);
  const all = await Promise.all(slugs.map((s) => getArticle(stage, s, locale)));
  return all
    .filter((a): a is Article => a !== null)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.title.localeCompare(b.title));
}