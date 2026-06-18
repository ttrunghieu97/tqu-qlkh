import type { ResearchApiData } from "./api-types";

export interface ResearchRow {
  khoa: string;
  boMon: string;
  hoVaTen: string;
  dinhMuc: string;
  recordKey?: string;
  itemKey?: string;
  ten: string;
  soTietQuyDoi: string;
  soTietDaThucHien: string;
  loai: string;
  thanhVien: string;
  taiLieuPaths?: Array<{
    url: string;
    pathname: string;
    size: number;
    uploadedAt?: string;
    contentType?: string;
    contentDisposition?: string;
  }>;
  loaiDeTai?: string;
  nghiemThu?: string;
  tacGia?: string;
  tapChi?: string;
  xepHang?: string;
  soTap?: string;
  doi?: string;
  loaiSach?: string;
  nhaXuatBan?: string;
  namXuatBan?: string;
  taiLieuNoiBo?: boolean;
}

const formatMembers = (members: string | string[]) => Array.isArray(members) ? members.join(", ") : members;

export function mapResearchApiDataToRows(apiData: ResearchApiData): ResearchRow[] {
  const rows: ResearchRow[] = [];

  apiData.Detai.forEach((item) => item.deTaiList.forEach((detai) => rows.push({
    khoa: item.khoa,
    boMon: item.boMon,
    hoVaTen: item.hoVaTen,
    dinhMuc: item.dinhMuc,
    recordKey: item.recordKey,
    itemKey: item.recordKey ? `${item.recordKey}:${detai.id}` : undefined,
    ten: detai.tenDeTai,
    soTietQuyDoi: detai.soTietQuyDoi,
    soTietDaThucHien: detai.soTietDaThucHien,
    loai: "Đề tài",
    thanhVien: formatMembers(detai.thanhVien),
    taiLieuPaths: detai.taiLieuPaths || [],
    loaiDeTai: detai.loaiDeTai,
    nghiemThu: detai.nghiemThuLoai,
  })));

  apiData.Baibao.forEach((item) => item.baiBaoList.forEach((baibao) => rows.push({
    khoa: item.khoa,
    boMon: item.boMon,
    hoVaTen: item.hoVaTen,
    dinhMuc: item.dinhMuc,
    recordKey: item.recordKey,
    itemKey: item.recordKey ? `${item.recordKey}:${baibao.id}` : undefined,
    ten: baibao.tenBaiBao,
    soTietQuyDoi: baibao.soTietQuyDoi,
    soTietDaThucHien: baibao.soTietDaThucHien,
    loai: "Bài báo",
    thanhVien: formatMembers(baibao.thanhVien),
    taiLieuPaths: baibao.taiLieuPaths || [],
    tacGia: baibao.tacGia,
    tapChi: baibao.dangTrenTapChi,
    xepHang: baibao.xepHangTapChi,
    soTap: baibao.soTap,
    doi: baibao.soDOI,
  })));

  apiData.Sach.forEach((item) => item.sachList.forEach((sach) => rows.push({
    khoa: item.khoa,
    boMon: item.boMon,
    hoVaTen: item.hoVaTen,
    dinhMuc: item.dinhMuc,
    recordKey: item.recordKey,
    itemKey: item.recordKey ? `${item.recordKey}:${sach.id}` : undefined,
    ten: sach.tenSach,
    soTietQuyDoi: sach.soTietQuyDoi,
    soTietDaThucHien: sach.soTietDaThucHien,
    loai: "Sách",
    thanhVien: "",
    taiLieuPaths: sach.taiLieuPaths || [],
    loaiSach: sach.loaiSach,
    nhaXuatBan: sach.nhaXuatBan,
    namXuatBan: sach.namXuatBan,
    taiLieuNoiBo: sach.taiLieuNoiBo,
  })));

  apiData.Huongdan.forEach((item) => item.huongDanSVList.forEach((huongdan) => rows.push({
    khoa: item.khoa,
    boMon: item.boMon,
    hoVaTen: item.hoVaTen,
    dinhMuc: item.dinhMuc,
    recordKey: item.recordKey,
    itemKey: item.recordKey ? `${item.recordKey}:${huongdan.id}` : undefined,
    ten: huongdan.tenDeTai,
    soTietQuyDoi: huongdan.soTietQuyDoi,
    soTietDaThucHien: huongdan.soTietDaThucHien,
    loai: "Hướng dẫn SV",
    thanhVien: "",
    taiLieuPaths: huongdan.taiLieuPaths || [],
    nghiemThu: huongdan.nghiemThuLoai,
  })));

  apiData.Giaithuong.forEach((item) => item.giaiThuongList.forEach((giaithuong) => rows.push({
    khoa: item.khoa,
    boMon: item.boMon,
    hoVaTen: item.hoVaTen,
    dinhMuc: item.dinhMuc,
    recordKey: item.recordKey,
    itemKey: item.recordKey ? `${item.recordKey}:${giaithuong.id}` : undefined,
    ten: giaithuong.tenGiaiThuong,
    soTietQuyDoi: "N/A",
    soTietDaThucHien: "N/A",
    loai: "Giải thưởng",
    thanhVien: "",
    taiLieuPaths: giaithuong.taiLieuPaths || [],
  })));

  return rows.sort((a, b) => {
    if (a.khoa !== b.khoa) return a.khoa.localeCompare(b.khoa);
    if (a.boMon !== b.boMon) return a.boMon.localeCompare(b.boMon);
    return a.hoVaTen.localeCompare(b.hoVaTen);
  });
}
