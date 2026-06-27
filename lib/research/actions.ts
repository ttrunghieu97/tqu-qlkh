"use server";

import { handleResearchForm } from "./submission-service";
import { FormDataSchema } from "./schemas";
import { researchConfigs, type ResearchType } from "./types";

export async function submitForm(formData: FormData) {
  const hoVaTen = formData.get("hoVaTen") as string;
  const khoa = formData.get("khoa") as string;
  const boMon = formData.get("boMon") as string;
  const loaiDuLieu = formData.get("loaiDuLieu") as string;
  const dinhMuc = formData.get("dinhMuc") as string;

  const parsed = FormDataSchema.safeParse({
    hoVaTen, khoa, boMon, dinhMuc, loaiDuLieu,
  });

  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return { success: false, error: `Thiếu thông tin: ${firstError.path.join(".")}` };
  }

  if (!(loaiDuLieu in researchConfigs)) {
    return { success: false, error: "Loại dữ liệu không hợp lệ" };
  }

  try {
    const result = await handleResearchForm(
      formData,
      parsed.data.hoVaTen,
      parsed.data.khoa,
      parsed.data.boMon,
      parsed.data.dinhMuc,
      loaiDuLieu as ResearchType
    );
    return result;
  } catch (error) {
    return {
      success: false,
      error: `Lỗi khi xử lý ${loaiDuLieu}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    };
  }
}
