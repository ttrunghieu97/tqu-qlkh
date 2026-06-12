"use client"

import type { ChangeEvent } from "react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FieldShell, FileUploadField, getFieldClassName } from "./form-ui"

export type HuongDanSV = {
  id: string
  tenDeTai: string
  nghiemThuLoai: string
  soTietQuyDoi: string
  soTietDaThucHien: string
  taiLieu: File[] | null
}

interface HuongDanSVFormProps {
  huongDanSV: HuongDanSV
  updateHuongDanSV: (id: string, updatedHuongDanSV: Partial<HuongDanSV>) => void
  errors?: string[]
}

export function HuongDanSVForm({ huongDanSV, updateHuongDanSV, errors = [] }: HuongDanSVFormProps) {
  const hasError = (field: string) => errors.includes(field)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return
    updateHuongDanSV(huongDanSV.id, { taiLieu: [...(huongDanSV.taiLieu || []), ...Array.from(event.target.files)] })
  }

  const removeFile = (index: number) => {
    if (!huongDanSV.taiLieu) return
    const next = huongDanSV.taiLieu.filter((_, itemIndex) => itemIndex !== index)
    updateHuongDanSV(huongDanSV.id, { taiLieu: next.length ? next : null })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FieldShell id={`tenDeTai-${huongDanSV.id}`} label="Tên đề tài">
          <Input
            id={`tenDeTai-${huongDanSV.id}`}
            value={huongDanSV.tenDeTai}
            onChange={(event) => updateHuongDanSV(huongDanSV.id, { tenDeTai: event.target.value })}
            placeholder="Nhập tên đề tài"
            className={getFieldClassName(hasError("tenDeTai"))}
          />
        </FieldShell>

        <FieldShell id={`nghiemThuLoai-${huongDanSV.id}`} label="Nghiệm thu loại">
          <Select
            value={huongDanSV.nghiemThuLoai}
            onValueChange={(value) => updateHuongDanSV(huongDanSV.id, { nghiemThuLoai: value })}
          >
            <SelectTrigger id={`nghiemThuLoai-${huongDanSV.id}`} className={getFieldClassName(hasError("nghiemThuLoai"))}>
              <SelectValue placeholder="Chọn loại nghiệm thu" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="xuatSac">Xuất sắc</SelectItem>
              <SelectItem value="gioi">Giỏi</SelectItem>
              <SelectItem value="kha">Khá</SelectItem>
            </SelectContent>
          </Select>
        </FieldShell>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FieldShell id={`soTietQuyDoi-${huongDanSV.id}`} label="Số tiết quy đổi">
          <Input
            id={`soTietQuyDoi-${huongDanSV.id}`}
            value={huongDanSV.soTietQuyDoi}
            onChange={(event) => updateHuongDanSV(huongDanSV.id, { soTietQuyDoi: event.target.value })}
            placeholder="Nhập số tiết"
            className={getFieldClassName(hasError("soTietQuyDoi"))}
          />
        </FieldShell>

        <FieldShell id={`soTietDaThucHien-${huongDanSV.id}`} label="Số tiết đã thực hiện">
          <Input
            id={`soTietDaThucHien-${huongDanSV.id}`}
            value={huongDanSV.soTietDaThucHien}
            onChange={(event) => updateHuongDanSV(huongDanSV.id, { soTietDaThucHien: event.target.value })}
            placeholder="Nhập số tiết"
            className={getFieldClassName(hasError("soTietDaThucHien"))}
          />
        </FieldShell>
      </div>

      <FileUploadField
        id={`taiLieu-${huongDanSV.id}`}
        files={huongDanSV.taiLieu}
        filePrefix="huongdansv"
        onChange={handleFileChange}
        onRemove={removeFile}
      />
    </div>
  )
}
