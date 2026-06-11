import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, scores, gameHistory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Oyuncu skorunu ve istatistiklerini al veya oluştur
 */
export async function getOrCreateScore(userId: number, username: string) {
  const db = await getDb();
  if (!db) return null;

  const existing = await db
    .select()
    .from(scores)
    .where(eq(scores.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  // Yeni skor kaydı oluştur
  await db.insert(scores).values({
    userId,
    username,
    totalScore: 0,
    gamesPlayed: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
  });

  const result = await db
    .select()
    .from(scores)
    .where(eq(scores.userId, userId))
    .limit(1);

  return result[0] || null;
}

/**
 * Oyun sonucunu kaydet
 */
export async function submitGameResult(
  userId: number,
  username: string,
  club: string,
  guesses: number,
  won: boolean,
  timeTaken: number
) {
  const db = await getDb();
  if (!db) return null;

  // Oyun geçmişine kaydet
  await db.insert(gameHistory).values({
    userId,
    username,
    club,
    guesses,
    won: won ? 1 : 0,
    timeTaken,
  });

  // Skorları güncelle
  const score = await getOrCreateScore(userId, username);
  if (!score) return null;

  let newTotalScore = score.totalScore;
  let newWins = score.wins;
  let newStreak = score.currentStreak;
  let newMaxStreak = score.maxStreak;
  const newGamesPlayed = score.gamesPlayed + 1;

  if (won) {
    newTotalScore += 1;
    newWins += 1;
    newStreak += 1;
    if (newStreak > newMaxStreak) {
      newMaxStreak = newStreak;
    }
  } else {
    newStreak = 0;
  }

  await db
    .update(scores)
    .set({
      totalScore: newTotalScore,
      gamesPlayed: newGamesPlayed,
      wins: newWins,
      currentStreak: newStreak,
      maxStreak: newMaxStreak,
    })
    .where(eq(scores.userId, userId));

  return { newTotalScore, newWins, newStreak, newMaxStreak };
}

/**
 * Global liderlik tablosunu al (top 100)
 */
export async function getLeaderboard(limit = 100) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(scores)
    .orderBy(desc(scores.totalScore))
    .limit(limit);

  return result;
}

/**
 * Oyuncunun oyun geçmişini al
 */
export async function getPlayerGameHistory(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(gameHistory)
    .where(eq(gameHistory.userId, userId))
    .orderBy(desc(gameHistory.createdAt))
    .limit(limit);

  return result;
}

/**
 * Oyuncunun skorlarını al
 */
export async function getPlayerScore(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(scores)
    .where(eq(scores.userId, userId))
    .limit(1);

  return result[0] || null;
}
