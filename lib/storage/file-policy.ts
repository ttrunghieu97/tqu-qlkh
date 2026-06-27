import { env } from "../config/env";
import { ALLOWED_EXTENSIONS, MAX_FILES_PER_ITEM } from "./upload-constants";

const ALLOWED_EXTENSIONS_SET = new Set(ALLOWED_EXTENSIONS);

function megabytesToBytes(value: number): number {
  return value * 1024 * 1024;
}

function getExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() || "";
}

export function validateUploadFile(file: File): void {
  validateUploadDescriptor({
    fileName: file.name,
    size: file.size,
  });
}

export function validateUploadDescriptor({
  fileName,
  size,
}: {
  fileName: string;
  size: number;
}): void {
  const maxFileSizeBytes = megabytesToBytes(env.maxUploadFileSizeMb);
  const extension = getExtension(fileName);

  if (size <= 0) {
    throw new Error("File rong khong duoc chap nhan");
  }

  if (size > maxFileSizeBytes) {
    throw new Error(`File vuot qua gioi han ${env.maxUploadFileSizeMb}MB`);
  }

  if (!ALLOWED_EXTENSIONS_SET.has(extension)) {
    throw new Error(`Dinh dang file .${extension || "unknown"} khong duoc ho tro`);
  }
}

export function validateFileCount(fileCount: number): void {
  if (!Number.isInteger(fileCount) || fileCount < 0 || fileCount > MAX_FILES_PER_ITEM) {
    throw new Error(`So luong file moi muc phai tu 0 den ${MAX_FILES_PER_ITEM}`);
  }
}

export function validateTotalUploadSize(totalBytes: number): void {
  const maxTotalBytes = megabytesToBytes(env.maxTotalUploadSizeMb);

  if (totalBytes > maxTotalBytes) {
    throw new Error(`Tong dung luong upload vuot qua ${env.maxTotalUploadSizeMb}MB`);
  }
}
