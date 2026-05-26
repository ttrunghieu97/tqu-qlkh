import { describe, expect, it } from "vitest";
import { mapResearchApiDataToRows } from "./row-mapper";
import type { ResearchApiData } from "./api-types";

const apiData: ResearchApiData = {
  Detai: [{ recordKey: "deTai:1", khoa: "K1", boMon: "BM1", hoVaTen: "A", dinhMuc: "100", deTaiList: [{ id: "d1", loaiDeTai: "capTruong", tenDeTai: "DT", thanhVien: ["A", "B"], nghiemThuLoai: "kha", soTietQuyDoi: "10", soTietDaThucHien: "8", taiLieuPaths: [] }] }],
  Baibao: [],
  Sach: [],
  Huongdan: [],
  Giaithuong: [],
};

describe("mapResearchApiDataToRows", () => {
  it("maps research API data into stable table rows", () => {
    expect(mapResearchApiDataToRows(apiData)).toEqual([
      expect.objectContaining({
        recordKey: "deTai:1",
        itemKey: "deTai:1:d1",
        khoa: "K1",
        boMon: "BM1",
        hoVaTen: "A",
        ten: "DT",
        loai: "Đề tài",
        thanhVien: "A, B",
      }),
    ]);
  });
});
