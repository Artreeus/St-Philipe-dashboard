import { cn } from "@/lib/utils"

interface BadgeProps {
  children: React.ReactNode
  variant?: "active" | "inactive" | "primary" | "secondary" | "accent" | "warning" | "success" | "destructive"
  className?: string
}

const VARIANTS = {
  active:      "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive:    "bg-slate-100 text-slate-500 border-slate-200",
  primary:     "bg-[#1A2E6B]/8 text-[#1A2E6B] border-[#1A2E6B]/15",
  secondary:   "bg-[#3DB8E8]/10 text-[#1A6A8A] border-[#3DB8E8]/25",
  accent:      "bg-[#C8922A]/10 text-[#9A6B18] border-[#C8922A]/25",
  warning:     "bg-amber-50 text-amber-700 border-amber-200",
  success:     "bg-emerald-50 text-emerald-700 border-emerald-200",
  destructive: "bg-red-50 text-red-700 border-red-200",
}

export function Badge({ children, variant = "primary", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
