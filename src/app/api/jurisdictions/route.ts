import { NextResponse } from "next/server";
import { JURISDICTION_CATALOG } from "@/lib/jurisdictions/catalog";

export async function GET() {
  return NextResponse.json({ jurisdictions: JURISDICTION_CATALOG });
}
