import { NextRequest, NextResponse } from "next/server";
import { fail } from "@/lib/api/responses";
import { logger } from "@/lib/observability/logger";
import { getResearchData } from "@/lib/research/query-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    return NextResponse.json(await getResearchData(req.nextUrl.searchParams));
  } catch (error) {
    logger.error("research_data_fetch_failed", error);

    return fail("Khong the lay du lieu", 500);
  }
}
