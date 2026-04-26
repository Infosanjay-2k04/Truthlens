import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { campaignsTable } from "./campaigns";

export const bitesTable = pgTable("bites", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => campaignsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body"),
  mediaType: text("media_type").notNull().default("text"),
  mediaUrl: text("media_url"),
  clicks: integer("clicks").notNull().default(0),
  impressions: integer("impressions").notNull().default(0),
  ctr: real("ctr").notNull().default(0),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBiteSchema = createInsertSchema(bitesTable).omit({ id: true, createdAt: true });
export type InsertBite = z.infer<typeof insertBiteSchema>;
export type Bite = typeof bitesTable.$inferSelect;
