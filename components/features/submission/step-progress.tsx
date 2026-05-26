import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

type StepProgressProps = {
  labels: string[]
  enabled: boolean[]
  currentStep: number
}

export function StepProgress({ labels, enabled, currentStep }: StepProgressProps) {
  const visibleSteps = labels
    .map((label, index) => ({ label, step: index + 1, enabled: enabled[index] }))
    .filter((item) => item.enabled)

  return (
    <div className="border-b border-gray-200 bg-gradient-to-r from-white via-gray-50/70 to-white px-6 py-5">
      <ol className="grid gap-4 md:grid-cols-4 xl:grid-cols-7">
        {visibleSteps.map((item, visibleIndex) => {
          const isActive = item.step === currentStep
          const isComplete = item.step < currentStep

          return (
            <li key={item.step} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold shadow-sm transition-colors",
                  isActive && "border-amber-500 bg-amber-500 text-white ring-4 ring-amber-100",
                  isComplete && "border-emerald-500 bg-emerald-500 text-white ring-4 ring-emerald-50",
                  !isActive && !isComplete && "border-gray-200 bg-white text-gray-500",
                )}
              >
                {isComplete ? <Check className="h-4 w-4" /> : visibleIndex + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block truncate text-sm font-medium",
                    isActive ? "text-gray-950" : "text-gray-500",
                  )}
                >
                  {item.label}
                </span>
                <span className="block text-xs text-gray-400">Bước {visibleIndex + 1}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
