"use server";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { auth } from "../../auth";
import { db } from "../../db";
import { profiles, users } from "../../db/schema";
import { resolveAvatar } from "../../lib/avatar-url";

type Result =
  | { ok: true; src?: string }
  | { ok: false; error: "auth" | "invalid" | "setup" | "failed" };

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const KEY = process.env.CLOUDINARY_API_KEY;
const SECRET = process.env.CLOUDINARY_API_SECRET;

const sign = (params: Record<string, string>) =>
  createHash("sha1")
    .update(
      Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join("&") + SECRET,
    )
    .digest("hex");

export async function setAvatarMode(mode: "letter" | "google" | "custom"): Promise<Result> {
  const uid = (await auth())?.user?.id;
  if (!uid) return { ok: false, error: "auth" };
  if (mode !== "letter" && mode !== "google" && mode !== "custom") return { ok: false, error: "invalid" };

  const [r] = await db
    .select({ google: users.image, custom: profiles.avatarUrl })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, uid))
    .limit(1);
  if (mode === "google" && !r?.google) return { ok: false, error: "invalid" };
  if (mode === "custom" && !r?.custom) return { ok: false, error: "invalid" };

  await db
    .insert(profiles)
    .values({ userId: uid, avatarMode: mode })
    .onConflictDoUpdate({ target: profiles.userId, set: { avatarMode: mode } });
  return { ok: true };
}

/** بتستقبل صورة مربعة JPEG صغيرة (الواجهة بتقصّها وتصغّرها قبل الإرسال) */
export async function uploadAvatar(dataUrl: string): Promise<Result> {
  const uid = (await auth())?.user?.id;
  if (!uid) return { ok: false, error: "auth" };
  if (!CLOUD || !KEY || !SECRET) return { ok: false, error: "setup" };
  if (
    typeof dataUrl !== "string" ||
    dataUrl.length > 600_000 ||
    !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(dataUrl)
  ) {
    return { ok: false, error: "invalid" };
  }

  const params: Record<string, string> = {
    asset_folder: "avatars",// المجلد اللي بيتخزّن فيه الصور للتنظيم 
    invalidate: "true",
    overwrite: "true",
    public_id: `avatar-${uid}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const body = new FormData();
  for (const [k, v] of Object.entries(params)) body.append(k, v);
  body.append("file", dataUrl);
  body.append("api_key", KEY);
  body.append("signature", sign(params));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body });
  if (!res.ok) return { ok: false, error: "failed" };
  const json = (await res.json()) as { secure_url?: string };
  if (!json.secure_url?.startsWith(`https://res.cloudinary.com/${CLOUD}/`)) return { ok: false, error: "failed" };

  await db
    .insert(profiles)
    .values({ userId: uid, avatarMode: "custom", avatarUrl: json.secure_url })
    .onConflictDoUpdate({ target: profiles.userId, set: { avatarMode: "custom", avatarUrl: json.secure_url } });

  return { ok: true, src: resolveAvatar("custom", null, json.secure_url) ?? undefined };
}