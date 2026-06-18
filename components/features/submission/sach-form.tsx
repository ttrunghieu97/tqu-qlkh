"use client"

import type { ChangeEvent } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FieldShell, FileUploadField, getFieldClassName } from "./form-ui"

export type Sach = {
  id: string
  loaiSach: string
  tenSach: string
  nhaXuatBan: string
  namXuatBan: string
  soTietQuyDoi: string
  soTietDaThucHien: string
  taiLieuNoiBo: boolean
  taiLieu: File[] | null
}

interface SachFormProps {
  sach: Sach
  updateSach: (id: string, updatedSach: Partial<Sach>) => void
  errors?: string[]
}

export function SachForm({ sach, updateSach, errors = [] }: SachFormProps) {
  const hasError = (field: string) => errors.includes(field)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return
    updateSach(sach.id, { taiLieu: [...(sach.taiLieu || []), ...Array.from(event.target.files)] })
  }

  const removeFile = (index: number) => {
    if (!sach.taiLieu) return
    const next = sach.taiLieu.filter((_, itemIndex) => itemIndex !== index)
    updateSach(sach.id, { taiLieu: next.length ? next : null })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FieldShell id={`loaiSach-${sach.id}`} label="Loại sách">
          <Select value={sach.loaiSach} onValueChange={(value) => updateSach(sach.id, { loaiSach: value })}>
            <SelectTrigger id={`loaiSach-${sach.id}`} className={getFieldClassName(hasError("loaiSach"))}>
              <SelectValue placeholder="Chọn loại sách" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sachChuyenKhao">Sách chuyên khảo</SelectItem>
              <SelectItem value="giaoTrinh">Giáo trình</SelectItem>
              <SelectItem value="taiLieuThamKhao">Tài liệu tham khảo</SelectItem>
            </SelectContent>
          </Select>
        </FieldShell>

        <FieldShell id={`tenSach-${sach.id}`} label="Tên sách">
          <Input
            id={`tenSach-${sach.id}`}
            value={sach.tenSach}
            onChange={(event) => updateSach(sach.id, { tenSach: event.target.value })}
            placeholder="Nhập tên sách"
            className={getFieldClassName(hasError("tenSach"))}
          />
        </FieldShell>

        <FieldShell id={`nhaXuatBan-${sach.id}`} label="Nhà xuất bản">
          <Input
            id={`nhaXuatBan-${sach.id}`}
            value={sach.nhaXuatBan}
            onChange={(event) => updateSach(sach.id, { nhaXuatBan: event.target.value })}
            placeholder="Nhập nhà xuất bản"
            className={getFieldClassName(hasError("nhaXuatBan"))}
          />
        </FieldShell>

        <FieldShell id={`namXuatBan-${sach.id}`} label="Năm xuất bản">
          <Input
            id={`namXuatBan-${sach.id}`}
            value={sach.namXuatBan}
            onChange={(event) => updateSach(sach.id, { namXuatBan: event.target.value })}
            placeholder="Nhập năm xuất bản"
            className={getFieldClassName(hasError("namXuatBan"))}
          />
        </FieldShell>

        <FieldShell id={`soTietQuyDoi-${sach.id}`} label="Số tiết quy đổi">
          <Input
            id={`soTietQuyDoi-${sach.id}`}
            value={sach.soTietQuyDoi}
            onChange={(event) => updateSach(sach.id, { soTietQuyDoi: event.target.value })}
            placeholder="Nhập số tiết quy đổi"
            className={getFieldClassName(hasError("soTietQuyDoi"))}
          />
        </FieldShell>

        <FieldShell id={`soTietDaThucHien-${sach.id}`} label="Số tiết đã thực hiện">
          <Input
            id={`soTietDaThucHien-${sach.id}`}
            value={sach.soTietDaThucHien}
            onChange={(event) => updateSach(sach.id, { soTietDaThucHien: event.target.value })}
            placeholder="Nhập số tiết đã thực hiện"
            className={getFieldClassName(hasError("soTietDaThucHien"))}
          />
        </FieldShell>
      </div>

      <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-3">
        <Checkbox
          id={`taiLieuNoiBo-${sach.id}`}
          checked={sach.taiLieuNoiBo}
          onCheckedChange={(checked) => updateSach(sach.id, { taiLieuNoiBo: Boolean(checked) })}
          className="h-5 w-5"
        />
        <Label htmlFor={`taiLieuNoiBo-${sach.id}`} className="cursor-pointer text-sm font-semibold text-slate-900">
          Tài liệu lưu hành nội bộ
        </Label>
      </div>

      <FileUploadField
        id={`taiLieu-${sach.id}`}
        files={sach.taiLieu}
        filePrefix="sach"
        onChange={handleFileChange}
        onRemove={removeFile}
      />
    </div>
  )
}
