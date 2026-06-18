import { NextRequest, NextResponse } from "next/server";
import { createPresignedDownloadUrl } from "@/lib/storage/r2";
import { validateR2Key } from "@/lib/storage/paths";
import { logger } from "@/lib/observability/logger";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const params = await context.params;
  const key = params.path.join("/");

  if (!validateR2Key(key)) {
    logger.warn("file_download_rejected", { key });
    return new NextResponse("Bad Request", { status: 400 });
  }

  try {
    const presignedUrl = await createPresignedDownloadUrl(key);
    return NextResponse.redirect(presignedUrl, 302);
  } catch {
    logger.warn("file_download_not_found", { key });
    return new NextResponse("Not Found", { status: 404 });
  }
}
