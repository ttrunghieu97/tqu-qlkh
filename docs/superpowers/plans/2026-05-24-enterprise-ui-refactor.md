# Enterprise UI Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the existing research management UI into a modern enterprise SaaS experience while preserving all functionality and data structures.

**Architecture:** Keep the current Next.js App Router and shadcn/ui foundation. Replace heavy institutional visual styling with a compact app shell, reusable form layout primitives, a real stepper, lighter form cards, and a cleaner data-table workspace. Changes are visual/UX only; no server actions, API shapes, DB models, or submission payloads change.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, TailwindCSS 3, shadcn/ui, lucide-react.

---

## File Structure

- Modify: `app/layout.tsx` — remove global slate background from body/main shell.
- Modify: `app/page.tsx` — replace slate page wrapper and floating buttons with content-first form page container.
- Modify: `app/data/page.tsx` — modernize suspense loading fallback.
- Modify: `components/layout/header.tsx` — compact sticky SaaS header with logo/title/navigation pills.
- Modify: `components/layout/footer.tsx` — compact footer, remove oversized logo/map/social/decorative content.
- Create: `components/features/submission/step-progress.tsx` — reusable stepper for enabled wizard steps.
- Create: `components/features/submission/section-card.tsx` — reusable rounded-xl bordered card shell.
- Modify: `components/features/submission/form-ui.tsx` — lighter shared field/upload/member controls.
- Modify: `components/features/submission/user-form.tsx` — use new stepper/card primitives, update spacing/typography/action bar.
- Modify: `components/features/research-data/research-table.tsx` — modern workspace header, toolbar, loading/empty/table styles.

## Task 1: App Shell Layout

**Files:**
- Modify: `app/layout.tsx`
- Modify: `components/layout/header.tsx`
- Modify: `components/layout/footer.tsx`

- [ ] **Step 1: Replace global slate background in layout**

In `app/layout.tsx`, change body class from:

```tsx
<body className={`${inter.className} bg-slate-200 text-foreground`}>
```

to:

```tsx
<body className={`${inter.className} bg-white text-foreground antialiased`}>
```

Expected: pages inherit white app background.

- [ ] **Step 2: Refactor header to compact sticky navigation**

Replace `components/layout/header.tsx` with:

```tsx
import Image from "next/image"
import Link from "next/link"
import { BookOpen, Database, FileText } from "lucide-react"

const navItems = [
  { href: "/", label: "Nộp hồ sơ", icon: FileText },
  { href: "/data", label: "Xem dữ liệu", icon: Database },
  { href: "/img/huong-dan-su-dung-he-thong-QLKH.pdf", label: "Hướng dẫn", icon: BookOpen, external: true },
]

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <Image src="/img/favicon.png" alt="TTrU Logo" fill sizes="36px" className="object-contain p-1" priority />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-gray-950">QLKH</span>
            <span className="hidden text-xs text-gray-500 sm:block">Quản lý sản phẩm khoa học</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 p-1 shadow-sm">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-gray-600 transition-colors hover:bg-white hover:text-gray-950 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
```

Expected: sticky 64px white header, small logo, nav pills, no oversized banner.

- [ ] **Step 3: Refactor footer to compact utility footer**

Replace `components/layout/footer.tsx` with:

```tsx
import { Mail, MapPin, Phone } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-gray-500 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-medium text-gray-900">Trường Đại học Tân Trào</p>
            <p>Phòng QLKH & Hợp tác QT</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              Km 6, xã Trung Môn, Yên Sơn, Tuyên Quang
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-4 w-4" />
              02073 892 012
            </span>
            <a href="mailto:dhtt@tqu.edu.vn" className="inline-flex items-center gap-1.5 text-gray-700 hover:text-gray-950">
              <Mail className="h-4 w-4" />
              dhtt@tqu.edu.vn
            </a>
          </div>
        </div>
        <p className="text-xs text-gray-400">Designed by Tề Trung Hiếu - ĐH CNTT - K2</p>
      </div>
    </footer>
  )
}
```

Expected: footer height under 120px on desktop; no map/social/oversized logo.

- [ ] **Step 4: Run typecheck**

Run:

```bash
pnpm typecheck
```

Expected: exits 0.

- [ ] **Step 5: Commit if user requested commits**

Only commit if explicitly asked by user. Otherwise skip commit.

## Task 2: Form Page Container and Reusable Primitives

**Files:**
- Modify: `app/page.tsx`
- Create: `components/features/submission/section-card.tsx`
- Create: `components/features/submission/step-progress.tsx`

- [ ] **Step 1: Replace home page wrapper**

Replace `app/page.tsx` with:

```tsx
import { UserForm } from "@/components/features/submission/user-form"

export default function Home() {
  return (
    <div className="bg-white">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 max-w-3xl">
          <p className="text-sm font-medium text-amber-600">Hệ thống quản lý khoa học</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">
            Nộp thông tin sản phẩm khoa học
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500 sm:text-base">
            Cập nhật thông tin cá nhân, công trình nghiên cứu, minh chứng và số tiết thực hiện trong một quy trình thống nhất.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <UserForm />
        </div>
      </section>
    </div>
  )
}
```

Expected: no floating right buttons; clean white page with heading.

- [ ] **Step 2: Create section card primitive**

Create `components/features/submission/section-card.tsx`:

```tsx
import type { ReactNode } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SectionCardProps = {
  title: string
  description?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}

export function SectionCard({ title, description, children, className, action }: SectionCardProps) {
  return (
    <Card className={cn("rounded-xl border-gray-200 bg-white shadow-sm", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 border-b border-gray-100 px-6 py-5">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold tracking-tight text-gray-950">{title}</CardTitle>
          {description ? <p className="text-sm leading-6 text-gray-500">{description}</p> : null}
        </div>
        {action}
      </CardHeader>
      <CardContent className="p-6">{children}</CardContent>
    </Card>
  )
}
```

Expected: reusable, minimal, rounded-xl bordered card.

- [ ] **Step 3: Create stepper primitive**

Create `components/features/submission/step-progress.tsx`:

```tsx
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

type StepProgressProps = {
  labels: string[]
  enabled: boolean[]
  currentStep: number
}

export function StepProgress({ labels, enabled, currentStep }: StepProgressProps) {
  const visibleSteps = labels
    .map((label, index) => ({ label, step: index + 1, enabled: enabled[index] }))
    .filter((item) => item.enabled)

  return (
    <div className="border-b border-gray-200 px-6 py-5">
      <ol className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        {visibleSteps.map((item, visibleIndex) => {
          const isActive = item.step === currentStep
          const isComplete = item.step < currentStep

          return (
            <li key={item.step} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                  isActive && "border-amber-500 bg-amber-500 text-white",
                  isComplete && "border-emerald-500 bg-emerald-500 text-white",
                  !isActive && !isComplete && "border-gray-200 bg-white text-gray-500",
                )}
              >
                {isComplete ? <Check className="h-4 w-4" /> : visibleIndex + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block truncate text-sm font-medium",
                    isActive ? "text-gray-950" : "text-gray-500",
                  )}
                >
                  {item.label}
                </span>
                <span className="block text-xs text-gray-400">Bước {visibleIndex + 1}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
```

Expected: stepper shows only enabled steps, active amber, complete green, upcoming gray.

- [ ] **Step 4: Run typecheck**

Run:

```bash
pnpm typecheck
```

Expected: exits 0.

## Task 3: Shared Form Controls Polish

**Files:**
- Modify: `components/features/submission/form-ui.tsx`

- [ ] **Step 1: Update shared form UI tokens**

Replace `components/features/submission/form-ui.tsx` with:

```tsx
"use client"

import type { ChangeEvent, ReactNode } from "react"
import { FileText, PlusCircle, Trash2, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export const fieldClassName =
  "mt-2 h-11 border-gray-200 bg-white text-sm text-gray-950 shadow-sm placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-0"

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
  const selectedFiles = files || []

  return (
    <FieldShell id={id} label={label}>
      <Input id={id} type="file" onChange={onChange} className="hidden" multiple />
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
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-3 py-2 text-xs font-medium text-gray-500">
            Đã chọn {selectedFiles.length} file
          </div>
          <div className="divide-y divide-gray-100">
            {selectedFiles.map((file, index) => {
              const extension = file.name.split(".").pop()
              const displayName = `${filePrefix}${index + 1}.${extension}`

              return (
                <div key={`${file.name}-${index}`} className="flex items-center gap-3 px-3 py-2">
                  <FileText className="h-4 w-4 shrink-0 text-gray-400" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-gray-900">{displayName}</div>
                    <div className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(index)}
                    className="h-8 w-8 shrink-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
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
  onAdd,
  onRemove,
  onChange,
}: {
  members: string[]
  hasError: boolean
  onAdd: () => void
  onRemove: (index: number) => void
  onChange: (index: number, value: string) => void
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-sm font-medium text-gray-700">Danh sách thành viên</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          className="h-9 gap-2 border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <PlusCircle className="h-4 w-4" />
          Thêm
        </Button>
      </div>

      <div className="space-y-2">
        {members.map((member, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={member}
              onChange={(event) => onChange(index, event.target.value)}
              placeholder={`Thành viên ${index + 1}`}
              className={getFieldClassName(hasError)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemove(index)}
              disabled={members.length <= 1}
              className="h-10 w-10 shrink-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Xóa thành viên</span>
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

Expected: all sub-forms inherit lighter, accessible field styling.

- [ ] **Step 2: Run typecheck**

Run:

```bash
pnpm typecheck
```

Expected: exits 0.

## Task 4: Wizard Layout Refactor

**Files:**
- Modify: `components/features/submission/user-form.tsx`

- [ ] **Step 1: Update imports**

In `components/features/submission/user-form.tsx`, update imports:

- Remove unused icons `Award`, `GraduationCap`, `FileText`, `Beaker` from lucide import.
- Add:

```tsx
import { SectionCard } from "./section-card"
import { StepProgress } from "./step-progress"
```

Expected lucide import:

```tsx
import { Trash2, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
```

- [ ] **Step 2: Replace outer form spacing and progress block**

Inside return, replace:

```tsx
<form onSubmit={form.handleSubmit(handleSubmitAll)} className="space-y-8">
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">
        Bước {visibleIndex} / {totalVisibleSteps}
      </span>
      <span className="text-sm font-medium text-slate-600">
        {STEP_LABELS[currentStep - 1]}
      </span>
    </div>
    <Progress value={progress} className="h-2 bg-slate-100 [&>div]:bg-slate-800" />
  </div>
```

with:

```tsx
<form onSubmit={form.handleSubmit(handleSubmitAll)}>
  <StepProgress labels={STEP_LABELS} enabled={stepEnabled} currentStep={currentStep} />
  <div className="space-y-8 p-6">
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-gray-500">
          Bước {visibleIndex} / {totalVisibleSteps}
        </span>
        <span className="truncate text-sm font-medium text-gray-900">
          {STEP_LABELS[currentStep - 1]}
        </span>
      </div>
      <Progress value={progress} className="h-1.5 bg-gray-100 [&>div]:bg-amber-500" />
    </div>
```

Then before `</form>`, ensure the new `<div className="space-y-8 p-6">` is closed after the action bar.

Expected: stepper at top of form card; inner content has consistent 24px padding.

- [ ] **Step 3: Replace step 1 card with SectionCard**

Replace the `currentStep === 1` `<Card ...>` block with:

```tsx
{currentStep === 1 && (
  <SectionCard
    title="Thông tin cá nhân"
    description="Thông tin định danh và số lượng sản phẩm khoa học cần kê khai."
  >
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div>
        <Label htmlFor="hoVaTen" className="text-sm font-medium text-gray-700">
          Họ và tên
        </Label>
        <Input
          id="hoVaTen"
          {...registerWithClear("hoVaTen")}
          placeholder="Nhập họ và tên"
          className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.hoVaTen && "border-red-500 focus-visible:ring-red-500")}
        />
      </div>

      <div>
        <Label htmlFor="khoa" className="text-sm font-medium text-gray-700">
          Khoa / Trung tâm
        </Label>
        <Select onValueChange={handleKhoaChange} value={form.watch("khoa")}>
          <SelectTrigger id="khoa" className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.khoa && "border-red-500 focus-visible:ring-red-500")}>
            <SelectValue placeholder="Chọn khoa" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Khoa Sư Phạm">Khoa Sư Phạm</SelectItem>
            <SelectItem value="Khoa Văn hóa - Du lịch">Khoa Văn hóa - Du lịch</SelectItem>
            <SelectItem value="Khoa Y - Dược">Khoa Y - Dược</SelectItem>
            <SelectItem value="Khoa Chính trị và TLGD">Khoa Chính trị và TLGD</SelectItem>
            <SelectItem value="Khoa Kinh tế & Quản trị KD">Khoa Kinh tế & Quản trị KD</SelectItem>
            <SelectItem value="Khoa Nông - Lâm - Ngư nghiệp">Khoa Nông - Lâm - Ngư nghiệp</SelectItem>
            <SelectItem value="Trung tâm Thể dục - Thể thao">Trung tâm Thể dục - Thể thao</SelectItem>
            <SelectItem value="Trung tâm Tin học - Ngoại ngữ, Thư viện và Phát triển nghề nghiệp">Trung tâm Tin học - Ngoại ngữ, Thư viện và Phát triển nghề nghiệp</SelectItem>
            <SelectItem value="Trung tâm thực nghiệm và chuyển giao công nghệ">Trung tâm thực nghiệm và chuyển giao công nghệ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="boMon" className="text-sm font-medium text-gray-700">
          Bộ môn
        </Label>
        <Select
          onValueChange={(value) => {
            form.clearErrors("boMon")
            form.setValue("boMon", value)
          }}
          value={form.watch("boMon")}
          disabled={!form.watch("khoa")}
        >
          <SelectTrigger id="boMon" className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.boMon && "border-red-500 focus-visible:ring-red-500")}>
            <SelectValue placeholder={form.watch("khoa") ? "Chọn bộ môn" : "Vui lòng chọn khoa trước"} />
          </SelectTrigger>
          <SelectContent>
            {boMonOptions.map((boMon) => (
              <SelectItem key={boMon} value={boMon}>
                {boMon}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>

    <div className="mt-6">
      <Label htmlFor="dinhMuc" className="text-sm font-medium text-gray-700">
        Định mức lao động của giảng viên
      </Label>
      <p className="mt-1 max-w-4xl text-sm leading-6 text-gray-500">
        Nhập số giờ định mức sau khi đã tính theo chức danh, thời gian công tác và các khoản giảm trừ.
      </p>
      <Input
        id="dinhMuc"
        {...registerWithClear("dinhMuc")}
        placeholder="Nhập định mức lao động"
        className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.dinhMuc && "border-red-500 focus-visible:ring-red-500")}
      />
    </div>

    <div className="mt-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-950">Số lượng từng loại</h3>
          <p className="mt-1 text-sm text-gray-500">Chọn từ 0 đến 10 mục cho mỗi nhóm sản phẩm.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {([
          ["Đề tài", soLuongDeTai, setSoLuongDeTai] as const,
          ["Bài báo", soLuongBaiBao, setSoLuongBaiBao] as const,
          ["Sách/Giáo trình", soLuongSach, setSoLuongSach] as const,
          ["Hướng dẫn SV", soLuongHuongDanSV, setSoLuongHuongDanSV] as const,
          ["Giải thưởng", soLuongGiaiThuong, setSoLuongGiaiThuong] as const,
        ]).map(([label, value, setter]) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-gray-50 p-3">
            <Label className="text-sm font-medium text-gray-700">{label}</Label>
            <div className="mt-2 flex h-10 items-center overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm focus-within:ring-2 focus-within:ring-amber-500">
              <button
                type="button"
                onClick={() => setter(Math.max(0, value - 1))}
                className="h-full px-3 text-lg font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                −
              </button>
              <input
                type="number"
                min={0}
                max={10}
                value={value}
                onChange={(e) => setter(Number(e.target.value))}
                className="hide-spinner h-full min-w-0 flex-1 border-x border-gray-200 text-center text-sm font-semibold text-gray-950 outline-none"
              />
              <button
                type="button"
                onClick={() => setter(Math.min(10, value + 1))}
                className="h-full px-3 text-lg font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </SectionCard>
)}
```

Expected: same fields/state, lighter layout, responsive grid.

- [ ] **Step 4: Replace repeated item card classes**

For steps 2-6, keep existing maps and sub-forms but replace each item `Card` and card header pattern with this shape:

```tsx
<Card key={item.id} className={`relative overflow-hidden rounded-xl border shadow-sm transition-colors ${invalidItems[item.id] ? "border-red-200 bg-red-50/40" : "border-gray-200 bg-white"}`}>
  <div className={`flex items-center justify-between border-b px-5 py-3 ${invalidItems[item.id] ? "border-red-100 bg-red-50" : "border-gray-100 bg-gray-50"}`}>
    <div className="flex items-center gap-2">
      <span className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold ${invalidItems[item.id] ? "bg-red-100 text-red-700" : "bg-white text-gray-700 ring-1 ring-gray-200"}`}>
        {index + 1}
      </span>
      <h3 className={`text-sm font-semibold ${invalidItems[item.id] ? "text-red-700" : "text-gray-950"}`}>[ITEM LABEL]</h3>
    </div>
    {[list].length > 1 && (
      <Button type="button" variant="ghost" size="icon" onClick={() => removeFn(item.id)} className="h-8 w-8 text-gray-400 hover:bg-red-50 hover:text-red-600">
        <Trash2 className="h-4 w-4" />
      </Button>
    )}
  </div>
  <CardContent className="p-5">
    <SubForm ... />
  </CardContent>
</Card>
```

Apply exact substitutions per step:
- Step 2: `item` = `deTai`, `[ITEM LABEL]` = `Đề tài`, list = `deTaiList`, removeFn = `removeDeTai`, subform = `DeTaiForm`.
- Step 3: `item` = `baiBao`, `[ITEM LABEL]` = `Bài báo`, list = `baiBaoList`, removeFn = `removeBaiBao`, subform = `BaiBaoForm`.
- Step 4: `item` = `sach`, `[ITEM LABEL]` = `Sách/Giáo trình`, list = `sachList`, removeFn = `removeSach`, subform = `SachForm`.
- Step 5: `item` = `huongDanSV`, `[ITEM LABEL]` = `Hướng dẫn SV`, list = `huongDanSVList`, removeFn = `removeHuongDanSV`, subform = `HuongDanSVForm`.
- Step 6: `item` = `giaiThuong`, `[ITEM LABEL]` = `Giải thưởng`, list = `giaiThuongList`, removeFn = `removeGiaiThuong`, subform = `GiaiThuongForm`.

Expected: item cards are visually consistent and less heavy.

- [ ] **Step 5: Update step headings**

For each step 2-6 wrapper, replace `h2` class:

```tsx
<h2 className="text-xl font-bold text-slate-950 tracking-tight uppercase">...</h2>
```

with:

```tsx
<div>
  <h2 className="text-lg font-semibold tracking-tight text-gray-950">...</h2>
  <p className="mt-1 text-sm text-gray-500">Điền thông tin chi tiết cho từng mục đã khai báo.</p>
</div>
```

Expected: no uppercase heavy headers.

- [ ] **Step 6: Update action bar**

Replace action bar classes:

```tsx
<div className="flex items-center justify-between pt-4 border-t">
```

with:

```tsx
<div className="flex items-center justify-between border-t border-gray-200 pt-6">
```

Update back button class:

```tsx
className="flex items-center gap-2 border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
```

Update next button class:

```tsx
className="flex items-center gap-2 bg-gray-900 text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500"
```

Update save button class:

```tsx
className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500"
```

Update submitting button class:

```tsx
className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm"
```

Expected: primary actions gray-900, compact, accessible focus ring.

- [ ] **Step 7: Remove unused Progress import if no longer needed**

Keep `Progress` only if the thin progress bar remains. If the thin progress bar is removed during implementation, remove:

```tsx
import { Progress } from "@/components/ui/progress"
```

Expected: no unused imports.

- [ ] **Step 8: Run lint and typecheck**

Run:

```bash
pnpm lint && pnpm typecheck
```

Expected: both exit 0.

## Task 5: Data Page and Table Workspace Refactor

**Files:**
- Modify: `app/data/page.tsx`
- Modify: `components/features/research-data/research-table.tsx`

- [ ] **Step 1: Modernize Suspense fallback**

Replace fallback in `app/data/page.tsx` with:

```tsx
<div className="flex min-h-[60vh] items-center justify-center bg-white">
  <div className="text-center">
    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-gray-900" />
    <h3 className="text-sm font-semibold text-gray-950">Đang tải dữ liệu</h3>
    <p className="mt-1 text-sm text-gray-500">Vui lòng chờ trong giây lát...</p>
  </div>
</div>
```

Expected: no heavy loading card.

- [ ] **Step 2: Update table helper hover classes**

In `research-table.tsx`, replace:

```tsx
return `${isHovered ? "bg-blue-100/70" : "bg-white"} ${baseCellStateClass}`
```

with:

```tsx
return `${isHovered ? "bg-amber-50/60" : "bg-white"} ${baseCellStateClass}`
```

Expected: hover uses amber accent, not blue.

- [ ] **Step 3: Modernize internal loading state**

Replace `if (loading) return (...)` block with:

```tsx
if (loading) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-white">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-gray-900" />
        <h3 className="text-sm font-semibold text-gray-950">Đang tải dữ liệu</h3>
        <p className="mt-1 text-sm text-gray-500">Vui lòng chờ trong giây lát...</p>
      </div>
    </div>
  )
}
```

Expected: consistent loading UI.

- [ ] **Step 4: Replace table page wrapper and toolbar**

Replace return wrapper start from:

```tsx
return (
  <div className="min-h-screen bg-slate-200">
    <div className="container mx-auto p-4 sm:p-6 max-w-full">
      {/* Home Link / Back to Form */}


      {/* Search and Filter Section */}
      <div className="mb-6 p-3 bg-white rounded-xl border border-slate-400 shadow-md">
        <div className="grid grid-cols-10 gap-3">
```

with:

```tsx
return (
  <div className="bg-white">
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-amber-600">Dữ liệu nghiên cứu</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">
            Danh sách sản phẩm khoa học
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            Tra cứu, lọc và xuất dữ liệu kê khai theo khoa, bộ môn và giảng viên.
          </p>
        </div>
        <div className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-500">
          {filteredData.length} / {data.length} bản ghi
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
```

Then update grid column classes:
- search wrapper: `className="relative lg:col-span-4"`
- khoa wrapper: `className="lg:col-span-3"`
- boMon wrapper: `className="lg:col-span-3"`
- clear button: add `className="bg-gray-900 text-white shadow-sm transition-colors hover:bg-gray-800 lg:col-span-2"`

Expected: responsive toolbar with header and stats.

- [ ] **Step 5: Update input/select classes in toolbar**

Search input class:

```tsx
className="pl-10 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 text-gray-950"
```

Select trigger classes:

```tsx
className="border-gray-200 text-gray-950 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500"
```

Expected: lighter controls, amber focus ring.

- [ ] **Step 6: Update table wrapper and header classes**

Replace table wrapper:

```tsx
<div className="overflow-x-auto bg-white rounded-xl border border-slate-400 shadow-md p-4">
  <Table className="text-base border-collapse">
    <TableHeader className="bg-slate-200/80">
      <TableRow className="border-slate-400">
```

with:

```tsx
<div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
  <div className="overflow-x-auto">
    <Table className="text-sm">
      <TableHeader className="bg-gray-50">
        <TableRow className="border-gray-200">
```

At the end of table wrapper, add one extra `</div>` to close the inner overflow div.

Expected: table in rounded shell with horizontal scroll.

- [ ] **Step 7: Replace table head border/color classes**

For all `TableHead` elements, replace `border border-slate-400 ... text-black` with:

```tsx
border-r border-gray-200 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600
```

Keep existing width classes.

Expected: compact SaaS table header.

- [ ] **Step 8: Replace table row/cell border/color classes**

For `TableRow`, replace:

```tsx
className={`${isHighlighted ? "animate-highlight border-slate-500" : "border-slate-400 hover:bg-blue-100/70"} transition-colors duration-150`}
```

with:

```tsx
className={`${isHighlighted ? "animate-highlight" : "hover:bg-amber-50/60"} border-gray-100 transition-colors duration-150`}
```

For `TableCell` classes, replace `border border-slate-400` with `border-r border-gray-100`; replace `text-black` with `text-gray-900`; reduce `p-3` to `px-3 py-2` where practical.

Expected: table readable, less grid-heavy.

- [ ] **Step 9: Update file buttons in table**

Replace file button class expression with:

```tsx
className={`h-8 px-2 text-xs font-medium shadow-none transition-colors ${
  isImageFile(file.contentType)
    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
}`}
```

Replace nested icon wrapper class with:

```tsx
className={`mr-1 rounded p-1 ${isImageFile(file.contentType) ? "bg-emerald-100" : "bg-gray-100"}`}
```

Expected: subtler file chips.

- [ ] **Step 10: Add empty state after toolbar before table**

Before table wrapper, add:

```tsx
{filteredData.length === 0 ? (
  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
    <Search className="mx-auto h-8 w-8 text-gray-400" />
    <h3 className="mt-4 text-sm font-semibold text-gray-950">Không có dữ liệu phù hợp</h3>
    <p className="mt-1 text-sm text-gray-500">Thử thay đổi từ khóa tìm kiếm hoặc xóa bộ lọc.</p>
    <Button onClick={handleClearFiltersClick} variant="outline" className="mt-4 border-gray-200 bg-white shadow-sm hover:bg-gray-50">
      Xóa bộ lọc
    </Button>
  </div>
) : (
```

Wrap existing table wrapper as the `else` branch and close with `)}` after table wrapper.

Expected: clear empty state.

- [ ] **Step 11: Run lint and typecheck**

Run:

```bash
pnpm lint && pnpm typecheck
```

Expected: both exit 0.

## Task 6: Final Verification

**Files:**
- All modified files above

- [ ] **Step 1: Run full checks**

Run:

```bash
pnpm lint && pnpm typecheck && pnpm build
```

Expected: all commands exit 0.

- [ ] **Step 2: Run local app**

Run:

```bash
pnpm dev
```

Expected: Next.js dev server starts successfully.

- [ ] **Step 3: Manual no-browser fallback verification**

Because user chose no browser companion, inspect rendered code paths and console output only:
- `/` still renders `UserForm`.
- `/data` still renders `MergedTable` inside Suspense.
- Header links still point to `/`, `/data`, and `/img/huong-dan-su-dung-he-thong-QLKH.pdf`.
- No submission logic, upload logic, server actions, or API routes changed.

- [ ] **Step 4: Report verification evidence**

Final response must include:
- Files changed.
- Commands run with pass/fail.
- Explicit note: browser visual verification not performed because user requested no browser.

---

## Self-Review

Spec coverage:
- Clean/professional/content-first: Tasks 1, 2, 4, 5.
- Strong typography hierarchy: Tasks 1, 2, 4, 5.
- Minimal visual noise: Tasks 1, 3, 4, 5.
- 8pt spacing rhythm: Tasks 2, 4, 5 via `p-4`, `p-5`, `p-6`, `gap-4`, `gap-5`, `gap-8`.
- Amber accent only, gray-900 primary: Tasks 1, 2, 3, 4, 5.
- Sticky header/nav pills: Task 1.
- Real stepper: Task 2 + Task 4.
- Preserve data/functionality: all tasks explicitly avoid data/API changes.
- Responsive/accessibility: focus rings, responsive grids, semantic header/nav/footer, sr-only delete labels retained.

Placeholder scan: no TBD/TODO/implement-later placeholders remain.

Type consistency: `StepProgress`, `SectionCard`, and updated imports match task definitions.
