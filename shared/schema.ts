import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const gameProgress = pgTable("game_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  saveSlot: integer("save_slot").default(1).notNull(),
  characterName: text("character_name").notNull(),
  characterTrope: text("character_trope").notNull(),
  characterAppearance: text("character_appearance").notNull(), // JSON string
  currentChapter: text("current_chapter").notNull(),
  positionX: real("position_x").default(0).notNull(),
  positionY: real("position_y").default(0).notNull(),
  positionZ: real("position_z").default(0).notNull(),
  sanityLevel: integer("sanity_level").default(100).notNull(),
  playerLevel: integer("player_level").default(1).notNull(),
  experience: integer("experience").default(0).notNull(),
  inventory: text("inventory").default("[]").notNull(), // JSON string
  chapterProgress: text("chapter_progress").default("{}").notNull(), // JSON string
  playtimeMinutes: integer("playtime_minutes").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chapterCompletions = pgTable("chapter_completions", {
  id: serial("id").primaryKey(),
  gameProgressId: integer("game_progress_id").references(() => gameProgress.id).notNull(),
  chapterName: text("chapter_name").notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
  sanityAtCompletion: integer("sanity_at_completion").notNull(),
  timeToComplete: integer("time_to_complete").notNull(), // in minutes
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameProgressSchema = createInsertSchema(gameProgress).pick({
  userId: true,
  saveSlot: true,
  characterName: true,
  characterTrope: true,
  characterAppearance: true,
  currentChapter: true,
  positionX: true,
  positionY: true,
  positionZ: true,
  sanityLevel: true,
  playerLevel: true,
  experience: true,
  inventory: true,
  chapterProgress: true,
  playtimeMinutes: true,
});

export const insertChapterCompletionSchema = createInsertSchema(chapterCompletions).pick({
  gameProgressId: true,
  chapterName: true,
  sanityAtCompletion: true,
  timeToComplete: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type GameProgress = typeof gameProgress.$inferSelect;
export type InsertGameProgress = z.infer<typeof insertGameProgressSchema>;
export type ChapterCompletion = typeof chapterCompletions.$inferSelect;
export type InsertChapterCompletion = z.infer<typeof insertChapterCompletionSchema>;
