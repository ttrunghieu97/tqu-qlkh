# Submission Summary Step Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a final “Tổng hợp” step to the submission wizard so users can review entered data and jump back to edit each section before saving.

**Architecture:** Keep the change localized to `components/features/submission/user-form.tsx`. Extend the existing step model from 6 to 7, make the summary step always enabled when at least one research category is selected, and render a focused read-only summary using existing state. The final save button moves to the summary step; editing buttons call `setCurrentStep(stepNumber)`.

**Tech Stack:** Next.js client component, React state, react-hook-form, shadcn `Button`/`Card`, existing submission form types.

---

### Task 1: Extend wizard steps

**Files:**
- Modify: `components/features/submission/user-form.tsx`

- [ ] **Step 1: Update step labels and total count**

Change the constants near the top of `UserForm` from 6 content steps to 7 steps:

```tsx
const STEP_LABELS = [
  "Thông tin cá nhân",
  "Đề tài nghiên cứu",
  "Bài báo khoa học",
  "Sách/Giáo trình",
  "Hướng dẫn SV",
  "Giải thưởng",
  "Tổng hợp",
]
```

Inside `UserForm`, change:

```tsx
const TOTAL_STEPS = 7
```

- [ ] **Step 2: Enable summary step only after a category is selected**

Replace the current `stepEnabled` definition with:

```tsx
const hasEnabledResearch = enabledTabs.length > 0
const stepEnabled = [
  true,
  soLuongDeTai > 0,
  soLuongBaiBao > 0,
  soLuongSach > 0,
  soLuongHuongDanSV > 0,
  soLuongGiaiThuong > 0,
  hasEnabledResearch,
]
```

Keep `enabledTabs` above this block.

- [ ] **Step 3: Typecheck**

Run:

```bash
pnpm typecheck
```

Expected: exit 0.

---

### Task 2: Add summary renderer

**Files:**
- Modify: `components/features/submission/user-form.tsx`

- [ ] **Step 1: Add a compact display helper below `handleSubmitAll`**

Add this function inside `UserForm`, after `handleSubmitAll` and before `return`:

```tsx
const renderValue = (value: unknown) => {
  if (Array.isArray(value)) return value.filter(Boolean).join(", ") || "—"
  if (typeof value === "boolean") return value ? "Có" : "Không"
  if (typeof value === "string") return value || "—"
  return "—"
}
```

- [ ] **Step 2: Add summary metadata inside `UserForm`**

Add this constant after `renderValue`:

```tsx
const summarySections = [
  {
    step: 2,
    title: "Đề tài nghiên cứu",
    enabled: soLuongDeTai > 0,
    items: deTaiList,
    fields: [
      ["Loại đề tài", "loaiDeTai"],
      ["Tên đề tài", "tenDeTai"],
      ["Thành viên", "thanhVien"],
      ["Nghiệm thu loại", "nghiemThuLoai"],
      ["Số tiết quy đổi", "soTietQuyDoi"],
      ["Số tiết đã thực hiện", "soTietDaThucHien"],
    ],
  },
  {
    step: 3,
    title: "Bài báo khoa học",
    enabled: soLuongBaiBao > 0,
    items: baiBaoList,
    fields: [
      ["Tác giả", "tacGia"],
      ["Tên bài báo", "tenBaiBao"],
      ["Thành viên", "thanhVien"],
      ["Xếp hạng tạp chí", "xepHangTapChi"],
      ["Đăng trên tạp chí", "dangTrenTapChi"],
      ["Số tập", "soTap"],
      ["DOI", "soDOI"],
      ["Số tiết quy đổi", "soTietQuyDoi"],
      ["Số tiết đã thực hiện", "soTietDaThucHien"],
    ],
  },
  {
    step: 4,
    title: "Sách/Giáo trình",
    enabled: soLuongSach > 0,
    items: sachList,
    fields: [
      ["Loại sách", "loaiSach"],
      ["Tên sách", "tenSach"],
      ["Nhà xuất bản", "nhaXuatBan"],
      ["Năm xuất bản", "namXuatBan"],
      ["Tài liệu nội bộ", "taiLieuNoiBo"],
    ],
  },
  {
    step: 5,
    title: "Hướng dẫn SV NCKH",
    enabled: soLuongHuongDanSV > 0,
    items: huongDanSVList,
    fields: [
      ["Tên đề tài", "tenDeTai"],
      ["Nghiệm thu loại", "nghiemThuLoai"],
    ],
  },
  {
    step: 6,
    title: "Giải thưởng KHCN",
    enabled: soLuongGiaiThuong > 0,
    items: giaiThuongList,
    fields: [["Tên giải thưởng", "tenGiaiThuong"]],
  },
] as const
```

- [ ] **Step 3: Render summary step**

Add this JSX after the existing `currentStep === 6` section and before the button footer:

```tsx
{currentStep === 7 && (
  <SectionCard title="Tổng hợp thông tin" description="Kiểm tra lại dữ liệu trước khi lưu. Có thể quay lại sửa từng mục nếu cần.">
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-gray-950">Thông tin cá nhân</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => setCurrentStep(1)}>
            Sửa
          </Button>
        </div>
        <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
          <div><dt className="text-gray-500">Họ và tên</dt><dd className="font-medium text-gray-950">{form.watch("hoVaTen") || "—"}</dd></div>
          <div><dt className="text-gray-500">Khoa / Trung tâm</dt><dd className="font-medium text-gray-950">{form.watch("khoa") || "—"}</dd></div>
          <div><dt className="text-gray-500">Bộ môn</dt><dd className="font-medium text-gray-950">{form.watch("boMon") || "—"}</dd></div>
          <div><dt className="text-gray-500">Định mức</dt><dd className="font-medium text-gray-950">{form.watch("dinhMuc") || "—"}</dd></div>
        </dl>
      </div>

      {summarySections.filter((section) => section.enabled).map((section) => (
        <div key={section.title} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-950">{section.title}</h3>
              <p className="mt-1 text-xs text-gray-500">{section.items.length} mục đã nhập</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setCurrentStep(section.step)}>
              Sửa
            </Button>
          </div>
          <div className="mt-4 space-y-3">
            {section.items.map((item, index) => (
              <div key={item.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Mục {index + 1}</div>
                <dl className="grid gap-2 text-sm md:grid-cols-2">
                  {section.fields.map(([label, key]) => (
                    <div key={key}>
                      <dt className="text-gray-500">{label}</dt>
                      <dd className="font-medium text-gray-950">{renderValue(item[key])}</dd>
                    </div>
                  ))}
                  <div>
                    <dt className="text-gray-500">Tài liệu đính kèm</dt>
                    <dd className="font-medium text-gray-950">{item.taiLieu?.length || item.taiLieuPaths?.length || 0} file</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </SectionCard>
)}
```

- [ ] **Step 4: Typecheck**

Run:

```bash
pnpm typecheck
```

Expected: exit 0. If TypeScript rejects `item[key]`, narrow the summary item type locally with:

```tsx
const value = item[key as keyof typeof item]
```

inside the map.

---

### Task 3: Move final save button to summary step

**Files:**
- Modify: `components/features/submission/user-form.tsx`

- [ ] **Step 1: Keep next button until summary**

Replace footer button condition:

```tsx
{!isLastStep && <Button type="button" onClick={handleNext} className="flex items-center gap-2 bg-gray-900 text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500">Tiếp theo<ChevronRight className="h-4 w-4" /></Button>}
```

with the same condition after `TOTAL_STEPS = 7`; no change needed if `isLastStep` now points at summary.

- [ ] **Step 2: Ensure save only appears on summary step**

Replace:

```tsx
{isLastStep && currentStep !== 1 && !isSubmitting && <Button type="button" onClick={form.handleSubmit(handleSubmitAll)} className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500">Lưu tất cả thông tin</Button>}
{isLastStep && currentStep !== 1 && isSubmitting && <Button type="button" disabled className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Đang lưu...</Button>}
```

with:

```tsx
{currentStep === 7 && !isSubmitting && <Button type="button" onClick={form.handleSubmit(handleSubmitAll)} className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500">Lưu tất cả thông tin</Button>}
{currentStep === 7 && isSubmitting && <Button type="button" disabled className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Đang lưu...</Button>}
```

- [ ] **Step 3: Typecheck**

Run:

```bash
pnpm typecheck
```

Expected: exit 0.

---

### Task 4: Manual UI verification

**Files:**
- Verify: browser flow only

- [ ] **Step 1: Start dev server**

Run:

```bash
pnpm dev
```

Expected: Next dev server starts without compile errors.

- [ ] **Step 2: Verify golden path**

In browser:

1. Open the submission page.
2. Fill personal info.
3. Set only `Đề tài` quantity to 1; keep other quantities 0.
4. Click `Tiếp theo`.
5. Fill the Đề tài fields.
6. Click `Tiếp theo`.
7. Confirm `Tổng hợp` step appears.
8. Confirm only personal info + Đề tài section appears.
9. Confirm Bài báo/Sách/Hướng dẫn/Giải thưởng sections do not appear.
10. Click `Sửa` in Đề tài section.
11. Confirm wizard returns to Đề tài step.
12. Click `Tiếp theo` back to Tổng hợp.
13. Confirm `Lưu tất cả thông tin` appears only on Tổng hợp.

- [ ] **Step 3: Verify nearby regression**

Repeat with two enabled categories, e.g. Đề tài + Bài báo:

1. Both sections appear in Tổng hợp.
2. Each `Sửa` button jumps to the correct step.
3. Disabled categories are hidden and not submitted.

- [ ] **Step 4: Stop dev server if it was started only for this check**

Stop the dev server with Ctrl+C.

---

### Self-Review

- Spec coverage: final summary step, per-section edit buttons, hidden disabled categories, save only on summary, existing validation preserved.
- Placeholder scan: no TBD/TODO placeholders.
- Type consistency: uses existing `DeTai`, `BaiBao`, `Sach`, `HuongDanSV`, `GiaiThuong`, `taiLieu`, and `taiLieuPaths` state fields.
