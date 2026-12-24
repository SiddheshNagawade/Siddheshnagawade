import { cn } from "@/lib/utils"

/**
 * A short piece of the site's line, always travelling: "still working on it".
 * It moves by CSS alone, so it keeps going even while the page is busy.
 */
export function Wave({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("block h-6 w-[120px] overflow-hidden", className)}>
      <svg className="wave block h-6 w-[180px]" viewBox="0 0 180 24" fill="none">
        <path d="M-15 12q15-16 30 0t30 0 30 0 30 0 30 0 30 0 30 0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </span>
  )
}
