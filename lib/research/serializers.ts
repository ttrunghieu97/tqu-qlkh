import type { Document, ObjectId } from "mongodb";
import type { ResearchApiData } from "./api-types";

function serializeValue(value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value && typeof value === "object" && "_bsontype" in value) {
    return String(value as ObjectId);
  }

  if (Array.isArray(value)) {
    return value.map(serializeValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, serializeValue(item)])
    );
  }

  return value;
}

function serializeDocuments<T>(documents: Document[], collectionName: string): T[] {
  return documents.map((document) => {
    const serialized = serializeValue(document) as Record<string, unknown>;
    const id = typeof serialized._id === "string" ? serialized._id : "";

    return {
      ...serialized,
      recordKey: `${collectionName}:${id}`,
    } as T;
  });
}

export function serializeResearchData(records: {
  deTai: Document[];
  baiBao: Document[];
  sach: Document[];
  huongDanSV: Document[];
  giaiThuong: Document[];
}): ResearchApiData {
  return {
    Detai: serializeDocuments(records.deTai, "deTai"),
    Baibao: serializeDocuments(records.baiBao, "baiBao"),
    Sach: serializeDocuments(records.sach, "sach"),
    Huongdan: serializeDocuments(records.huongDanSV, "huongDanSV"),
    Giaithuong: serializeDocuments(records.giaiThuong, "giaiThuong"),
  };
}
