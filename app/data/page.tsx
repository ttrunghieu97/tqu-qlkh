import { Suspense } from "react"
import MergedTable from "@/components/features/research-data/research-table"
import { getResearchData } from "@/lib/research/query-service"
import { DataPageSkeleton } from "@/components/ui/skeleton"

export const dynamic = "force-dynamic"

async function TableWrapper() {
  const result = await getResearchData(new URLSearchParams())
  const initialData = result.success && result.data ? result.data : {
    Detai: [], Baibao: [], Sach: [], Huongdan: [], Giaithuong: []
  }

  return <MergedTable initialData={initialData} />
}

export default function Page() {
  return (
    <Suspense fallback={<DataPageSkeleton />}>
      <TableWrapper />
    </Suspense>
  )
}
