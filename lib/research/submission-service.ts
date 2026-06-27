import { z } from "zod";
import { researchConfigs, type ResearchType } from "./types";
import { upsertResearchRecord } from "./repository";
import { deleteDirectoryFromR2Except, headFileInR2, type R2UploadResult } from "../storage/r2";
import { sanitizePathSegment } from "../storage/paths";

interface ResearchItem {
  id: string;
  taiLieuPaths?: R2UploadResult[];
}

function getR2DirectoryPath(
  hoVaTen: string,
  boMon: string,
  loaiDuLieu: string
): string {
  return [
    "QLKH",
    sanitizePathSegment(boMon),
    sanitizePathSegment(hoVaTen),
    sanitizePathSegment(loaiDuLieu),
  ].join("/");
}

async function deleteRemovedFiles(
  hoVaTen: string,
  boMon: string,
  loaiDuLieu: string,
  keepPaths: Set<string>
): Promise<void> {
  const prefix = getR2DirectoryPath(hoVaTen, boMon, loaiDuLieu);
  await deleteDirectoryFromR2Except(prefix, keepPaths);
}

async function saveToMongoDB(
  collectionName: string,
  data: Parameters<typeof upsertResearchRecord>[1]
) {
  const result = await upsertResearchRecord(collectionName, data);

  return result.acknowledged && result.recordId
    ? { success: true, highlightKey: `${collectionName}:${result.recordId}` }
    : { success: false, error: "Khong the luu vao co so du lieu" };
}

function validateList(json: string, schema: z.ZodTypeAny): ResearchItem[] {
  try {
    const parsed = JSON.parse(json);
    return schema.parse(parsed) as ResearchItem[];
  } catch (error) {
    throw new Error(
      `Du lieu khong hop le: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

async function verifyUploadedFiles(itemList: ResearchItem[]): Promise<void> {
  const files = itemList.flatMap((item) => item.taiLieuPaths || []);

  await Promise.all(files.map(async (file) => {
    const metadata = await headFileInR2(file.pathname);
    if (metadata.contentLength !== undefined && metadata.contentLength !== file.size) {
      throw new Error("Kich thuoc file upload khong khop");
    }
  }));
}

export async function handleResearchForm(
  formData: FormData,
  hoVaTen: string,
  khoa: string,
  boMon: string,
  dinhMuc: string,
  loaiDuLieu: ResearchType
) {
  const config = researchConfigs[loaiDuLieu];

  try {
    const listJson = formData.get(config.listKey);

    if (typeof listJson !== "string" || !listJson) {
      return { success: false, error: `Thieu thong tin ${loaiDuLieu}` };
    }

    const itemList = validateList(listJson, config.schema);
    await verifyUploadedFiles(itemList);

    const keepPaths = new Set(
      itemList.flatMap((item) =>
        item.taiLieuPaths?.map((file) => file.pathname) || []
      )
    );
    await deleteRemovedFiles(hoVaTen, boMon, loaiDuLieu, keepPaths);

    return await saveToMongoDB(config.collectionName, {
      hoVaTen,
      khoa,
      boMon,
      dinhMuc,
      [config.listKey]: itemList,
    });
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? `Da xay ra loi khi xu ly ${loaiDuLieu}: ${error.message}`
          : `Da xay ra loi khi xu ly ${loaiDuLieu}`,
    };
  }
}
