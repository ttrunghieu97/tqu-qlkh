import { Suspense } from "react"
import MergedTable from "@/components/features/research-data/research-table"
import { DataPageSkeleton } from "@/components/ui/skeleton"

export const revalidate = 60

async function TableWrapper() {
  try {
    const { getResearchData } = await import("@/lib/research/query-service")
    const result = await getResearchData(new URLSearchParams())
    const initialData = result.success && result.data ? result.data : {
      Detai: [], Baibao: [], Sach: [], Huongdan: [], Giaithuong: []
    }
    return <MergedTable initialData={initialData} />
  } catch {
    return <MergedTable initialData={{ Detai: [], Baibao: [], Sach: [], Huongdan: [], Giaithuong: [] }} />
  }
}

export default function Page() {
  return (
    <Suspense fallback={<DataPageSkeleton />}>
      <TableWrapper />
    </Suspense>
  )
}
