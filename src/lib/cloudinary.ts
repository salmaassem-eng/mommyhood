/* Dynamic folders: the folder is NOT part of the Public ID (the file name alone is).
   Set true if you ever switch to Fixed folders. */
const FOLDER_IN_PUBLIC_ID = false;

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "vht4tngh";
const EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const IMAGES_PREFIX = "/images/";

/* If Cloudinary renamed a file (e.g. sleep_x7k2), map it here.
   Key = path after /images/ without extension. */
const ALIASES: Record<string, string> = {
  // "essentials/sleep": "sleep_x7k2",
};

function toUrl(publicId: string, width?: number) {
  // c_limit = never upscale. w_ = resize on Cloudinary's CDN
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

/* Four widths only: each width is a separate transformation (the first request per
   width is generated on the fly, then cached on the CDN). */
export function getCloudinarySrcSet(src: string, widths: number[] = [400, 640, 960, 1400]) {
  if (!src.startsWith(IMAGES_PREFIX)) return undefined;
  return widths.map((w) => `${getCloudinaryImageUrl(src, w)} ${w}w`).join(", ");
}