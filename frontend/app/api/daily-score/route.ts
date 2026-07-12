import { NextResponse } from "next/server";
import { getDailyScores, saveDailyScores } from "@/app/lib/store";
import type { DailyScore } from "@/app/lib/types";

export async function GET() {
  const scores = await getDailyScores();
  return NextResponse.json(scores);
}

export async function PATCH(req: Request) {
  const body: DailyScore = await req.json();
  const scores = await getDailyScores();
  const idx = scores.findIndex((s) => s.date === body.date);
  if (idx >= 0) {
    scores[idx] = body;
  } else {
    scores.push(body);
  }
  await saveDailyScores(scores);
  return NextResponse.json(body);
}
