export type AvatarModeValue = "letter" | "google" | "custom";

export function resolveAvatar(
  mode: AvatarModeValue | null,
  googleImage: string | null,
  customUrl: string | null,
  size = 96,
): string | null {
  if (mode === "google" && googleImage) {
    return googleImage.replace(/=s\d+(-c)?$/, `=s${size * 2}-c`);
  }
  if (mode === "custom" && customUrl?.startsWith("https://res.cloudinary.com/")) {
    return customUrl.replace("/upload/", `/upload/c_fill,g_face,w_${size * 2},h_${size * 2},f_auto,q_auto/`);
  }
  return null;
}