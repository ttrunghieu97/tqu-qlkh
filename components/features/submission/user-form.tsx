"use client"

import React, { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Trash2, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { boMonByKhoa } from '@/lib/research/departments';
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Form } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"


import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { DeTaiForm } from "./de-tai-form"
import { BaiBaoForm, type BaiBao } from "./bai-bao-form"
import { SachForm, type Sach } from "./sach-form"
import { HuongDanSVForm, type HuongDanSV } from "./huong-dan-sv-form"
import { GiaiThuongForm, type GiaiThuong } from "./giai-thuong-form"
import { submitForm } from "@/lib/research/actions"
import { Progress } from "@/components/ui/progress"
import { SectionCard } from "./section-card"
import { StepProgress } from "./step-progress"


const formSchema = z.object({
  hoVaTen: z.string().min(2, { message: "Vui lòng nhập Họ và Tên" }),
  khoa: z.string().min(1, { message: "Vui lòng chọn khoa" }),
  boMon: z.string().min(1, { message: "Vui lòng chọn bộ môn" }),
  dinhMuc: z.string().min(1, { message: "Vui lòng nhập định mức" }),
})

export type DeTai = {
  id: string
  loaiDeTai: string
  tenDeTai: string
  thanhVien: string[]
  nghiemThuLoai: string
  soTietQuyDoi: string
  soTietDaThucHien: string
  taiLieu: File[] | null
}

type UploadedFile = {
  url: string
  pathname: string
  size: number
  uploadedAt: string
}

type UploadableItem = {
  taiLieu: File[] | null
  taiLieuPaths?: UploadedFile[]
  [key: string]: unknown
}

type UploadConfig = {
  list: UploadableItem[]
  listKey: string
}

const STEP_LABELS = [
  "Thông tin cá nhân",
  "Đề tài nghiên cứu",
  "Bài báo khoa học",
  "Sách/Giáo trình",
  "Hướng dẫn SV",
  "Giải thưởng",
  "Tổng hợp",
]

export function UserForm() {
  const { toast } = useToast()
  const TOTAL_STEPS = 7
  const [currentStep, setCurrentStep] = useState(1)
  const [activeTab, setActiveTab] = useState("de-tai")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<{ uploaded: number; total: number; percent: number } | null>(null)
  const [invalidItems, setInvalidItems] = useState<Record<string, string[]>>({})

  const [soLuongDeTai, setSoLuongDeTai] = useState(0)
  const [soLuongBaiBao, setSoLuongBaiBao] = useState(0)
  const [soLuongSach, setSoLuongSach] = useState(0)
  const [soLuongHuongDanSV, setSoLuongHuongDanSV] = useState(0)
  const [soLuongGiaiThuong, setSoLuongGiaiThuong] = useState(0)

  const createDeTai = (id: string): DeTai => ({ id, loaiDeTai: "", tenDeTai: "", thanhVien: [""], nghiemThuLoai: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieu: null })

  const createBaiBao = (id: string): BaiBao => ({ id, tacGia: "", tenBaiBao: "", thanhVien: [""], xepHangTapChi: "", dangTrenTapChi: "", soTap: "", soDOI: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieu: null })

  const createSach = (id: string): Sach => ({ id, loaiSach: "", tenSach: "", nhaXuatBan: "", namXuatBan: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieuNoiBo: false, taiLieu: null })

  const createHuongDanSV = (id: string): HuongDanSV => ({ id, tenDeTai: "", nghiemThuLoai: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieu: null })

  const createGiaiThuong = (id: string): GiaiThuong => ({ id, tenGiaiThuong: "", taiLieu: null })

  const initList = <T,>(n: number, create: (id: string) => T): T[] =>
    Array.from({ length: n }, (_, i) => create(String(i + 1)))

  const resizeList = <T extends { id: string }>(list: T[], n: number, create: (id: string) => T): T[] => {
    const nextLength = Math.min(n, 20)
    if (list.length >= nextLength) return list.slice(0, nextLength)

    return [
      ...list,
      ...Array.from({ length: nextLength - list.length }, (_, i) =>
        create(String(list.length + i + 1)),
      ),
    ]
  }

  const [deTaiList, setDeTaiList] = useState<DeTai[]>(initList(1, createDeTai))

  const [baiBaoList, setBaiBaoList] = useState<BaiBao[]>(initList(1, createBaiBao))

  const [sachList, setSachList] = useState<Sach[]>(initList(1, createSach))

  const [huongDanSVList, setHuongDanSVList] = useState<HuongDanSV[]>(initList(1, createHuongDanSV))

  const [giaiThuongList, setGiaiThuongList] = useState<GiaiThuong[]>(initList(1, createGiaiThuong))

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hoVaTen: "",
      khoa: "",
      boMon: "",
    },
  })

  const enabledTabs = [
    soLuongDeTai > 0 && "de-tai",
    soLuongBaiBao > 0 && "bai-bao",
    soLuongSach > 0 && "sach",
    soLuongHuongDanSV > 0 && "huong-dan-sv",
    soLuongGiaiThuong > 0 && "giai-thuong",
  ].filter(Boolean) as string[]
  const hasEnabledResearch = enabledTabs.length > 0
  const stepEnabled = [true, soLuongDeTai > 0, soLuongBaiBao > 0, soLuongSach > 0, soLuongHuongDanSV > 0, soLuongGiaiThuong > 0, hasEnabledResearch]
  const totalVisibleSteps = stepEnabled.filter(Boolean).length
  const visibleIndex = stepEnabled.slice(0, currentStep - 1).filter(Boolean).length + 1
  const isFirstStep = visibleIndex === 1
  const isLastStep = visibleIndex >= totalVisibleSteps
  const progress = ((visibleIndex - 1) / Math.max(totalVisibleSteps - 1, 1)) * 100

  const findNextEnabled = (from: number, dir: 1 | -1): number => {
    let s = from + dir
    while (s >= 1 && s <= TOTAL_STEPS && !stepEnabled[s - 1]) s += dir
    return Math.max(1, Math.min(TOTAL_STEPS, s))
  }

  const goToNext = () => setCurrentStep(findNextEnabled(currentStep, 1))
  const goToPrev = () => setCurrentStep(findNextEnabled(currentStep, -1))

  const [boMonOptions, setBoMonOptions] = useState<string[]>([])

  useEffect(() => {
    const currentKhoa = form.getValues("khoa")
    if (currentKhoa && boMonByKhoa[currentKhoa]) {
      setBoMonOptions(boMonByKhoa[currentKhoa])
    }
  }, [form])

  const handleKhoaChange = (value: string) => {
    form.setValue("khoa", value)
    form.setValue("boMon", "")
    form.clearErrors("khoa")
    setBoMonOptions(boMonByKhoa[value] || [])
  }

  const registerWithClear = (name: "hoVaTen" | "dinhMuc") => {
    const { onChange, ...rest } = form.register(name)
    return {
      ...rest,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        form.clearErrors(name)
        onChange(e)
      },
    }
  }

  const addDeTai = () => {
    if (deTaiList.length < 20) {
      setDeTaiList([
        ...deTaiList,
        {
          id: Date.now().toString(),
          loaiDeTai: "",
          tenDeTai: "",
          thanhVien: [""],
          nghiemThuLoai: "",
          soTietQuyDoi: "",
          soTietDaThucHien: "",
          taiLieu: null,
        },
      ])
    } else {
      toast({
        title: "Thông báo",
        description: "Bạn chỉ có thể thêm tối đa 20 đề tài",
        variant: "destructive",
      })
    }
  }

  const removeDeTai = (id: string) => {
    if (deTaiList.length > 1) {
      setDeTaiList(deTaiList.filter((deTai) => deTai.id !== id))
    } else {
      toast({
        title: "Thông báo",
        description: "Phải có ít nhất 1 đề tài",
        variant: "destructive",
      })
    }
  }

  const clearItemErrors = (id: string) => {
    setInvalidItems((prev) => {
      if (!prev[id]) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const updateDeTai = (id: string, updatedDeTai: Partial<DeTai>) => {
    setDeTaiList(deTaiList.map((deTai) => (deTai.id === id ? { ...deTai, ...updatedDeTai } : deTai)))
    clearItemErrors(id)
  }

  const addBaiBao = () => {
    if (baiBaoList.length < 20) {
      setBaiBaoList([
        ...baiBaoList,
        {
          id: Date.now().toString(),
          tacGia: "",
          tenBaiBao: "",
          thanhVien: [""],
          xepHangTapChi: "",
          dangTrenTapChi: "",
          soTap: "",
          soDOI: "",
          soTietQuyDoi: "",
          soTietDaThucHien: "",
          taiLieu: null,
        },
      ])
    } else {
      toast({
        title: "Thông báo",
        description: "Bạn chỉ có thể thêm tối đa 20 bài báo",
        variant: "destructive",
      })
    }
  }

  const removeBaiBao = (id: string) => {
    if (baiBaoList.length > 1) {
      setBaiBaoList(baiBaoList.filter((baiBao) => baiBao.id !== id))
    } else {
      toast({
        title: "Thông báo",
        description: "Phải có ít nhất 1 bài báo",
        variant: "destructive",
      })
    }
  }

  const updateBaiBao = (id: string, updatedBaiBao: Partial<BaiBao>) => {
    setBaiBaoList(baiBaoList.map((baiBao) => (baiBao.id === id ? { ...baiBao, ...updatedBaiBao } : baiBao)))
    clearItemErrors(id)
  }

  const addSach = () => {
    if (sachList.length < 20) {
      setSachList([
        ...sachList,
        {
          id: Date.now().toString(),
          loaiSach: "",
          tenSach: "",
          nhaXuatBan: "",
          namXuatBan: "",
          soTietQuyDoi: "",
          soTietDaThucHien: "",
          taiLieuNoiBo: false,
          taiLieu: null,
        },
      ])
    } else {
      toast({
        title: "Thông báo",
        description: "Bạn chỉ có thể thêm tối đa 20 sách",
        variant: "destructive",
      })
    }
  }

  const removeSach = (id: string) => {
    if (sachList.length > 1) {
      setSachList(sachList.filter((sach) => sach.id !== id))
    } else {
      toast({
        title: "Thông báo",
        description: "Phải có ít nhất 1 sách",
        variant: "destructive",
      })
    }
  }

  const updateSach = (id: string, updatedSach: Partial<Sach>) => {
    setSachList(sachList.map((sach) => (sach.id === id ? { ...sach, ...updatedSach } : sach)))
    clearItemErrors(id)
  }

  const addHuongDanSV = () => {
    if (huongDanSVList.length < 20) {
      setHuongDanSVList([
        ...huongDanSVList,
        {
          id: Date.now().toString(),
          tenDeTai: "",
          nghiemThuLoai: "",
          soTietQuyDoi: "",
          soTietDaThucHien: "",
          taiLieu: null,
        },
      ])
    } else {
      toast({
        title: "Thông báo",
        description: "Bạn chỉ có thể thêm tối đa 20 đề tài hướng dẫn",
        variant: "destructive",
      })
    }
  }

  const removeHuongDanSV = (id: string) => {
    if (huongDanSVList.length > 1) {
      setHuongDanSVList(huongDanSVList.filter((huongDanSV) => huongDanSV.id !== id))
    } else {
      toast({
        title: "Thông báo",
        description: "Phải có ít nhất 1 đề tài hướng dẫn",
        variant: "destructive",
      })
    }
  }

  const updateHuongDanSV = (id: string, updatedHuongDanSV: Partial<HuongDanSV>) => {
    setHuongDanSVList(
      huongDanSVList.map((huongDanSV) => (huongDanSV.id === id ? { ...huongDanSV, ...updatedHuongDanSV } : huongDanSV)),
    )
    clearItemErrors(id)
  }

  const addGiaiThuong = () => {
    if (giaiThuongList.length < 20) {
      setGiaiThuongList([
        ...giaiThuongList,
        {
          id: Date.now().toString(),
          tenGiaiThuong: "",
          taiLieu: null,
        },
      ])
    } else {
      toast({
        title: "Thông báo",
        description: "Bạn chỉ có thể thêm tối đa 20 giải thưởng",
        variant: "destructive",
      })
    }
  }

  const removeGiaiThuong = (id: string) => {
    if (giaiThuongList.length > 1) {
      setGiaiThuongList(giaiThuongList.filter((giaiThuong) => giaiThuong.id !== id))
    } else {
      toast({
        title: "Thông báo",
        description: "Phải có ít nhất 1 giải thưởng",
        variant: "destructive",
      })
    }
  }

  const updateGiaiThuong = (id: string, updatedGiaiThuong: Partial<GiaiThuong>) => {
    setGiaiThuongList(giaiThuongList.map((giaiThuong) => (giaiThuong.id === id ? { ...giaiThuong, ...updatedGiaiThuong } : giaiThuong)))
    clearItemErrors(id)
  }

  const findInvalidDeTai = (): Record<string, string[]> => {
    const errors: Record<string, string[]> = {}
    for (const d of deTaiList) {
      const fields: string[] = []
      if (!d.loaiDeTai) fields.push("loaiDeTai")
      if (!d.tenDeTai) fields.push("tenDeTai")
      if (!d.nghiemThuLoai) fields.push("nghiemThuLoai")
      if (!d.soTietQuyDoi) fields.push("soTietQuyDoi")
      if (!d.soTietDaThucHien) fields.push("soTietDaThucHien")
      if (d.thanhVien.some((tv) => !tv)) fields.push("thanhVien")
      if (fields.length > 0) errors[d.id] = fields
    }
    return errors
  }

  const findInvalidBaiBao = (): Record<string, string[]> => {
    const errors: Record<string, string[]> = {}
    for (const b of baiBaoList) {
      const fields: string[] = []
      if (!b.tacGia) fields.push("tacGia")
      if (!b.tenBaiBao) fields.push("tenBaiBao")
      if (!b.xepHangTapChi) fields.push("xepHangTapChi")
      if (!b.dangTrenTapChi) fields.push("dangTrenTapChi")
      if (!b.soTap) fields.push("soTap")
      if (!b.soDOI) fields.push("soDOI")
      if (!b.soTietQuyDoi) fields.push("soTietQuyDoi")
      if (!b.soTietDaThucHien) fields.push("soTietDaThucHien")
      if (b.thanhVien.some((tv) => !tv)) fields.push("thanhVien")
      if (fields.length > 0) errors[b.id] = fields
    }
    return errors
  }

  const findInvalidSach = (): Record<string, string[]> => {
    const errors: Record<string, string[]> = {}
    for (const s of sachList) {
      const fields: string[] = []
      if (!s.loaiSach) fields.push("loaiSach")
      if (!s.tenSach) fields.push("tenSach")
      if (!s.nhaXuatBan) fields.push("nhaXuatBan")
      if (!s.namXuatBan) fields.push("namXuatBan")
      if (!s.soTietQuyDoi) fields.push("soTietQuyDoi")
      if (!s.soTietDaThucHien) fields.push("soTietDaThucHien")
      if (fields.length > 0) errors[s.id] = fields
    }
    return errors
  }

  const findInvalidHuongDanSV = (): Record<string, string[]> => {
    const errors: Record<string, string[]> = {}
    for (const h of huongDanSVList) {
      const fields: string[] = []
      if (!h.tenDeTai) fields.push("tenDeTai")
      if (!h.nghiemThuLoai) fields.push("nghiemThuLoai")
      if (!h.soTietQuyDoi) fields.push("soTietQuyDoi")
      if (!h.soTietDaThucHien) fields.push("soTietDaThucHien")
      if (fields.length > 0) errors[h.id] = fields
    }
    return errors
  }

  const findInvalidGiaiThuong = (): Record<string, string[]> => {
    const errors: Record<string, string[]> = {}
    for (const g of giaiThuongList) {
      const fields: string[] = []
      if (!g.tenGiaiThuong) fields.push("tenGiaiThuong")
      if (fields.length > 0) errors[g.id] = fields
    }
    return errors
  }

  const validateStep = (step: number): boolean => {
    let errors: Record<string, string[]> = {}
    if (step === 2) errors = findInvalidDeTai()
    else if (step === 3) errors = findInvalidBaiBao()
    else if (step === 4) errors = findInvalidSach()
    else if (step === 5) errors = findInvalidHuongDanSV()
    else if (step === 6) errors = findInvalidGiaiThuong()
    setInvalidItems(errors)
    return Object.keys(errors).length === 0
  }

  const scrollToFirstError = () => {
    const el = document.querySelector(".border-red-500") as HTMLElement | null
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
      el.classList.add("animate-error-flash")
      setTimeout(() => el.classList.remove("animate-error-flash"), 1200)
    }
  }

  const handleNext = async () => {
    setInvalidItems({})

    if (currentStep === 1) {
      const isValid = await form.trigger(["hoVaTen", "khoa", "boMon", "dinhMuc"])
      if (isValid) {
        setDeTaiList((list) => resizeList(list, soLuongDeTai, createDeTai))
        setBaiBaoList((list) => resizeList(list, soLuongBaiBao, createBaiBao))
        setSachList((list) => resizeList(list, soLuongSach, createSach))
        setHuongDanSVList((list) => resizeList(list, soLuongHuongDanSV, createHuongDanSV))
        setGiaiThuongList((list) => resizeList(list, soLuongGiaiThuong, createGiaiThuong))
        goToNext()
      } else {
        setTimeout(scrollToFirstError, 100)
      }
    } else {
      if (validateStep(currentStep)) {
        goToNext()
      } else {
        setTimeout(scrollToFirstError, 100)
      }
    }
  }

  const uploadFileToR2 = async ({
    values,
    loaiDuLieu,
    file,
    itemIndex,
    fileIndex,
    onProgress,
  }: {
    values: z.infer<typeof formSchema>
    loaiDuLieu: string
    file: File
    itemIndex: number
    fileIndex: number
    onProgress: (loaded: number) => void
  }): Promise<UploadedFile> => {
    const presignResponse = await fetch("/api/uploads/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hoVaTen: values.hoVaTen,
        boMon: values.boMon,
        loaiDuLieu,
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
        size: file.size,
        itemIndex,
        fileIndex,
      }),
    })
    const presignResult = await presignResponse.json()

    if (!presignResponse.ok || !presignResult.success) {
      throw new Error(presignResult.error || "Khong the tao upload URL")
    }

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open("PUT", presignResult.uploadUrl)
      Object.entries(presignResult.headers || {}).forEach(([key, value]) => {
        xhr.setRequestHeader(key, String(value))
      })
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(event.loaded)
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(file.size)
          resolve()
        } else {
          reject(new Error(`Upload file thất bại: ${file.name}`))
        }
      }
      xhr.onerror = () => reject(new Error(`Upload file thất bại: ${file.name}`))
      xhr.send(file)
    })

    return presignResult.file
  }

  const uploadFilesForList = async (
    values: z.infer<typeof formSchema>,
    loaiDuLieu: string,
    list: UploadableItem[],
    progressState: { uploadedBytes: number; uploadedFiles: number; fileProgress: Map<string, number>; totalBytes: number; totalFiles: number },
  ): Promise<UploadableItem[]> => {
    return Promise.all(
      list.map(async (item, itemIndex) => {
        const files = item.taiLieu || []
        const taiLieuPaths = files.length
          ? await Promise.all(
            files.map(async (file, fileIndex) => {
              const progressKey = `${loaiDuLieu}-${itemIndex}-${fileIndex}`
              const uploadedFile = await uploadFileToR2({
                values,
                loaiDuLieu,
                file,
                itemIndex,
                fileIndex,
                onProgress: (loaded) => {
                  const previous = progressState.fileProgress.get(progressKey) || 0
                  progressState.fileProgress.set(progressKey, loaded)
                  progressState.uploadedBytes += Math.max(loaded - previous, 0)
                  setUploadProgress({
                    uploaded: progressState.uploadedFiles,
                    total: progressState.totalFiles,
                    percent: Math.min(99, Math.round((progressState.uploadedBytes / Math.max(progressState.totalBytes, 1)) * 100)),
                  })
                },
              })
              progressState.uploadedFiles += 1
              setUploadProgress({
                uploaded: progressState.uploadedFiles,
                total: progressState.totalFiles,
                percent: Math.round((progressState.uploadedBytes / Math.max(progressState.totalBytes, 1)) * 100),
              })
              return uploadedFile
            }),
          )
          : item.taiLieuPaths || []

        return { ...item, taiLieuPaths }
      }),
    )
  }

  const getUploadConfig = (loaiDuLieu: string): UploadConfig | null => {
    const configs: Record<string, UploadConfig> = {
      "de-tai": { list: deTaiList, listKey: "deTaiList" },
      "bai-bao": { list: baiBaoList, listKey: "baiBaoList" },
      "sach": { list: sachList, listKey: "sachList" },
      "huong-dan-sv": { list: huongDanSVList, listKey: "huongDanSVList" },
      "giai-thuong": { list: giaiThuongList, listKey: "giaiThuongList" },
    }

    return configs[loaiDuLieu] || null
  }

  const buildFormData = async (
    values: z.infer<typeof formSchema>,
    loaiDuLieu: string,
    progressState: { uploadedBytes: number; uploadedFiles: number; fileProgress: Map<string, number>; totalBytes: number; totalFiles: number },
  ): Promise<FormData> => {
    const formData = new FormData()
    formData.append("hoVaTen", values.hoVaTen)
    formData.append("khoa", values.khoa)
    formData.append("boMon", values.boMon)
    formData.append("dinhMuc", values.dinhMuc)
    formData.append("loaiDuLieu", loaiDuLieu)

    const config = getUploadConfig(loaiDuLieu)
    if (!config) return formData

    const uploadedList = await uploadFilesForList(values, loaiDuLieu, config.list, progressState)

    formData.append(config.listKey, JSON.stringify(uploadedList.map(({ taiLieu: _, ...rest }) => rest)))
    return formData
  }

  const resetTab = (tab: string) => {
    switch (tab) {
      case "de-tai":
        setDeTaiList([{ id: "1", loaiDeTai: "", tenDeTai: "", thanhVien: [""], nghiemThuLoai: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieu: null }])
        break
      case "bai-bao":
        setBaiBaoList([{ id: "1", tacGia: "", tenBaiBao: "", thanhVien: [""], xepHangTapChi: "", dangTrenTapChi: "", soTap: "", soDOI: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieu: null }])
        break
      case "sach":
        setSachList([{ id: "1", loaiSach: "", tenSach: "", nhaXuatBan: "", namXuatBan: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieuNoiBo: false, taiLieu: null }])
        break
      case "huong-dan-sv":
        setHuongDanSVList([{ id: "1", tenDeTai: "", nghiemThuLoai: "", soTietQuyDoi: "", soTietDaThucHien: "", taiLieu: null }])
        break
      case "giai-thuong":
        setGiaiThuongList([{ id: "1", tenGiaiThuong: "", taiLieu: null }])
        break
    }
  }

  const handleSubmitAll = async (values: z.infer<typeof formSchema>) => {
    const allErrors = {
      ...(soLuongDeTai > 0 ? findInvalidDeTai() : {}),
      ...(soLuongBaiBao > 0 ? findInvalidBaiBao() : {}),
      ...(soLuongSach > 0 ? findInvalidSach() : {}),
      ...(soLuongHuongDanSV > 0 ? findInvalidHuongDanSV() : {}),
      ...(soLuongGiaiThuong > 0 ? findInvalidGiaiThuong() : {}),
    }
    if (Object.keys(allErrors).length > 0) {
      setInvalidItems(allErrors)
      toast({ title: "Thiếu thông tin", description: "Vui lòng điền đầy đủ thông tin cho các mục được đánh dấu", variant: "destructive" })
      setTimeout(scrollToFirstError, 100)
      return
    }
    setInvalidItems({})

    setIsSubmitting(true)

    try {
      const uploadItems = enabledTabs.flatMap((tab) => getUploadConfig(tab)?.list || [])
      const uploadFiles = uploadItems.flatMap((item) => item.taiLieu || [])
      const progressState = {
        uploadedBytes: 0,
        uploadedFiles: 0,
        fileProgress: new Map<string, number>(),
        totalBytes: uploadFiles.reduce((sum, file) => sum + file.size, 0),
        totalFiles: uploadFiles.length,
      }
      setUploadProgress(progressState.totalFiles > 0 ? { uploaded: 0, total: progressState.totalFiles, percent: 0 } : null)
      const highlightKeys: string[] = []

      for (const tab of enabledTabs) {
        const result = await submitForm(await buildFormData(values, tab, progressState))
        if (!result.success) {
          toast({ title: "Lỗi", description: result.error || "Đã xảy ra lỗi khi lưu thông tin", variant: "destructive" })
          return
        }

        if ("highlightKey" in result && result.highlightKey && highlightKeys.length === 0) {
          const config = getUploadConfig(tab)
          const firstItem = config?.list[0]
          if (firstItem) {
            highlightKeys.push(`${result.highlightKey}:${firstItem.id}`)
          }
        }
      }

      setUploadProgress(progressState.totalFiles > 0 ? { uploaded: progressState.totalFiles, total: progressState.totalFiles, percent: 100 } : null)
      toast({ title: "Thành công", description: "Đã lưu tất cả thông tin thành công" })
      const query = highlightKeys.length
        ? `?highlights=${encodeURIComponent(highlightKeys.join(","))}`
        : ""
      window.location.href = `/data${query}`
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      toast({ title: "Lỗi", description: errorMessage, variant: "destructive" })
    } finally {
      setIsSubmitting(false)
      setUploadProgress(null)
    }
  }

  const renderValue = (value: unknown) => {
    if (Array.isArray(value)) return value.filter(Boolean).join(", ") || "—"
    if (typeof value === "boolean") return value ? "Có" : "Không"
    if (typeof value === "string") return value || "—"
    return "—"
  }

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
        ["Số tiết quy đổi", "soTietQuyDoi"],
        ["Số tiết đã thực hiện", "soTietDaThucHien"],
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
        ["Số tiết quy đổi", "soTietQuyDoi"],
        ["Số tiết đã thực hiện", "soTietDaThucHien"],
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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmitAll)}>
        <StepProgress labels={STEP_LABELS} enabled={stepEnabled} currentStep={currentStep} />
        <div className="space-y-8 p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-gray-500">Bước {visibleIndex} / {totalVisibleSteps}</span>
              <span className="truncate text-sm font-medium text-gray-900">{STEP_LABELS[currentStep - 1]}</span>
            </div>
            <Progress value={progress} className="h-1.5 bg-gray-100 [&>div]:bg-amber-500" />
          </div>

          {currentStep === 1 && (
            <SectionCard title="Thông tin cá nhân" description="Thông tin định danh và số lượng sản phẩm khoa học cần kê khai.">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <div>
                  <Label htmlFor="hoVaTen" className="text-sm font-medium text-gray-700">Họ và tên</Label>
                  <Input id="hoVaTen" {...registerWithClear("hoVaTen")} placeholder="Nhập họ và tên" className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.hoVaTen && "border-red-500 focus-visible:ring-red-500")} />
                </div>
                <div>
                  <Label htmlFor="khoa" className="text-sm font-medium text-gray-700">Khoa / Trung tâm</Label>
                  <Select onValueChange={handleKhoaChange} value={form.watch("khoa")}>
                    <SelectTrigger id="khoa" className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.khoa && "border-red-500 focus-visible:ring-red-500")}><SelectValue placeholder="Chọn khoa" /></SelectTrigger>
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
                  <Label htmlFor="boMon" className="text-sm font-medium text-gray-700">Bộ môn</Label>
                  <Select onValueChange={(value) => { form.clearErrors("boMon"); form.setValue("boMon", value) }} value={form.watch("boMon")} disabled={!form.watch("khoa")}>
                    <SelectTrigger id="boMon" className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.boMon && "border-red-500 focus-visible:ring-red-500")}><SelectValue placeholder={form.watch("khoa") ? "Chọn bộ môn" : "Vui lòng chọn khoa trước"} /></SelectTrigger>
                    <SelectContent>{boMonOptions.map((boMon) => (<SelectItem key={boMon} value={boMon}>{boMon}</SelectItem>))}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-6">
                <Label htmlFor="dinhMuc" className="text-sm font-medium text-gray-700">Định mức lao động của giảng viên</Label>
                <p className="text-sm font-medium text-gray-500">Ví dụ: Lê Văn Hùng = ((6 tháng giảng viên chính * (225/10)) + (2 tháng giảng viên cao cấp * 310/10) +  (3 tháng giảng viên cao cấp * 310/10)*30% Phó Phòng) -  6 giờ chủ tịch công đoàn bộ phận = 218.9 giờ. </p>
                <Input id="dinhMuc" {...registerWithClear("dinhMuc")} placeholder="Nhập định mức lao động" className={cn("mt-2 h-11 border-gray-200 shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500", form.formState.errors.dinhMuc && "border-red-500 focus-visible:ring-red-500")} />
              </div>
              <div className="mt-8">
                <div className="mb-4"><h3 className="text-sm font-semibold text-gray-950">Số lượng từng loại</h3><p className="mt-1 text-sm text-gray-500">Chọn từ 0 đến 20 mục cho mỗi nhóm sản phẩm.</p></div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {([["Đề tài", soLuongDeTai, setSoLuongDeTai] as const, ["Bài báo", soLuongBaiBao, setSoLuongBaiBao] as const, ["Sách/Giáo trình", soLuongSach, setSoLuongSach] as const, ["Hướng dẫn SV", soLuongHuongDanSV, setSoLuongHuongDanSV] as const, ["Giải thưởng", soLuongGiaiThuong, setSoLuongGiaiThuong] as const]).map(([label, value, setter]) => (
                    <div key={label} className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                      <Label className="text-sm font-medium text-gray-700">{label}</Label>
                      <div className="mt-2 flex h-10 items-center overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm focus-within:ring-2 focus-within:ring-amber-500">
                        <button type="button" onClick={() => setter(Math.max(0, value - 1))} className="h-full px-3 text-lg font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900">−</button>
                        <input type="number" min={0} max={20} value={value} onChange={(e) => setter(Number(e.target.value))} className="hide-spinner h-full min-w-0 flex-1 border-x border-gray-200 text-center text-sm font-semibold text-gray-950 outline-none" />
                        <button type="button" onClick={() => setter(Math.min(20, value + 1))} className="h-full px-3 text-lg font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900">+</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>
          )}

          {currentStep === 2 && <StepItems title="Danh sách đề tài" items={deTaiList} onRemove={removeDeTai} canRemove={deTaiList.length > 1} label="Đề tài" render={(deTai) => <DeTaiForm deTai={deTai} updateDeTai={updateDeTai} errors={invalidItems[deTai.id]} />} />}
          {currentStep === 3 && <StepItems title="Danh sách bài báo" items={baiBaoList} onRemove={removeBaiBao} canRemove={baiBaoList.length > 1} label="Bài báo" render={(baiBao) => <BaiBaoForm baiBao={baiBao} updateBaiBao={updateBaiBao} errors={invalidItems[baiBao.id]} />} />}
          {currentStep === 4 && <StepItems title="Danh sách sách/giáo trình/TLTK" items={sachList} onRemove={removeSach} canRemove={sachList.length > 1} label="Sách/Giáo trình" render={(sach) => <SachForm sach={sach} updateSach={updateSach} errors={invalidItems[sach.id]} />} />}
          {currentStep === 5 && <StepItems title="Danh sách hướng dẫn SV NCKH" items={huongDanSVList} onRemove={removeHuongDanSV} canRemove={huongDanSVList.length > 1} label="Hướng dẫn SV" render={(huongDanSV) => <HuongDanSVForm huongDanSV={huongDanSV} updateHuongDanSV={updateHuongDanSV} errors={invalidItems[huongDanSV.id]} />} />}
          {currentStep === 6 && <StepItems title="Danh sách giải thưởng KHCN" items={giaiThuongList} onRemove={removeGiaiThuong} canRemove={giaiThuongList.length > 1} label="Giải thưởng" render={(giaiThuong) => <GiaiThuongForm giaiThuong={giaiThuong} updateGiaiThuong={updateGiaiThuong} errors={invalidItems[giaiThuong.id]} />} />}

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
                                <dd className="font-medium text-gray-950">{renderValue(item[key as keyof typeof item])}</dd>
                              </div>
                            ))}
                            <div>
                              <dt className="text-gray-500">Tài liệu đính kèm</dt>
                              <dd className="font-medium text-gray-950">{item.taiLieu?.length || (item as UploadableItem).taiLieuPaths?.length || 0} file</dd>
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

          {currentStep === 7 && uploadProgress && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center justify-between gap-3 text-sm font-medium text-amber-900">
                <span>Đang tải minh chứng: {uploadProgress.uploaded}/{uploadProgress.total} file</span>
                <span>{uploadProgress.percent}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-amber-100">
                <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${uploadProgress.percent}%` }} />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-200 pt-6">
            <Button type="button" variant="outline" onClick={goToPrev} disabled={isFirstStep || isSubmitting} className="flex items-center gap-2 border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50"><ChevronLeft className="h-4 w-4" />Quay lại</Button>
            {!isLastStep && <Button type="button" onClick={handleNext} className="flex items-center gap-2 bg-gray-900 text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500">Tiếp theo<ChevronRight className="h-4 w-4" /></Button>}
            {currentStep === 7 && !isSubmitting && <Button type="button" onClick={form.handleSubmit(handleSubmitAll)} className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-amber-500">Lưu tất cả thông tin</Button>}
            {currentStep === 7 && isSubmitting && <Button type="button" disabled className="flex items-center gap-2 bg-gray-900 px-6 py-5 text-base font-semibold text-white shadow-sm"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Đang lưu...</Button>}
          </div>
        </div>
      </form>
    </Form>
  )
}


type StepItemsProps<T extends { id: string }> = {
  title: string
  items: T[]
  onRemove: (id: string) => void
  canRemove: boolean
  label: string
  render: (item: T) => React.ReactNode
}

function StepItems<T extends { id: string }>({ title, items, onRemove, canRemove, label, render }: StepItemsProps<T>) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-gray-950">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">Điền thông tin chi tiết cho từng mục đã khai báo.</p>
      </div>
      {items.map((item, index) => (
        <Card key={item.id} className="relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-colors">
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-2 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">{index + 1}</span>
              <h3 className="text-sm font-semibold text-gray-950">{label}</h3>
            </div>
            {canRemove && (
              <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(item.id)} className="h-8 w-8 text-gray-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          <CardContent className="p-5">{render(item)}</CardContent>
        </Card>
      ))}
    </div>
  )
}
