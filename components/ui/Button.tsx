import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  loading?: boolean
  children: React.ReactNode
}

const VARIANTS = {
  primary:     "bg-[#1A2E6B] text-white hover:bg-[#243d8f] border-transparent",
  secondary:   "bg-[#3DB8E8] text-white hover:bg-[#2da8d8] border-transparent",
  outline:     "bg-white text-[#1A2E6B] border-[#1A2E6B]/30 hover:bg-[#1A2E6B]/5",
  ghost:       "bg-transparent text-gray-600 border-transparent hover:bg-gray-100",
  destructive: "bg-red-600 text-white hover:bg-red-700 border-transparent",
}
const SIZES = {
  sm:  "px-3 py-1.5 text-xs",
  md:  "px-4 py-2 text-sm",
  lg:  "px-5 py-2.5 text-sm",
}

export function Button({ variant = "primary", size = "md", loading, children, className, disabled, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium rounded-lg border transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  )
}
