import { NextResponse } from "next/server";
import { getDeliveryImageIds } from "@/lib/delivery-images";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ images: getDeliveryImageIds() });
}
