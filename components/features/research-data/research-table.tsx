"use client"
import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import type React from "react"
import { useSearchParams } from "next/navigation"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, File, ImageIcon, Archive, Search } from "lucide-react"
import { boMonByKhoa } from "@/lib/research/departments"
import DownloadAllFileButton from "@/components/features/research-data/download-all-files-button"
import ExcelExportComponent from "@/components/features/research-data/excel-export-button"
import Link from "next/link"
import type { ResearchApiResponse } from "@/lib/research/api-types"
import { mapResearchApiDataToRows, type ResearchRow } from "@/lib/research/row-mapper"

const getRowKey = (row: { hoVaTen: string; khoa: string; boMon: string }) =>
  `${row.hoVaTen}|||${row.khoa}|||${row.boMon}`

const getVisualRowKey = (row: ResearchRow, index: number) =>
  `${row.recordKey || getRowKey(row)}|||${index}`

const baseCellStateClass = "transition-colors duration-150"

function getCellStateClass(isHighlighted: boolean, isHovered: boolean) {
  if (isHighlighted) {
    return `animate-highlight ${baseCellStateClass}`
  }

  return `${isHovered ? "bg-amber-50" : "bg-white"} ${baseCellStateClass}`
}

export default function MergedTable() {
  const searchParams = useSearchParams()
  const highlightsParam = searchParams.get("highlights")
  const highlightKeys = useMemo(
    () => highlightsParam?.split(",").map((key) => key.trim()).filter(Boolean) || [],
    [highlightsParam],
  )
  const highlightedParamRef = useRef<string | null>(null)
  const [highlightedRowKeys, setHighlightedRowKeys] = useState<string[]>([])
  const [highlightedRecordKeys, setHighlightedRecordKeys] = useState<string[]>([])
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const loaiSachLabels: Record<string, string> = {
    sachChuyenKhao: "Sách chuyên khảo",
    giaoTrinh: "Giáo trình",
    taiLieuThamKhao: "Tài liệu tham khảo",
  }
  const loaiDeTaiLabels: Record<string, string> = {
    capTruong: "Cấp trường",
    capTinh: "Cấp tỉnh",
  }
  const nghiemThuLabels: Record<string, string> = {
    xuatSac: "Xuất sắc",
    gioi: "Giỏi",
    kha: "Khá",
  }

  const [data, setData] = useState<ResearchRow[]>([])
  const [filteredData, setFilteredData] = useState<ResearchRow[]>([])
  const [loading, setLoading] = useState(true)

  // Search states
  const [searchName, setSearchName] = useState("")
  const [selectedKhoa, setSelectedKhoa] = useState("all")
  const [selectedBoMon, setSelectedBoMon] = useState("all")

  // Get khoa options from boMonByKhoa
  const khoaOptions = Object.keys(boMonByKhoa)

  // Get bo mon options based on selected khoa
  const getBoMonOptions = () => {
    if (selectedKhoa === "all") {
      // Return all bo mon from all khoa
      return Object.values(boMonByKhoa).flat()
    }
    return boMonByKhoa[selectedKhoa] || []
  }

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // No-op after logging removal
  }

  const handleKhoaChange = (value: string) => {
    setSelectedKhoa(value)
  }

  const handleBoMonChange = (value: string) => {
    setSelectedBoMon(value)
  }

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch("/api/research")
      const result: ResearchApiResponse = await response.json()

      if (result.success) {
        setData(mapResearchApiDataToRows(result.data))
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  const filterData = useCallback(() => {
    let filtered = data

    // Filter by name
    if (searchName) {
      filtered = filtered.filter(
        (row) =>
          row.hoVaTen.toLowerCase().includes(searchName.toLowerCase()) ||
          row.ten.toLowerCase().includes(searchName.toLowerCase()),
      )
    }

    // Filter by khoa
    if (selectedKhoa !== "all") {
      filtered = filtered.filter((row) => row.khoa === selectedKhoa)
    }

    // Filter by bo mon
    if (selectedBoMon !== "all") {
      filtered = filtered.filter((row) => row.boMon === selectedBoMon)
    }

    setFilteredData(filtered)
  }, [data, searchName, selectedKhoa, selectedBoMon])

  const clearFilters = () => {
    setSearchName("")
    setSelectedKhoa("all")
    setSelectedBoMon("all")
  }

  const handleClearFiltersClick = () => {
    clearFilters()
  }

  // Helper functions for file handling
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileName = (contentDisposition?: string, pathname?: string) => {
    if (contentDisposition) {
      const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      if (match && match[1]) {
        return match[1].replace(/['"]/g, "")
      }
    }
    if (pathname) {
      return pathname.split("/").pop() || "file"
    }
    return "file"
  }

  const mergeInfo = useMemo(() => {
    const nextMergeInfo: Array<{ khoaRowSpan: number; boMonRowSpan: number; hoVaTenRowSpan: number }> = []
    let currentKhoa = "", currentBoMon = "", currentHoVaTen = ""
    let khoaRowSpan = 0, boMonRowSpan = 0, hoVaTenRowSpan = 0
    let khoaStartIndex = 0, boMonStartIndex = 0, hoVaTenStartIndex = 0
    const setSpan = (prop: "khoaRowSpan" | "boMonRowSpan" | "hoVaTenRowSpan", startIndex: number, rowSpan: number) => {
      for (let i = startIndex; i < startIndex + rowSpan; i++) {
        nextMergeInfo[i] = { ...nextMergeInfo[i], [prop]: i === startIndex ? rowSpan : 0 }
      }
    }
    filteredData.forEach((row, index) => {
      const isNewKhoa = row.khoa !== currentKhoa
      const isNewBoMon = row.boMon !== currentBoMon || isNewKhoa
      const isNewHoVaTen = row.hoVaTen !== currentHoVaTen || isNewBoMon
      if (isNewKhoa) { if (khoaRowSpan > 0) setSpan("khoaRowSpan", khoaStartIndex, khoaRowSpan); currentKhoa = row.khoa; khoaStartIndex = index; khoaRowSpan = 1 }
      else { khoaRowSpan++ }
      if (isNewBoMon) { if (boMonRowSpan > 0) setSpan("boMonRowSpan", boMonStartIndex, boMonRowSpan); currentBoMon = row.boMon; boMonStartIndex = index; boMonRowSpan = 1 }
      else { boMonRowSpan++ }
      if (isNewHoVaTen) { if (hoVaTenRowSpan > 0) setSpan("hoVaTenRowSpan", hoVaTenStartIndex, hoVaTenRowSpan); currentHoVaTen = row.hoVaTen; hoVaTenStartIndex = index; hoVaTenRowSpan = 1 }
      else { hoVaTenRowSpan++ }
      nextMergeInfo[index] = { khoaRowSpan: 0, boMonRowSpan: 0, hoVaTenRowSpan: 0 }
    })
    if (khoaRowSpan > 0) setSpan("khoaRowSpan", khoaStartIndex, khoaRowSpan)
    if (boMonRowSpan > 0) setSpan("boMonRowSpan", boMonStartIndex, boMonRowSpan)
    if (hoVaTenRowSpan > 0) setSpan("hoVaTenRowSpan", hoVaTenStartIndex, hoVaTenRowSpan)
    return nextMergeInfo
  }, [filteredData])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (highlightKeys.length > 0 && data.length > 0) {
      if (highlightedParamRef.current === highlightsParam) return

      const highlightSet = new Set(highlightKeys)
      const filteredIdx = filteredData.findIndex((row) => row.itemKey && highlightSet.has(row.itemKey))
      if (filteredIdx >= 0) {
        highlightedParamRef.current = highlightsParam
        const target = filteredData[filteredIdx]
        const groupKeys = filteredData
          .map((row, idx) =>
            row.khoa === target.khoa && row.boMon === target.boMon && row.hoVaTen === target.hoVaTen
              ? getVisualRowKey(row, idx)
              : null,
          )
          .filter((k): k is string => k !== null)
        setHighlightedRowKeys(groupKeys)
        setHighlightedRecordKeys([])
        setTimeout(() => {
          const rows = document.querySelectorAll("table tbody tr")
          if (rows[filteredIdx]) rows[filteredIdx].scrollIntoView({ behavior: "smooth", block: "center" })
        }, 100)
      }
      const timer = setTimeout(() => {
        setHighlightedRowKeys([])
        setHighlightedRecordKeys([])
      }, 10000)
      return () => clearTimeout(timer)
    }
  }, [highlightKeys, highlightsParam, data.length, filteredData])

  useEffect(() => {
    filterData()
  }, [filterData])

  // Reset bo mon when khoa changes
  useEffect(() => {
    if (selectedKhoa !== "all") {
      const availableBoMon = boMonByKhoa[selectedKhoa] || []
      if (!availableBoMon.includes(selectedBoMon)) {
        setSelectedBoMon("all")
      }
    }
  }, [selectedKhoa, selectedBoMon])

  const getFileIcon = (contentType?: string) => {
    if (!contentType) return <File className="h-3.5 w-3.5" />
    if (contentType.includes("pdf")) return <FileText className="h-3.5 w-3.5 text-red-700" />
    if (contentType.includes("image")) return <ImageIcon className="h-3.5 w-3.5 text-emerald-800" />
    if (contentType.includes("zip") || contentType.includes("rar"))
      return <Archive className="h-3.5 w-3.5 text-amber-800" />
    return <File className="h-3.5 w-3.5" />
  }

  const isImageFile = (contentType?: string) => {
    return Boolean(contentType?.toLowerCase().includes("image"))
  }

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

  const boMonOptions = getBoMonOptions()

  const headClass = "border-r border-gray-200 bg-gray-100/80 px-2 py-2 text-xs font-semibold uppercase tracking-wide text-gray-700"
  const cellClass = "border-r border-gray-100 px-2 py-1.5 text-center text-sm text-gray-900"

  return (
    <div className="w-full bg-gradient-to-b from-white via-gray-50/50 to-white">
      <div className="w-full px-2 py-3 sm:px-4">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 text-center">
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-gray-950 sm:text-2xl">
              Danh sách sản phẩm khoa học
            </h1>
            <p className="mt-1 text-sm leading-6 text-gray-500">
              Tra cứu, lọc và xuất dữ liệu kê khai theo khoa, bộ môn và giảng viên.
            </p>
          </div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-medium text-gray-600 shadow-sm">
              {filteredData.length} / {data.length} bản ghi
            </div>
          </div>

          <div className="mb-3 rounded-2xl border border-gray-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Tìm tên giảng viên hoặc tên công trình..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  className="border-gray-200 pl-10 text-gray-950 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500"
                />
              </div>
              <Select value={selectedKhoa} onValueChange={handleKhoaChange}>
                <SelectTrigger className="w-[160px] border-gray-200 text-gray-950 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500">
                  <SelectValue placeholder="Chọn khoa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả khoa</SelectItem>
                  {khoaOptions.map((khoa) => (
                    <SelectItem key={khoa} value={khoa}>{khoa}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedBoMon} onValueChange={handleBoMonChange}>
                <SelectTrigger className="w-[160px] border-gray-200 text-gray-950 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500">
                  <SelectValue placeholder="Chọn bộ môn" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả bộ môn</SelectItem>
                  {boMonOptions.map((boMon) => (
                    <SelectItem key={boMon} value={boMon}>{boMon}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleClearFiltersClick} className="bg-gray-900 text-white shadow-sm transition-colors hover:bg-gray-800 whitespace-nowrap">
                Xóa bộ lọc
              </Button>
              <ExcelExportComponent rows={filteredData} />
              <DownloadAllFileButton />
            </div>
          </div>
        </div>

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
          <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_rgba(15,23,42,0.04)]">
            <div className="overflow-x-auto">
              <Table className="text-sm">
                <TableHeader className="bg-gray-100/80">
                  <TableRow className="border-gray-200">
                    <TableHead className={`${headClass} w-32`}>Khoa</TableHead>
                    <TableHead className={`${headClass} w-40`}>Bộ môn</TableHead>
                    <TableHead className={`${headClass} w-40`}>Họ và tên</TableHead>
                    <TableHead className={`${headClass} w-20`}>Định mức</TableHead>
                    <TableHead className={headClass}>Tên công trình</TableHead>
                    <TableHead className={`${headClass} w-24`}>Số tiết quy đổi</TableHead>
                    <TableHead className={`${headClass} w-24`}>Số tiết thực hiện</TableHead>
                    <TableHead className={`${headClass} w-24`}>Loại</TableHead>
                    <TableHead className={`${headClass} w-32`}>Loại đề tài</TableHead>
                    <TableHead className={`${headClass} w-24`}>Nghiệm thu</TableHead>
                    <TableHead className={`${headClass} w-40`}>Tác giả</TableHead>
                    <TableHead className={headClass}>Tạp chí</TableHead>
                    <TableHead className={`${headClass} w-24`}>Xếp hạng</TableHead>
                    <TableHead className={`${headClass} w-24`}>Số tập</TableHead>
                    <TableHead className={`${headClass} w-40`}>DOI</TableHead>
                    <TableHead className={`${headClass} w-32`}>Loại sách</TableHead>
                    <TableHead className={`${headClass} w-40`}>NXB</TableHead>
                    <TableHead className={`${headClass} w-20`}>Năm XB</TableHead>
                    <TableHead className={`${headClass} w-32`}>Thành viên</TableHead>
                    <TableHead className={`${headClass} w-32`}>Minh chứng</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((row, index) => {
                    const merge = mergeInfo[index]
                    const visualRowKey = getVisualRowKey(row, index)
                    const isHighlighted = highlightedRowKeys.includes(visualRowKey) || highlightedRecordKeys.includes(visualRowKey)
                    const isHovered = hoveredIndex === index
                    const cellHover = (span: number) => hoveredIndex !== null && hoveredIndex >= index && hoveredIndex < index + span
                    const rowSpanHover = (span: number) => span > 0 && cellHover(span)
                    const cellStateClass = getCellStateClass(isHighlighted, isHovered)
                    return (
                      <TableRow
                        key={index}
                        onMouseEnter={() => setHoveredIndex(index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className={`${isHighlighted ? "animate-highlight" : "hover:bg-amber-50"} border-gray-100 transition-colors duration-150`}
                      >
                        {merge.khoaRowSpan > 0 && <TableCell rowSpan={merge.khoaRowSpan} className={`${cellClass} text-xs font-semibold ${getCellStateClass(isHighlighted, rowSpanHover(merge.khoaRowSpan))}`}>{row.khoa}</TableCell>}
                        {merge.boMonRowSpan > 0 && <TableCell rowSpan={merge.boMonRowSpan} className={`${cellClass} text-xs ${getCellStateClass(isHighlighted, rowSpanHover(merge.boMonRowSpan))}`}>{row.boMon}</TableCell>}
                        {merge.hoVaTenRowSpan > 0 && <TableCell rowSpan={merge.hoVaTenRowSpan} className={`${cellClass} text-xs font-semibold ${getCellStateClass(isHighlighted, rowSpanHover(merge.hoVaTenRowSpan))}`}>{row.hoVaTen}</TableCell>}
                        {merge.hoVaTenRowSpan > 0 && <TableCell rowSpan={merge.hoVaTenRowSpan} className={`${cellClass} text-xs ${getCellStateClass(isHighlighted, rowSpanHover(merge.hoVaTenRowSpan))}`}>{row.dinhMuc}</TableCell>}
                        <TableCell className={`${cellClass} min-w-72 font-medium ${cellStateClass}`}><div title={row.ten}>{row.ten}</div></TableCell>
                        <TableCell className={`${cellClass} font-semibold ${cellStateClass}`}>{row.soTietQuyDoi}</TableCell>
                        <TableCell className={`${cellClass} font-semibold ${cellStateClass}`}>{row.soTietDaThucHien}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}><span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">{row.loai}</span></TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.loaiDeTai ? loaiDeTaiLabels[row.loaiDeTai] || row.loaiDeTai : "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.nghiemThu ? nghiemThuLabels[row.nghiemThu] || row.nghiemThu : "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.tacGia || "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.tapChi || "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.xepHang || "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.soTap || "-"}</TableCell>
                        <TableCell className={`${cellClass} max-w-40 text-xs ${cellStateClass}`}>{row.doi && row.doi !== "." ? <a href={row.doi} target="_blank" rel="noopener noreferrer" className="block truncate text-center font-medium text-gray-700 hover:text-amber-600 hover:underline">{row.doi}</a> : "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.loaiSach ? loaiSachLabels[row.loaiSach] || row.loaiSach : "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.nhaXuatBan || "-"}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>{row.namXuatBan || "-"}</TableCell>
                        <TableCell className={`${cellClass} text-xs ${cellStateClass}`}>{row.thanhVien && <div className="font-medium text-gray-900">{row.thanhVien}</div>}</TableCell>
                        <TableCell className={`${cellClass} ${cellStateClass}`}>
                          {row.taiLieuPaths && row.taiLieuPaths.length > 0 ? (
                            <div className="flex flex-wrap justify-center gap-1">
                              {row.taiLieuPaths.map((file, fileIndex) => (
                                <Button asChild key={fileIndex} variant="outline" size="sm" className={`h-8 px-2 text-xs font-medium shadow-none transition-colors ${isImageFile(file.contentType) ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`} title={`${getFileName(file.contentDisposition, file.pathname)} (${formatFileSize(file.size)})`}>
                                  <Link href={file.url} target="_blank" rel="noopener noreferrer" className="flex items-center">
                                    <div className={`mr-1 rounded p-1 ${isImageFile(file.contentType) ? "bg-emerald-100" : "bg-gray-100"}`}>{getFileIcon(file.contentType)}</div>
                                    <span className="max-w-[64px] truncate">{getFileName(file.contentDisposition, file.pathname)}</span>
                                  </Link>
                                </Button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-gray-400">Không có</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </div>
  )

}
