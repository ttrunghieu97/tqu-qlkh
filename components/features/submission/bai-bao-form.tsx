"use client"

import type { ChangeEvent } from "react"

import { Input } from "@/components/ui/input"
import { FieldShell, FileUploadField, MemberListField, getFieldClassName } from "./form-ui"

export type BaiBao = {
  id: string
  tacGia: string
  tenBaiBao: string
  thanhVien: string[]
  xepHangTapChi: string
  dangTrenTapChi: string
  soTap: string
  soDOI: string
  soTietQuyDoi: string
  soTietDaThucHien: string
  taiLieu: File[] | null
}

interface BaiBaoFormProps {
  baiBao: BaiBao
  updateBaiBao: (id: string, updatedBaiBao: Partial<BaiBao>) => void
  errors?: string[]
}

export function BaiBaoForm({ baiBao, updateBaiBao, errors = [] }: BaiBaoFormProps) {
  const hasError = (field: string) => errors.includes(field)

  const updateThanhVien = (members: string[]) => {
    updateBaiBao(baiBao.id, { thanhVien: members })
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return
    updateBaiBao(baiBao.id, { taiLieu: [...(baiBao.taiLieu || []), ...Array.from(event.target.files)] })
  }

  const removeFile = (index: number) => {
    if (!baiBao.taiLieu) return
    const next = baiBao.taiLieu.filter((_, itemIndex) => itemIndex !== index)
    updateBaiBao(baiBao.id, { taiLieu: next.length ? next : null })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FieldShell id={`tacGia-${baiBao.id}`} label="Tác giả chính">
          <Input
            id={`tacGia-${baiBao.id}`}
            value={baiBao.tacGia}
            onChange={(event) => updateBaiBao(baiBao.id, { tacGia: event.target.value })}
            placeholder="Nhập tên tác giả chính"
            className={getFieldClassName(hasError("tacGia"))}
          />
        </FieldShell>

        <FieldShell id={`tenBaiBao-${baiBao.id}`} label="Tên bài báo">
          <Input
            id={`tenBaiBao-${baiBao.id}`}
            value={baiBao.tenBaiBao}
            onChange={(event) => updateBaiBao(baiBao.id, { tenBaiBao: event.target.value })}
            placeholder="Nhập tên bài báo"
            className={getFieldClassName(hasError("tenBaiBao"))}
          />
        </FieldShell>
      </div>

      <MemberListField
        members={baiBao.thanhVien}
        hasError={hasError("thanhVien")}
        onChange={updateThanhVien}
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FieldShell id={`xepHangTapChi-${baiBao.id}`} label="Xếp hạng tạp chí">
          <Input
            id={`xepHangTapChi-${baiBao.id}`}
            value={baiBao.xepHangTapChi}
            onChange={(event) => updateBaiBao(baiBao.id, { xepHangTapChi: event.target.value })}
            placeholder="Nhập xếp hạng"
            className={getFieldClassName(hasError("xepHangTapChi"))}
          />
        </FieldShell>

        <FieldShell id={`dangTrenTapChi-${baiBao.id}`} label="Đăng trên tạp chí">
          <Input
            id={`dangTrenTapChi-${baiBao.id}`}
            value={baiBao.dangTrenTapChi}
            onChange={(event) => updateBaiBao(baiBao.id, { dangTrenTapChi: event.target.value })}
            placeholder="Nhập tên tạp chí"
            className={getFieldClassName(hasError("dangTrenTapChi"))}
          />
        </FieldShell>

        <FieldShell id={`soTap-${baiBao.id}`} label="Số tập">
          <Input
            id={`soTap-${baiBao.id}`}
            value={baiBao.soTap}
            onChange={(event) => updateBaiBao(baiBao.id, { soTap: event.target.value })}
            placeholder="Nhập số tập"
            className={getFieldClassName(hasError("soTap"))}
          />
        </FieldShell>

        <FieldShell id={`soDOI-${baiBao.id}`} label="DOI">
          <Input
            id={`soDOI-${baiBao.id}`}
            value={baiBao.soDOI}
            onChange={(event) => updateBaiBao(baiBao.id, { soDOI: event.target.value })}
            placeholder="Nhập DOI"
            className={getFieldClassName(hasError("soDOI"))}
          />
        </FieldShell>

        <FieldShell id={`soTietQuyDoi-${baiBao.id}`} label="Số tiết quy đổi">
          <Input
            id={`soTietQuyDoi-${baiBao.id}`}
            value={baiBao.soTietQuyDoi}
            onChange={(event) => updateBaiBao(baiBao.id, { soTietQuyDoi: event.target.value })}
            placeholder="Nhập số tiết"
            className={getFieldClassName(hasError("soTietQuyDoi"))}
          />
        </FieldShell>

        <FieldShell id={`soTietDaThucHien-${baiBao.id}`} label="Số tiết đã thực hiện">
          <Input
            id={`soTietDaThucHien-${baiBao.id}`}
            value={baiBao.soTietDaThucHien}
            onChange={(event) => updateBaiBao(baiBao.id, { soTietDaThucHien: event.target.value })}
            placeholder="Nhập số tiết"
            className={getFieldClassName(hasError("soTietDaThucHien"))}
          />
        </FieldShell>
      </div>

      <FileUploadField
        id={`taiLieu-${baiBao.id}`}
        files={baiBao.taiLieu}
        filePrefix="baibao"
        onChange={handleFileChange}
        onRemove={removeFile}
      />
    </div>
  )
}
