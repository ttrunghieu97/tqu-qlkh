"use client"

import type { ChangeEvent, ReactNode } from "react"
import { useState } from "react"
import { FileText, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export const fieldClassName =
  "mt-2 h-11 border-gray-200 bg-white text-sm text-gray-950 shadow-sm placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-0"

const MAX_FILE_SIZE_MB = 50
const MAX_TOTAL_UPLOAD_SIZE_MB = 500
const MAX_FILES_PER_ITEM = 10
const ALLOWED_EXTENSIONS = ["csv", "doc", "docx", "gif", "jpeg", "jpg", "pdf", "png", "ppt", "pptx", "rar", "txt", "webp", "xls", "xlsx", "zip"]
const ACCEPTED_FILE_TYPES = ALLOWED_EXTENSIONS.map((extension) => `.${extension}`).join(",")
const UPLOAD_HINT = "Hỗ trợ: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, ảnh, CSV/TXT, ZIP/RAR. Mỗi file ≤50MB, tổng ≤500MB, tối đa 10 file/mục."

export function getFieldClassName(hasError: boolean) {
  return cn(fieldClassName, hasError && "border-red-500 focus-visible:ring-red-500")
}

export function FieldShell({
  id,
  label,
  description,
  children,
}: {
  id?: string
  label: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </Label>
      {description ? <p className="text-xs leading-5 text-gray-500">{description}</p> : null}
      {children}
    </div>
  )
}

export function FileUploadField({
  id,
  label = "Tài liệu đính kèm",
  files,
  filePrefix,
  onChange,
  onRemove,
}: {
  id: string
  label?: string
  files: File[] | null
  filePrefix: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove: (index: number) => void
}) {
  const { toast } = useToast()
  const selectedFiles = files || []

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const incomingFiles = Array.from(event.target.files || [])
    const nextFiles = [...selectedFiles, ...incomingFiles]
    const invalidFile = incomingFiles.find((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase() || ""
      return !ALLOWED_EXTENSIONS.includes(extension)
    })
    const emptyFile = incomingFiles.find((file) => file.size <= 0)
    const oversizedFile = incomingFiles.find((file) => file.size > MAX_FILE_SIZE_MB * 1024 * 1024)
    const totalSize = nextFiles.reduce((sum, file) => sum + file.size, 0)

    if (nextFiles.length > MAX_FILES_PER_ITEM) {
      toast({ title: "Không thể upload", description: `Mỗi mục chỉ được chọn tối đa ${MAX_FILES_PER_ITEM} file.`, variant: "destructive" })
      event.target.value = ""
      return
    }
    if (emptyFile) {
      toast({ title: "Không thể upload", description: `File ${emptyFile.name} đang rỗng. Vui lòng chọn file khác.`, variant: "destructive" })
      event.target.value = ""
      return
    }
    if (oversizedFile) {
      toast({ title: "Không thể upload", description: `File ${oversizedFile.name} vượt quá ${MAX_FILE_SIZE_MB}MB.`, variant: "destructive" })
      event.target.value = ""
      return
    }
    if (totalSize > MAX_TOTAL_UPLOAD_SIZE_MB * 1024 * 1024) {
      toast({ title: "Không thể upload", description: `Tổng dung lượng minh chứng vượt quá ${MAX_TOTAL_UPLOAD_SIZE_MB}MB.`, variant: "destructive" })
      event.target.value = ""
      return
    }
    if (invalidFile) {
      const extension = invalidFile.name.split(".").pop()?.toLowerCase() || "unknown"
      toast({ title: "Không thể upload", description: `Định dạng .${extension} không được hỗ trợ. ${UPLOAD_HINT}`, variant: "destructive" })
      event.target.value = ""
      return
    }

    onChange(event)
    event.target.value = ""
  }

  return (
    <FieldShell id={id} label={label} description={UPLOAD_HINT}>
      <Input id={id} type="file" accept={ACCEPTED_FILE_TYPES} onChange={handleChange} className="hidden" multiple />
      <Button
        type="button"
        variant="outline"
        className="h-12 w-full justify-center gap-2 rounded-xl border-dashed border-gray-300 bg-gray-50 text-sm font-medium text-gray-700 shadow-none hover:border-gray-400 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-amber-500"
        onClick={() => document.getElementById(id)?.click()}
      >
        <Upload className="h-4 w-4" />
        Tải minh chứng
      </Button>

      {selectedFiles.length > 0 && (
        <div className="mt-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs font-medium text-gray-500">
            <span>Đã chọn {selectedFiles.length} file</span>
            <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-600">Minh chứng</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {selectedFiles.map((file, index) => {
              const extension = file.name.split(".").pop()
              const displayName = `${filePrefix}${index + 1}.${extension}`

              return (
                <div key={`${file.name}-${index}`} className="group flex min-w-0 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 transition-colors hover:border-gray-300 hover:bg-white">
                  <FileText className="h-4 w-4 shrink-0 text-amber-500" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-gray-900">{displayName}</div>
                    <div className="text-[11px] text-gray-500">{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(index)}
                    className="h-7 w-7 shrink-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span className="sr-only">Xóa tài liệu</span>
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </FieldShell>
  )
}

export function MemberListField({
  members,
  hasError,
  onChange,
}: {
  members: string[]
  hasError: boolean
  onChange: (members: string[]) => void
}) {
  const [raw, setRaw] = useState<string | null>(null)

  const displayValue = raw ?? members.join(", ")

  const commitValue = (value: string) => {
    const list = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    onChange(list.length > 0 ? list : [""])
    setRaw(null)
  }

  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-gray-700">Danh sách thành viên (Ngăn cách bởi dấu phẩy)</Label>
      <Input
        value={displayValue}
        onChange={(event) => {
          setRaw(event.target.value)
        }}
        onBlur={(event) => {
          commitValue(event.target.value)
        }}
        placeholder="Nhập tên thành viên, cách nhau bằng dấu phẩy"
        className={getFieldClassName(hasError)}
      />
    </div>
  )
}
