import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fail } from "@/lib/api/responses";
import { logger } from "@/lib/observability/logger";
import { validateUploadDescriptor } from "@/lib/storage/file-policy";
import { createPresignedUploadUrl, generateR2Path } from "@/lib/storage/r2";
import { FormDataSchema } from "@/lib/research/schemas";

const PresignRequestSchema = z.object({
  hoVaTen: FormDataSchema.shape.hoVaTen,
  boMon: FormDataSchema.shape.boMon,
  loaiDuLieu: FormDataSchema.shape.loaiDuLieu,
  fileName: z.string().min(1),
  contentType: z.string().optional(),
  size: z.number().int().positive(),
  itemIndex: z.number().int().min(0),
  fileIndex: z.number().int().min(0),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = PresignRequestSchema.safeParse(await req.json());

    if (!parsed.success) {
      return fail("Du lieu upload khong hop le", 400);
    }

    validateUploadDescriptor({
      fileName: parsed.data.fileName,
      size: parsed.data.size,
    });

    const key = generateR2Path(
      parsed.data.hoVaTen,
      parsed.data.boMon,
      parsed.data.loaiDuLieu,
      parsed.data.fileName,
      parsed.data.itemIndex,
      parsed.data.fileIndex
    );
    const contentType = parsed.data.contentType || "application/octet-stream";
    const uploadUrl = await createPresignedUploadUrl({ key, contentType });

    return NextResponse.json({
      success: true,
      uploadUrl,
      file: {
        url: `/api/files/${key}`,
        pathname: key,
        size: parsed.data.size,
        uploadedAt: new Date().toISOString(),
      },
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    logger.error("presigned_upload_create_failed", error);

    return fail("Khong the tao upload URL", 500);
  }
}
