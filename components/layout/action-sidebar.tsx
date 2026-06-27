import Link from "next/link"
import { BookOpen, Database, FileText } from "lucide-react"

const actions = [
  { href: "/", label: "Nộp hồ sơ", icon: FileText },
  { href: "/data", label: "Xem dữ liệu", icon: Database },
  { href: "/img/huong-dan-su-dung-he-thong-QLKH.pdf", label: "Hướng dẫn", icon: BookOpen, external: true },
]

export default function ActionSidebar() {
  return (
    <aside className="fixed bottom-6 right-6 z-50 hidden sm:flex" aria-label="Thao tác nhanh">
      <div className="flex items-center gap-2 rounded-full border border-gray-200/80 bg-white/95 p-2 shadow-[0_12px_40px_rgba(15,23,42,0.18)] backdrop-blur">
        {actions.map((action, index) => {
          const Icon = action.icon
          const isFirst = index === 0
          const isLast = index === actions.length - 1
          const tooltipPosition = isFirst ? "left-0" : isLast ? "right-0" : "left-1/2 -translate-x-1/2"
          const arrowPosition = isFirst ? "left-6" : isLast ? "right-6" : "left-1/2 -translate-x-1/2"

          return (
            <Link
              key={action.href}
              href={action.href}
              target={action.external ? "_blank" : undefined}
              rel={action.external ? "noopener noreferrer" : undefined}
              aria-label={action.label}
              className="group relative inline-flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <span
                className={`pointer-events-none absolute bottom-full z-50 mb-3 whitespace-nowrap rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm font-semibold text-white opacity-0 shadow-xl transition-all duration-150 group-hover:-translate-y-1 group-hover:opacity-100 group-focus-visible:-translate-y-1 group-focus-visible:opacity-100 ${tooltipPosition}`}
              >
                {action.label}
                <span className={`absolute top-full h-2.5 w-2.5 -translate-y-1 rotate-45 border-b border-r border-gray-800 bg-gray-950 ${arrowPosition}`} />
              </span>
              <Icon className="h-5 w-5" />
            </Link>
          )
        })}
      </div>
    </aside>
  )
}
