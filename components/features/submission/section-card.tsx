import type { ReactNode } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SectionCardProps = {
  title: string
  description?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}

export function SectionCard({ title, description, children, className, action }: SectionCardProps) {
  return (
    <Card className={cn("rounded-xl border-gray-200 bg-white shadow-sm", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 border-b border-gray-100 px-6 py-5">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold tracking-tight text-gray-950">{title}</CardTitle>
          {description ? <p className="text-sm leading-6 text-gray-500">{description}</p> : null}
        </div>
        {action}
      </CardHeader>
      <CardContent className="p-6">{children}</CardContent>
    </Card>
  )
}
