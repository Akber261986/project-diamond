import { NextResponse } from "next/server";
import { getJournalEntries, saveJournalEntries } from "@/app/lib/store";
import type { JournalEntry } from "@/app/lib/types";

export async function GET() {
  const entries = await getJournalEntries();
  return NextResponse.json(entries);
}

export async function POST(req: Request) {
  const body: JournalEntry = await req.json();
  const entries = await getJournalEntries();
  const idx = entries.findIndex((e) => e.date === body.date);
  if (idx >= 0) {
    entries[idx] = body;
  } else {
    entries.push(body);
  }
  await saveJournalEntries(entries);
  return NextResponse.json(body, { status: 201 });
}
