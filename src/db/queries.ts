// src/db/queries.ts
import { asc } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./index";
import { stages } from "./schema";

export async function getStages() {
  "use cache";
  cacheLife("days");   // المراحل بتتغير نادرًا
  cacheTag("stages");  // نقدر نمسحها بـ revalidateTag لما نعدل
  return db.select().from(stages).orderBy(asc(stages.sortOrder));
}