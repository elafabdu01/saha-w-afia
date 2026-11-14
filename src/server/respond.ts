import { NextResponse } from "next/server";

export const ok = (data: unknown, status = 200) =>
  NextResponse.json(data, { status });

export const fail = (status: number, error: string, message: string) =>
  NextResponse.json({ error, message }, { status });
