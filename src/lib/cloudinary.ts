
const FOLDER_IN_PUBLIC_ID = false;

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "vht4tngh";
const EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const IMAGES_PREFIX = "/images/";

/* لو ملفين في فولدرين مختلفين ليهم نفس الاسم (زي sleep في guides و essentials)،
   Cloudinary بيضيف حروف عشوائية لاسم التاني (أو بيستبدل الأول).
   اكتبي هنا الـ Public ID الحقيقي من Media Library.
   المفتاح = المسار بعد /images/ من غير .jpg */
const ALIASES: Record<string, string> = {
  "essentials/sleep": "sleep1",
};

function toUrl(publicId: string) {
  return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto/${publicId}`;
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

export function getCloudinaryImageUrl(src: string) {
  if (!src.startsWith(IMAGES_PREFIX)) return src;
  return toUrl(resolvePublicId(src.slice(IMAGES_PREFIX.length)));
}