"use client"

import type { ChangeEvent } from "react"

import { Input } from "@/components/ui/input"
import { FieldShell, FileUploadField, getFieldClassName } from "./form-ui"

export type GiaiThuong = {
  id: string
  tenGiaiThuong: string
  taiLieu: File[] | null
}

interface GiaiThuongFormProps {
  giaiThuong: GiaiThuong
  updateGiaiThuong: (id: string, updatedGiaiThuong: Partial<GiaiThuong>) => void
  errors?: string[]
}

export function GiaiThuongForm({ giaiThuong, updateGiaiThuong, errors = [] }: GiaiThuongFormProps) {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return
    updateGiaiThuong(giaiThuong.id, { taiLieu: [...(giaiThuong.taiLieu || []), ...Array.from(event.target.files)] })
  }

  const removeFile = (index: number) => {
    if (!giaiThuong.taiLieu) return
    const next = giaiThuong.taiLieu.filter((_, itemIndex) => itemIndex !== index)
    updateGiaiThuong(giaiThuong.id, { taiLieu: next.length ? next : null })
  }

  return (
    <div className="space-y-6">
      <FieldShell id={`tenGiaiThuong-${giaiThuong.id}`} label="Tên giải thưởng">
        <Input
          id={`tenGiaiThuong-${giaiThuong.id}`}
          value={giaiThuong.tenGiaiThuong}
          onChange={(event) => updateGiaiThuong(giaiThuong.id, { tenGiaiThuong: event.target.value })}
          placeholder="Nhập tên giải thưởng"
          className={getFieldClassName(errors.includes("tenGiaiThuong"))}
        />
      </FieldShell>

      <FileUploadField
        id={`taiLieu-${giaiThuong.id}`}
        files={giaiThuong.taiLieu}
        filePrefix="giaithuong"
        onChange={handleFileChange}
        onRemove={removeFile}
      />
    </div>
  )
}
