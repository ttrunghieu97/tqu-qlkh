import { Suspense } from "react"
import MergedTable from "@/components/features/research-data/research-table"

export default function Page() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-gray-900" />
          <h3 className="text-sm font-semibold text-gray-950">Đang tải dữ liệu</h3>
          <p className="mt-1 text-sm text-gray-500">Vui lòng chờ trong giây lát...</p>
        </div>
      </div>
    }>
      <MergedTable />
    </Suspense>
  )
}
