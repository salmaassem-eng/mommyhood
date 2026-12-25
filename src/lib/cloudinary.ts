/* Dynamic folders: الفولدر مش جزء من الـ Public ID (اسم الملف لوحده هو الـ Public ID).
   غيّريها true لو غيّرتي لـ Fixed folders. */
const FOLDER_IN_PUBLIC_ID = false;

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "vht4tngh";
const EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const IMAGES_PREFIX = "/images/";

/* لو Cloudinary سمّى ملف باسم مختلف (مثلًا sleep_x7k2)، اكتبي الـ Public ID الحقيقي هنا.
   المفتاح = المسار بعد /images/ من غير الامتداد. صفحة الفحص بتقولك المفتاح الجاهز. */
const ALIASES: Record<string, string> = {
  // "essentials/sleep": "sleep_x7k2",
};

function toUrl(publicId: string, width?: number) {
  const t = width ? `f_auto,q_auto,c_limit,w_${width}` : "f_auto,q_auto";
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${t}/${publicId}`;
}

function resolvePublicId(path: string) {
  const clean = path.replace(/^\/+|\/+$/g, "").replace(EXT, "");
  const alias = ALIASES[clean];
  if (alias) return alias;
  return FOLDER_IN_PUBLIC_ID ? clean : clean.split("/").pop()!;
}

export function getCloudinaryArticleUrl(slug: string, folder = "") {
  const clean = slug.replace(EXT, "");
  const path = folder ? `${folder.replace(/^\/+|\/+$/g, "")}/${clean}` : clean;
  return toUrl(resolvePublicId(path));
}

export function getCloudinaryImageUrl(src: string, width?: number) {
  if (!src.startsWith(IMAGES_PREFIX)) return src;
  return toUrl(resolvePublicId(src.slice(IMAGES_PREFIX.length)), width);
}

export function getCloudinarySrcSet(src: string, widths: number[] = [400, 640, 960, 1400]) {
  if (!src.startsWith(IMAGES_PREFIX)) return undefined;
  return widths.map((w) => `${getCloudinaryImageUrl(src, w)} ${w}w`).join(", ");
}

/* ─── للفحص ─── */
export function getCloudinaryPublicId(src: string) {
  return src.startsWith(IMAGES_PREFIX) ? resolvePublicId(src.slice(IMAGES_PREFIX.length)) : src;
}

/** الصورة الأصلية من غير أي تحويل */
export function getCloudinaryOriginalUrl(src: string) {
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${getCloudinaryPublicId(src)}`;
}

export function getCloudinaryAliasKey(src: string) {
  return src.startsWith(IMAGES_PREFIX) ? src.slice(IMAGES_PREFIX.length).replace(EXT, "") : src;
}