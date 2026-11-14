import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "health-beyond-api",
    time: new Date().toISOString(),
  });
}
