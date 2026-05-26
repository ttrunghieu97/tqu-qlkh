"use client"

import type { ChangeEvent } from "react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { DeTai } from "./user-form"
import { FieldShell, FileUploadField, MemberListField, getFieldClassName } from "./form-ui"

interface DeTaiFormProps {
  deTai: DeTai
  updateDeTai: (id: string, updatedDeTai: Partial<DeTai>) => void
  errors?: string[]
}

export function DeTaiForm({ deTai, updateDeTai, errors = [] }: DeTaiFormProps) {
  const hasError = (field: string) => errors.includes(field)

  const updateThanhVien = (members: string[]) => {
    updateDeTai(deTai.id, { thanhVien: members })
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return
    updateDeTai(deTai.id, { taiLieu: [...(deTai.taiLieu || []), ...Array.from(event.target.files)] })
  }

  const removeFile = (index: number) => {
    if (!deTai.taiLieu) return
    const next = deTai.taiLieu.filter((_, itemIndex) => itemIndex !== index)
    updateDeTai(deTai.id, { taiLieu: next.length ? next : null })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FieldShell id={`tenDeTai-${deTai.id}`} label="Tên đề tài">
          <Input
            id={`tenDeTai-${deTai.id}`}
            value={deTai.tenDeTai}
            onChange={(event) => updateDeTai(deTai.id, { tenDeTai: event.target.value })}
            placeholder="Nhập tên đề tài"
            className={getFieldClassName(hasError("tenDeTai"))}
          />
        </FieldShell>

        <FieldShell id={`loaiDeTai-${deTai.id}`} label="Loại đề tài">
          <Select value={deTai.loaiDeTai} onValueChange={(value) => updateDeTai(deTai.id, { loaiDeTai: value })}>
            <SelectTrigger id={`loaiDeTai-${deTai.id}`} className={getFieldClassName(hasError("loaiDeTai"))}>
              <SelectValue placeholder="Chọn loại đề tài" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="capTruong">Cấp trường</SelectItem>
              <SelectItem value="capTinh">Cấp tỉnh</SelectItem>
            </SelectContent>
          </Select>
        </FieldShell>
      </div>

      <MemberListField
        members={deTai.thanhVien}
        hasError={hasError("thanhVien")}
        onChange={updateThanhVien}
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <FieldShell id={`nghiemThuLoai-${deTai.id}`} label="Nghiệm thu loại">
          <Select value={deTai.nghiemThuLoai} onValueChange={(value) => updateDeTai(deTai.id, { nghiemThuLoai: value })}>
            <SelectTrigger id={`nghiemThuLoai-${deTai.id}`} className={getFieldClassName(hasError("nghiemThuLoai"))}>
              <SelectValue placeholder="Chọn loại" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">A</SelectItem>
              <SelectItem value="B">B</SelectItem>
              <SelectItem value="C">C</SelectItem>
            </SelectContent>
          </Select>
        </FieldShell>

        <FieldShell id={`soTietQuyDoi-${deTai.id}`} label="Số tiết quy đổi">
          <Input
            id={`soTietQuyDoi-${deTai.id}`}
            value={deTai.soTietQuyDoi}
            onChange={(event) => updateDeTai(deTai.id, { soTietQuyDoi: event.target.value })}
            placeholder="Nhập số tiết"
            className={getFieldClassName(hasError("soTietQuyDoi"))}
          />
        </FieldShell>

        <FieldShell id={`soTietDaThucHien-${deTai.id}`} label="Số tiết đã thực hiện">
          <Input
            id={`soTietDaThucHien-${deTai.id}`}
            value={deTai.soTietDaThucHien}
            onChange={(event) => updateDeTai(deTai.id, { soTietDaThucHien: event.target.value })}
            placeholder="Nhập số tiết"
            className={getFieldClassName(hasError("soTietDaThucHien"))}
          />
        </FieldShell>
      </div>

      <FileUploadField
        id={`taiLieu-${deTai.id}`}
        files={deTai.taiLieu}
        filePrefix="detai"
        onChange={handleFileChange}
        onRemove={removeFile}
      />
    </div>
  )
}
