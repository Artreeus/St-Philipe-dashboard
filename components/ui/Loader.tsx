import Image from "next/image"
import { cn } from "@/lib/utils"

interface LoaderProps {
  variant?: "page" | "section"
  label?: string
}

export function Loader({ variant = "section", label }: LoaderProps) {
  const isPage = variant === "page"

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-5",
        isPage ? "fixed inset-0 z-50 bg-[#EEF2FA]" : "min-h-[50vh] w-full"
      )}
    >
      {/* Ring + logo */}
      <div className={cn("relative flex-shrink-0", isPage ? "w-24 h-24" : "w-16 h-16")}>

        {/*
          Rotate a <div> wrapper, NOT the <svg> directly.
          SVG elements default to transform-origin: 0 0 so rotating the svg
          itself spins around the top-left corner. A <div> defaults to 50% 50%
          which is the centre — exactly what we need.
        */}
        <div
          className="absolute inset-0 animate-spin"
          style={{ animationDuration: "0.9s" }}
        >
          <svg className="w-full h-full" viewBox="0 0 100 100" aria-hidden>
            {/* Full track */}
            <circle cx="50" cy="50" r="44" fill="none" stroke="#E2EAF4" strokeWidth="5" />
            {/* Gold arc — ~1/4 of circumference, starting at 12 o'clock */}
            <circle
              cx="50" cy="50" r="44"
              fill="none"
              stroke="#C8922A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="69 207"
              transform="rotate(-90 50 50)"
            />
          </svg>
        </div>

        {/* App logo — pulses gently while the ring spins */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src="/St-philipes-main-logo.png"
            alt="St. Philipe Academic"
            width={isPage ? 52 : 36}
            height={isPage ? 52 : 36}
            className="object-contain animate-pulse"
            style={{ animationDuration: "2.4s" }}
          />
        </div>
      </div>

      {/* Label */}
      <div className="text-center">
        <p className={cn("font-semibold text-[#1A2E6B] tracking-tight", isPage ? "text-sm" : "text-xs")}>
          {label ?? (isPage ? "St. Philipe Academic" : "Loading…")}
        </p>
        {isPage && (
          <p className="text-[11px] text-gray-400 mt-0.5">Management System</p>
        )}
      </div>
    </div>
  )
}
