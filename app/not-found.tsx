'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'

export default function NotFound() {
  const [rotation, setRotation] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setRotation((prev) => (prev + 5) % 360)
    }, 50)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative z-50 flex flex-col items-center justify-center min-h-screen bg-slate-200 px-4 overflow-hidden">
      {/* Nội dung */}
      <div className="text-center bg-white p-10 rounded-xl border border-slate-400 shadow-lg max-w-md">
        <h1 className="flex items-center justify-center text-[100px] font-bold tracking-tight text-slate-950">
          4
          <div
            className="relative w-[80px] h-[80px] mx-1"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <Image
              src="/logo.png"
              alt="Logo trường đại học"
              fill
              className="object-contain"
            />
          </div>
          4
        </h1>
        <h2 className="text-xl font-bold mb-4 mt-2 text-slate-950 uppercase tracking-tight">
          Không tìm thấy trang yêu cầu
        </h2>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-base font-bold transition-colors shadow-sm"
        >
          Trở về trang chủ
          <svg
            className="ml-2 w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 8l4 4m0 0l-4 4m4-4H3"
            />
          </svg>
        </Link>
      </div>
    </div>
  )
}
