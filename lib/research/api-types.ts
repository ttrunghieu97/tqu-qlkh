import type {
  BaiBao,
  DeTai,
  GiaiThuong,
  HuongDanSV,
  Sach,
} from "./types";

export interface StoredResearchRecord<TItem> {
  _id?: string;
  recordKey?: string;
  hoVaTen: string;
  khoa: string;
  boMon: string;
  dinhMuc: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export type DeTaiRecord = StoredResearchRecord<DeTai> & { deTaiList: DeTai[] };
export type BaiBaoRecord = StoredResearchRecord<BaiBao> & { baiBaoList: BaiBao[] };
export type SachRecord = StoredResearchRecord<Sach> & { sachList: Sach[] };
export type HuongDanSVRecord = StoredResearchRecord<HuongDanSV> & {
  huongDanSVList: HuongDanSV[];
};
export type GiaiThuongRecord = StoredResearchRecord<GiaiThuong> & {
  giaiThuongList: GiaiThuong[];
};

export interface ResearchApiData {
  Detai: DeTaiRecord[];
  Baibao: BaiBaoRecord[];
  Sach: SachRecord[];
  Huongdan: HuongDanSVRecord[];
  Giaithuong: GiaiThuongRecord[];
}

export interface ResearchApiResponse {
  success: boolean;
  data: ResearchApiData;
}
