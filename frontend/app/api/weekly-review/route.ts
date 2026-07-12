import { NextResponse } from "next/server";
import { getWeeklyReviews, saveWeeklyReviews } from "@/app/lib/store";
import type { WeeklyReview } from "@/app/lib/types";

export async function GET() {
  const reviews = await getWeeklyReviews();
  return NextResponse.json(reviews);
}

export async function POST(req: Request) {
  const body: WeeklyReview = await req.json();
  const reviews = await getWeeklyReviews();
  const idx = reviews.findIndex((r) => r.week === body.week);
  if (idx >= 0) {
    reviews[idx] = body;
  } else {
    reviews.push(body);
  }
  await saveWeeklyReviews(reviews);
  return NextResponse.json(body, { status: 201 });
}
