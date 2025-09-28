import { drizzle } from "drizzle-orm/node-postgres";
import { eq, and, desc } from "drizzle-orm";
import pg from "pg";
import { users, gameProgress, chapterCompletions, type User, type InsertUser, type GameProgress, type InsertGameProgress, type ChapterCompletion, type InsertChapterCompletion } from "@shared/schema";

// Database connection
const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

const db = drizzle(pool);

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Game save/load methods
  saveGame(gameData: InsertGameProgress): Promise<GameProgress>;
  loadGame(userId: number, saveSlot: number): Promise<GameProgress | undefined>;
  getAllSaves(userId: number): Promise<GameProgress[]>;
  deleteGame(userId: number, saveSlot: number): Promise<void>;
  
  // Chapter completion tracking
  completeChapter(completion: InsertChapterCompletion): Promise<ChapterCompletion>;
  getChapterCompletions(gameProgressId: number): Promise<ChapterCompletion[]>;
}

export class PostgreSQLStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async saveGame(gameData: InsertGameProgress): Promise<GameProgress> {
    // Check if a save already exists for this user and slot
    const existingSave = await db.select()
      .from(gameProgress)
      .where(and(eq(gameProgress.userId, gameData.userId), eq(gameProgress.saveSlot, gameData.saveSlot || 1)));

    if (existingSave.length > 0) {
      // Update existing save
      const result = await db.update(gameProgress)
        .set({
          ...gameData,
          updatedAt: new Date()
        })
        .where(and(eq(gameProgress.userId, gameData.userId), eq(gameProgress.saveSlot, gameData.saveSlot || 1)))
        .returning();
      return result[0];
    } else {
      // Create new save
      const result = await db.insert(gameProgress).values(gameData).returning();
      return result[0];
    }
  }

  async loadGame(userId: number, saveSlot: number): Promise<GameProgress | undefined> {
    const result = await db.select()
      .from(gameProgress)
      .where(and(eq(gameProgress.userId, userId), eq(gameProgress.saveSlot, saveSlot)));
    return result[0];
  }

  async getAllSaves(userId: number): Promise<GameProgress[]> {
    const result = await db.select()
      .from(gameProgress)
      .where(eq(gameProgress.userId, userId))
      .orderBy(desc(gameProgress.updatedAt));
    return result;
  }

  async deleteGame(userId: number, saveSlot: number): Promise<void> {
    await db.delete(gameProgress)
      .where(and(eq(gameProgress.userId, userId), eq(gameProgress.saveSlot, saveSlot)));
  }

  async completeChapter(completion: InsertChapterCompletion): Promise<ChapterCompletion> {
    const result = await db.insert(chapterCompletions).values(completion).returning();
    return result[0];
  }

  async getChapterCompletions(gameProgressId: number): Promise<ChapterCompletion[]> {
    const result = await db.select()
      .from(chapterCompletions)
      .where(eq(chapterCompletions.gameProgressId, gameProgressId))
      .orderBy(desc(chapterCompletions.completedAt));
    return result;
  }
}

export const storage = new PostgreSQLStorage();
