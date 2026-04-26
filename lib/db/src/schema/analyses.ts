import { pgTable, text, serial, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  videoId: text("video_id").notNull(),
  videoTitle: text("video_title"),
  thumbnailUrl: text("thumbnail_url").notNull(),
  verdict: text("verdict").notNull(),
  confidenceScore: real("confidence_score").notNull(),
  explanation: text("explanation").notNull(),
  signals: text("signals").notNull(),
  analyzedAt: timestamp("analyzed_at").notNull().defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, analyzedAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
