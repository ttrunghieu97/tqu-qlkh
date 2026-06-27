import { NextResponse } from "next/server";

export type ApiSuccess<T> = { success: true } & T;
export type ApiFailure = { success: false; error: string };

export function ok<T extends Record<string, unknown>>(body: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, ...body }, init);
}

export function fail(error: string, status = 500) {
  return NextResponse.json({ success: false, error }, { status });
}
