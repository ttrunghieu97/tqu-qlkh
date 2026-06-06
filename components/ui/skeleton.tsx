import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-gray-200/80", className)}
      {...props}
    />
  )
}

const stepLabels = [
  "Thông tin cá nhân",
  "Đề tài nghiên cứu",
  "Bài báo khoa học",
  "Sách/Giáo trình",
  "Hướng dẫn SV",
  "Giải thưởng",
  "Tổng hợp",
]

function HomePageSkeleton() {
  return (
    <div className="bg-gradient-to-b from-white via-gray-50/60 to-white" role="status" aria-live="polite">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 text-center">
          <Skeleton className="mx-auto mt-2 h-8 w-[420px] sm:h-9" />
          <Skeleton className="mx-auto mt-3 h-4 w-[580px]" />
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_rgba(15,23,42,0.04)]">
          <div className="border-b border-gray-200 bg-gradient-to-r from-white via-gray-50/70 to-white px-6 py-5">
            <div className="grid gap-4 md:grid-cols-4 xl:grid-cols-7">
              {stepLabels.map((label, i) => (
                <div key={label} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                  <span className="min-w-0">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="mt-1 h-3 w-12" />
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              <div>
                <Skeleton className="h-5 w-36" />
                <div className="mt-4 space-y-4">
                  {["Họ và tên", "Khoa", "Bộ môn", "Định mức"].map((label) => (
                    <div key={label} className="grid grid-cols-[120px_1fr] items-center gap-4 sm:grid-cols-[140px_1fr]">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-10 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
            <Skeleton className="h-10 w-28 rounded-md" />
            <Skeleton className="h-10 w-28 rounded-md" />
          </div>
        </div>
      </section>
      <span className="sr-only">Đang tải...</span>
    </div>
  )
}

const tableHeaders = [
  "Khoa", "Bộ môn", "Họ và tên", "Định mức", "Tên công trình",
  "Số tiết QĐ", "Số tiết TH", "Loại", "Loại đề tài", "Nghiệm thu",
  "Tác giả", "Tạp chí", "Xếp hạng", "Số tập", "DOI",
  "Loại sách", "NXB", "Năm XB", "Thành viên", "Minh chứng",
]

function DataPageSkeleton() {
  return (
    <div className="w-full bg-gradient-to-b from-white via-gray-50/50 to-white" role="status" aria-live="polite">
      <div className="w-full px-2 py-3 sm:px-4">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 text-center">
            <Skeleton className="mx-auto mt-1 h-7 w-64 sm:h-8" />
            <Skeleton className="mx-auto mt-1 h-4 w-[460px]" />
          </div>
          <div className="mb-3">
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <div className="mb-3 rounded-2xl border border-gray-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="relative min-w-[200px] flex-1">
                <div className="h-10 rounded-full" />
              </Skeleton>
              <Skeleton className="h-10 w-[160px] rounded-md" />
              <Skeleton className="h-10 w-[160px] rounded-md" />
              <Skeleton className="h-10 w-28 rounded-md" />
              <Skeleton className="h-10 w-10 rounded-md" />
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_rgba(15,23,42,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-100/80">
                    {tableHeaders.map((_, i) => (
                      <th key={i} className="px-2 py-3">
                        <Skeleton className="mx-auto h-3 w-14" />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      {tableHeaders.map((_, j) => (
                        <td key={j} className="px-2 py-3">
                          <Skeleton className={`mx-auto h-4 ${j === 4 ? "w-28" : j === 14 ? "w-20" : "w-10"}`} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">Đang tải dữ liệu...</span>
    </div>
  )
}

export { Skeleton, HomePageSkeleton, DataPageSkeleton }
