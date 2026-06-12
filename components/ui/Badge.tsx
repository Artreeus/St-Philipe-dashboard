import { cn } from "@/lib/utils"

interface BadgeProps {
  children: React.ReactNode
  variant?: "active" | "inactive" | "primary" | "secondary" | "accent" | "warning" | "success" | "destructive"
  className?: string
}

const VARIANTS = {
  active:      "bg-green-100 text-green-700 border-green-200",
  inactive:    "bg-gray-100 text-gray-500 border-gray-200",
  primary:     "bg-[#1A2E6B]/10 text-[#1A2E6B] border-[#1A2E6B]/20",
  secondary:   "bg-[#3DB8E8]/10 text-[#1A2E6B] border-[#3DB8E8]/20",
  accent:      "bg-[#C8922A]/10 text-[#C8922A] border-[#C8922A]/20",
  warning:     "bg-amber-100 text-amber-700 border-amber-200",
  success:     "bg-green-100 text-green-700 border-green-200",
  destructive: "bg-red-100 text-red-700 border-red-200",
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
