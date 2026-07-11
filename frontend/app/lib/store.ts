import { readFile, writeFile } from "fs/promises";
import path from "path";

export interface Task {
  task: string;
  description: string;
  date: string;
  completed: boolean;
}

const KV_KEY = "tasks";
const filePath = path.join(process.cwd(), "data", "tasks.json");

function useKv(): boolean {
  return !!(
    process.env.KV_URL ||
    process.env.KV_REST_API_URL ||
    process.env.KV_REST_API_TOKEN
  );
}

async function getFromKv(): Promise<Task[]> {
  const { kv } = await import("@vercel/kv");
  return (await kv.get<Task[]>(KV_KEY)) ?? [];
}

async function saveToKv(tasks: Task[]): Promise<void> {
  const { kv } = await import("@vercel/kv");
  await kv.set(KV_KEY, tasks);
}

async function getFromFile(): Promise<Task[]> {
  try {
    const data = await readFile(filePath, "utf8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveToFile(tasks: Task[]): Promise<void> {
  await writeFile(filePath, JSON.stringify(tasks, null, 2));
}

export async function getTasks(): Promise<Task[]> {
  if (useKv()) {
    return getFromKv();
  }
  return getFromFile();
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  if (useKv()) {
    await saveToKv(tasks);
  }
  await saveToFile(tasks);
}
