import { z } from "zod";
import {
  DeTaiSchema,
  BaiBaoSchema,
  SachSchema,
  HuongDanSVSchema,
  GiaiThuongSchema,
} from "./schemas";

export type DeTai = z.infer<typeof DeTaiSchema>;
export type BaiBao = z.infer<typeof BaiBaoSchema>;
export type Sach = z.infer<typeof SachSchema>;
export type HuongDanSV = z.infer<typeof HuongDanSVSchema>;
export type GiaiThuong = z.infer<typeof GiaiThuongSchema>;

export interface ResearchConfig {
  collectionName: string;
  listKey: string;
  schema: z.ZodTypeAny;
}

export const researchConfigs: Record<string, ResearchConfig> = {
  "de-tai": {
    collectionName: "deTai",
    listKey: "deTaiList",
    schema: z.array(DeTaiSchema),
  },
  "bai-bao": {
    collectionName: "baiBao",
    listKey: "baiBaoList",
    schema: z.array(BaiBaoSchema),
  },
  sach: {
    collectionName: "sach",
    listKey: "sachList",
    schema: z.array(SachSchema),
  },
  "huong-dan-sv": {
    collectionName: "huongDanSV",
    listKey: "huongDanSVList",
    schema: z.array(HuongDanSVSchema),
  },
  "giai-thuong": {
    collectionName: "giaiThuong",
    listKey: "giaiThuongList",
    schema: z.array(GiaiThuongSchema),
  },
};

export type ResearchType = keyof typeof researchConfigs;
