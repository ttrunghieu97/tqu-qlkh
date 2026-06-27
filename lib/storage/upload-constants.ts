export const MAX_FILES_PER_ITEM = 10;
export const ALLOWED_EXTENSIONS: string[] = [
  "csv", "doc", "docx", "gif", "jpeg", "jpg", "pdf",
  "png", "ppt", "pptx", "rar", "txt", "webp", "xls", "xlsx", "zip",
];
export const ACCEPTED_FILE_TYPES = ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",");
export const UPLOAD_HINT =
  "Hỗ trợ: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, ảnh, CSV/TXT, ZIP/RAR. Mỗi file ≤50MB, tổng ≤500MB, tối đa 10 file/mục.";
export const DEFAULT_MAX_FILE_SIZE_MB = 50;
export const DEFAULT_MAX_TOTAL_UPLOAD_SIZE_MB = 500;
