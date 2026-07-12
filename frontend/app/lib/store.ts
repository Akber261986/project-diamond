import { readFile, writeFile } from "fs/promises";
import path from "path";
import type { Task, DailyScore, JournalEntry, ParkingLotItem, WeeklyReview } from "./types";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function useKv(): boolean {
  return !!(
    process.env.KV_URL ||
    process.env.KV_REST_API_URL ||
    process.env.KV_REST_API_TOKEN
  );
}

async function kvGet<T>(key: string): Promise<T | null> {
  const { kv } = await import("@vercel/kv");
  return kv.get<T>(key);
}

async function kvSet(key: string, value: unknown): Promise<void> {
  const { kv } = await import("@vercel/kv");
  await kv.set(key, value as JsonValue);
}

function dataPath(filename: string): string {
  return path.join(process.cwd(), "data", filename);
}

async function readJson<T>(filename: string): Promise<T> {
  try {
    const data = await readFile(dataPath(filename), "utf8");
    return JSON.parse(data);
  } catch {
    return [] as unknown as T;
  }
}

async function writeJson(filename: string, data: unknown): Promise<void> {
  await writeFile(dataPath(filename), JSON.stringify(data, null, 2));
}

// ── Tasks ──
export async function getTasks(): Promise<Task[]> {
  if (useKv()) return (await kvGet<Task[]>("tasks")) ?? [];
  return readJson<Task[]>("tasks.json");
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  if (useKv()) await kvSet("tasks", tasks);
  await writeJson("tasks.json", tasks);
}

// ── Daily Scores ──
export async function getDailyScores(): Promise<DailyScore[]> {
  if (useKv()) return (await kvGet<DailyScore[]>("dailyScores")) ?? [];
  return readJson<DailyScore[]>("daily-scores.json");
}

export async function saveDailyScores(scores: DailyScore[]): Promise<void> {
  if (useKv()) await kvSet("dailyScores", scores);
  await writeJson("daily-scores.json", scores);
}

// ── Journal ──
export async function getJournalEntries(): Promise<JournalEntry[]> {
  if (useKv()) return (await kvGet<JournalEntry[]>("journal")) ?? [];
  return readJson<JournalEntry[]>("journal.json");
}

export async function saveJournalEntries(entries: JournalEntry[]): Promise<void> {
  if (useKv()) await kvSet("journal", entries);
  await writeJson("journal.json", entries);
}

// ── Parking Lot ──
export async function getParkingLot(): Promise<ParkingLotItem[]> {
  if (useKv()) return (await kvGet<ParkingLotItem[]>("parkingLot")) ?? [];
  return readJson<ParkingLotItem[]>("parking-lot.json");
}

export async function saveParkingLot(items: ParkingLotItem[]): Promise<void> {
  if (useKv()) await kvSet("parkingLot", items);
  await writeJson("parking-lot.json", items);
}

// ── Weekly Reviews ──
export async function getWeeklyReviews(): Promise<WeeklyReview[]> {
  if (useKv()) return (await kvGet<WeeklyReview[]>("weeklyReviews")) ?? [];
  return readJson<WeeklyReview[]>("weekly-reviews.json");
}

export async function saveWeeklyReviews(reviews: WeeklyReview[]): Promise<void> {
  if (useKv()) await kvSet("weeklyReviews", reviews);
  await writeJson("weekly-reviews.json", reviews);
}
