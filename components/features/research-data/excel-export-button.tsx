"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, FileSpreadsheet } from "lucide-react"
import type { ResearchRow } from "@/lib/research/row-mapper"

interface ProcessedData {
  khoa: string
  boMon: string
  dinhMuc: string
  hoVaTen: string
  ten: string
  soTietQuyDoi: string
  soTietDaThucHien: string
  loai: string
}

export default function ExcelExportComponent({ rows }: { rows: ResearchRow[] }) {
  const [loading, setLoading] = useState(false)

  const addPersonDataWithSummary = (result: ProcessedData[], personData: ProcessedData[]) => {
    result.push(...personData)

    let totalQuyDoi = 0
    let totalThucHien = 0

    personData.forEach((item) => {
      const quyDoi = Number.parseFloat(item.soTietQuyDoi) || 0
      const thucHien = Number.parseFloat(item.soTietDaThucHien) || 0
      totalQuyDoi += quyDoi
      totalThucHien += thucHien
    })

    result.push({
      khoa: personData[0].khoa,
      boMon: personData[0].boMon,
      dinhMuc: personData[0].dinhMuc,
      hoVaTen: personData[0].hoVaTen,
      ten: "** TỔNG CỘNG **",
      soTietQuyDoi: totalQuyDoi.toString(),
      soTietDaThucHien: totalThucHien.toString(),
      loai: "",
    })
  }

  const buildExportRows = (sourceRows: ResearchRow[]): ProcessedData[] => {
    const sorted = [...sourceRows].sort((a, b) => {
      if (a.khoa !== b.khoa) return a.khoa.localeCompare(b.khoa)
      if (a.boMon !== b.boMon) return a.boMon.localeCompare(b.boMon)
      return a.hoVaTen.localeCompare(b.hoVaTen)
    })
    const result: ProcessedData[] = []
    let currentPerson = { khoa: "", boMon: "", hoVaTen: "" }
    let personData: ProcessedData[] = []

    for (const item of sorted) {
      const processed = {
        khoa: item.khoa,
        boMon: item.boMon,
        dinhMuc: item.dinhMuc,
        hoVaTen: item.hoVaTen,
        ten: item.ten,
        soTietQuyDoi: item.soTietQuyDoi === "N/A" ? "" : item.soTietQuyDoi,
        soTietDaThucHien: item.soTietDaThucHien === "N/A" ? "" : item.soTietDaThucHien,
        loai: item.loai,
      }

      if (
        item.khoa === currentPerson.khoa &&
        item.boMon === currentPerson.boMon &&
        item.hoVaTen === currentPerson.hoVaTen
      ) {
        personData.push(processed)
      } else {
        if (personData.length > 0) addPersonDataWithSummary(result, personData)
        currentPerson = { khoa: item.khoa, boMon: item.boMon, hoVaTen: item.hoVaTen }
        personData = [processed]
      }
    }

    if (personData.length > 0) addPersonDataWithSummary(result, personData)
    return result
  }

  const exportToExcel = async () => {
    setLoading(true)

    try {
      const data = buildExportRows(rows)
      if (data.length === 0) return

      const ExcelJS = await import("exceljs")
      const wb = new ExcelJS.Workbook()
      const ws = wb.addWorksheet("Báo cáo hoạt động khoa học")

      ws.columns = [
        { header: "Khoa", key: "khoa", width: 25 },
        { header: "Bộ môn", key: "boMon", width: 25 },
        { header: "Họ và tên giảng viên", key: "hoVaTen", width: 25 },
        { header: "Định mức", key: "dinhMuc", width: 20 },
        { header: "Tên", key: "ten", width: 30 },
        { header: "Số tiết quy đổi", key: "soTietQuyDoi", width: 15 },
        { header: "Số tiết đã thực hiện", key: "soTietDaThucHien", width: 15 },
        { header: "Loại", key: "loai", width: 15 },
      ]

      data.forEach((item) => {
        ws.addRow(item)
      })

      for (let i = 0; i < data.length; i++) {
        let endRow = i + 1
        while (endRow < data.length && data[i].khoa === data[endRow].khoa) endRow++
        if (endRow - i > 1) ws.mergeCells(i + 2, 1, endRow + 1, 1)
        i = endRow - 1
      }
      for (let i = 0; i < data.length; i++) {
        let endRow = i + 1
        while (endRow < data.length && data[i].khoa === data[endRow].khoa && data[i].boMon === data[endRow].boMon) endRow++
        if (endRow - i > 1) ws.mergeCells(i + 2, 2, endRow + 1, 2)
        i = endRow - 1
      }
      for (let i = 0; i < data.length; i++) {
        let endRow = i + 1
        while (
          endRow < data.length &&
          data[i].khoa === data[endRow].khoa &&
          data[i].boMon === data[endRow].boMon &&
          data[i].hoVaTen === data[endRow].hoVaTen
        ) {
          endRow++
        }
        if (endRow - i > 1) {
          ws.mergeCells(i + 2, 3, endRow + 1, 3)
          ws.mergeCells(i + 2, 4, endRow + 1, 4)
        }
        i = endRow - 1
      }

      const buffer = await wb.xlsx.writeBuffer()
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
      const now = new Date()
      const filename = `bao-cao-hoat-dong-khoa-hoc-${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}-${now.getDate().toString().padStart(2, "0")}.xlsx`
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error exporting to Excel:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={exportToExcel} disabled={loading} className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 disabled:from-slate-300 disabled:to-slate-400 shadow-lg transition-all duration-200 whitespace-nowrap">
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 mr-1" />}
      {loading ? "Đang tải..." : "Xuất Excel"}
    </Button>
  )
}
