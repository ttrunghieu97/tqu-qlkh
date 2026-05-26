import { countResearchRecords, findResearchRecords } from "./repository";
import { serializeResearchData } from "./serializers";

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 500;

function parsePositiveInt(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function parseResearchPagination(searchParams: URLSearchParams) {
  const rawLimit = parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT);
  const rawSkip = parsePositiveInt(searchParams.get("skip"), 0);
  const limit = Math.min(Math.max(rawLimit, 1), MAX_LIMIT);
  const skip = Math.max(rawSkip, 0);

  return { limit, skip };
}

export function shouldIncludeResearchTotals(searchParams: URLSearchParams) {
  return searchParams.get("includeTotals") === "true";
}

export async function getResearchData(searchParams: URLSearchParams) {
  const pagination = parseResearchPagination(searchParams);
  const includeTotals = shouldIncludeResearchTotals(searchParams);
  const [records, totals] = await Promise.all([
    findResearchRecords(pagination),
    includeTotals ? countResearchRecords() : Promise.resolve(null),
  ]);

  return {
    success: true,
    data: serializeResearchData(records),
    pagination: {
      ...pagination,
      totals: totals
        ? {
            Detai: totals.deTai,
            Baibao: totals.baiBao,
            Sach: totals.sach,
            Huongdan: totals.huongDanSV,
            Giaithuong: totals.giaiThuong,
          }
        : null,
    },
  };
}
