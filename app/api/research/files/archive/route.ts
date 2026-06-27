import archiver from "archiver";
import { PassThrough, Readable } from "stream";
import { iterateAllR2Files } from "@/lib/storage/r2";
import { logger } from "@/lib/observability/logger";

export const dynamic = "force-dynamic";

function toArchiveName(key: string): string {
  return key
    .replace(/^QLKH\//, "")
    .split("/")
    .filter((segment) => segment && segment !== "." && segment !== "..")
    .join("/");
}

export async function GET() {
  const archive = archiver("zip", { zlib: { level: 9 } });
  const output = new PassThrough();

  archive.on("error", (error) => output.destroy(error));
  archive.pipe(output);

  void (async () => {
    try {
      let count = 0;
      for await (const file of iterateAllR2Files("QLKH/")) {
        const relativePath = toArchiveName(file.key);
        archive.append(file.body, { name: relativePath });
        count++;
      }
      logger.info("download_all_files_started", { fileCount: count });
      await archive.finalize();
    } catch (error) {
      logger.error("download_all_files_failed", error);
      archive.destroy(error instanceof Error ? error : new Error(String(error)));
      output.destroy(error instanceof Error ? error : new Error(String(error)));
    }
  })();

  return new Response(Readable.toWeb(output) as ReadableStream<Uint8Array>, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="QLKH.zip"',
      "Cache-Control": "no-store",
    },
  });
}
