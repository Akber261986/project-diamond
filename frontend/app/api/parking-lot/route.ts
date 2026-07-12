import { NextResponse } from "next/server";
import { getParkingLot, saveParkingLot } from "@/app/lib/store";
import type { ParkingLotItem } from "@/app/lib/types";

export async function GET() {
  const items = await getParkingLot();
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body: ParkingLotItem = await req.json();
  const items = await getParkingLot();
  items.push(body);
  await saveParkingLot(items);
  return NextResponse.json(body, { status: 201 });
}
