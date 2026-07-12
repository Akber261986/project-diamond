import { NextResponse } from "next/server";
import { getTasks, saveTasks } from "@/app/lib/store";
import type { Task } from "@/app/lib/types";

export async function GET() {
  const tasks = await getTasks();
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const body: Task = await req.json();
  const tasks = await getTasks();
  tasks.push(body);
  await saveTasks(tasks);
  return NextResponse.json(body, { status: 201 });
}
