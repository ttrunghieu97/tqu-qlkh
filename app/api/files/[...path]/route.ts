import { NextRequest, NextResponse } from "next/server";
import mime from "mime";
import { Readable } from "stream";
import { getFileFromR2 } from "@/lib/storage/r2";
import { validateR2Key } from "@/lib/storage/paths";
import { logger } from "@/lib/observability/logger";

export const dynamic = "force-dynamic";

const INLINE_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/gif",
  "text/plain",
  "audio/mpeg",
  "audio/webm",
  "video/mp4",
  "video/webm",
]);

function encodeContentDispositionFileName(fileName: string): string {
  return fileName.replace(/["\r\n]/g, "_");
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const params = await context.params;
  const key = params.path.join("/");
  const fileName = params.path.at(-1) || "file";

  if (!validateR2Key(key)) {
    logger.warn("file_download_rejected", { key });
    return new NextResponse("Bad Request", { status: 400 });
  }

  try {
    const r2File = await getFileFromR2(key);
    const contentType =
      r2File.contentType !== "application/octet-stream"
        ? r2File.contentType
        : mime.getType(fileName) || "application/octet-stream";
    const dispositionType = INLINE_TYPES.has(contentType) ? "inline" : "attachment";
    const body = Readable.toWeb(r2File.body) as ReadableStream<Uint8Array>;

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `${dispositionType}; filename="${encodeContentDispositionFileName(
          fileName
        )}"`,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    logger.warn("file_download_not_found", { key });
    return new NextResponse("Not Found", { status: 404 });
  }
}
