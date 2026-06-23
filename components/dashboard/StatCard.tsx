import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  color?: "primary" | "secondary" | "accent" | "success" | "destructive"
}

const COLOR_MAP = {
  primary:     { bg: "bg-[#1A2E6B]/10",  icon: "text-[#1A2E6B]",  border: "border-l-[#1A2E6B]",  grad: "from-[#1A2E6B]/5"  },
  secondary:   { bg: "bg-[#3DB8E8]/10",  icon: "text-[#3DB8E8]",  border: "border-l-[#3DB8E8]",  grad: "from-[#3DB8E8]/5"  },
  accent:      { bg: "bg-[#C8922A]/10",  icon: "text-[#C8922A]",  border: "border-l-[#C8922A]",  grad: "from-[#C8922A]/5"  },
  success:     { bg: "bg-green-100",     icon: "text-green-600",  border: "border-l-green-500",  grad: "from-green-50"     },
  destructive: { bg: "bg-red-100",       icon: "text-red-600",    border: "border-l-red-500",    grad: "from-red-50"       },
}

export function StatCard({ title, value, subtitle, icon: Icon, color = "primary" }: StatCardProps) {
  const c = COLOR_MAP[color]
  return (
    <div className={cn(
      "bg-white rounded-xl border border-[#E2EAF4] border-l-4 p-5 flex items-start gap-4",
      "bg-gradient-to-br to-white shadow-[0_1px_4px_rgba(26,46,107,0.06)]",
      c.border, c.grad
    )}>
      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", c.bg)}>
        <Icon className={cn("w-5 h-5", c.icon)} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-widest truncate">{title}</p>
        <p className="text-3xl font-bold text-[#1A2E6B] mt-0.5 leading-none tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1 truncate">{subtitle}</p>}
      </div>
    </div>
  )
}
