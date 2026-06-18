import { z } from "zod";

export const LocalUploadResultSchema = z.object({
  url: z.string(),
  pathname: z.string(),
  size: z.number(),
  uploadedAt: z.string().optional(),
});

export const DeTaiSchema = z.object({
  id: z.string(),
  loaiDeTai: z.string().min(1),
  tenDeTai: z.string().min(1),
  thanhVien: z.array(z.string()).min(1),
  nghiemThuLoai: z.string().min(1),
  soTietQuyDoi: z.string().min(1),
  soTietDaThucHien: z.string().min(1),
  taiLieuPaths: z.array(LocalUploadResultSchema).optional(),
});

export const BaiBaoSchema = z.object({
  id: z.string(),
  tacGia: z.string().min(1),
  tenBaiBao: z.string().min(1),
  thanhVien: z.array(z.string()).min(1),
  xepHangTapChi: z.string().min(1),
  dangTrenTapChi: z.string().min(1),
  soTap: z.string().min(1),
  soDOI: z.string().min(1),
  soTietQuyDoi: z.string().min(1),
  soTietDaThucHien: z.string().min(1),
  taiLieuPaths: z.array(LocalUploadResultSchema).optional(),
});

export const SachSchema = z.object({
  id: z.string(),
  loaiSach: z.string().min(1),
  tenSach: z.string().min(1),
  nhaXuatBan: z.string().min(1),
  namXuatBan: z.string().min(1),
  soTietQuyDoi: z.string().min(1),
  soTietDaThucHien: z.string().min(1),
  taiLieuNoiBo: z.boolean(),
  taiLieuPaths: z.array(LocalUploadResultSchema).optional(),
});

export const HuongDanSVSchema = z.object({
  id: z.string(),
  tenDeTai: z.string().min(1),
  nghiemThuLoai: z.string().min(1),
  soTietQuyDoi: z.string().min(1),
  soTietDaThucHien: z.string().min(1),
  taiLieuPaths: z.array(LocalUploadResultSchema).optional(),
});

export const GiaiThuongSchema = z.object({
  id: z.string(),
  tenGiaiThuong: z.string().min(1),
  taiLieuPaths: z.array(LocalUploadResultSchema).optional(),
});

export const FormDataSchema = z.object({
  hoVaTen: z.string().min(2),
  khoa: z.string().min(1),
  boMon: z.string().min(1),
  dinhMuc: z.string().min(1),
  loaiDuLieu: z.enum(["de-tai", "bai-bao", "sach", "huong-dan-sv", "giai-thuong"]),
});
