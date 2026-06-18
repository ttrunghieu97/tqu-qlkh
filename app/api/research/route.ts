import { NextRequest, NextResponse } from "next/server";
import { fail } from "@/lib/api/responses";
import { logger } from "@/lib/observability/logger";
import { getResearchData } from "@/lib/research/query-service";

export async function GET(req: NextRequest) {
  try {
    const data = await getResearchData(req.nextUrl.searchParams);

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    logger.error("research_data_fetch_failed", error);

    return fail("Khong the lay du lieu", 500);
  }
}
