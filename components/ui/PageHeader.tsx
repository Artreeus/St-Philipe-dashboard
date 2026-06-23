import Link from "next/link"
import { ChevronRight } from "lucide-react"

interface Breadcrumb { label: string; href?: string }

interface PageHeaderProps {
  title: string
  subtitle?: string
  breadcrumbs?: Breadcrumb[]
  action?: React.ReactNode
}

export function PageHeader({ title, subtitle, breadcrumbs, action }: PageHeaderProps) {
  return (
    <div className="mb-6 pb-5 border-b border-[#E2EAF4]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-stretch gap-3 min-w-0">
          {/* Signature gold accent bar */}
          <div className="w-[3px] rounded-full bg-[#C8922A] flex-shrink-0 self-stretch min-h-[2rem]" />
          <div className="min-w-0">
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav className="flex items-center gap-1 text-xs text-gray-400 mb-1.5">
                {breadcrumbs.map((crumb, i) => (
                  <span key={i} className="flex items-center gap-1">
                    {i > 0 && <ChevronRight className="w-3 h-3 text-gray-300" />}
                    {crumb.href ? (
                      <Link href={crumb.href} className="hover:text-[#1A2E6B] transition-colors font-medium">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-gray-500 font-medium">{crumb.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            )}
            <h1 className="text-2xl font-bold text-[#1A2E6B] leading-tight tracking-tight">{title}</h1>
            {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="flex-shrink-0 mt-1">{action}</div>}
      </div>
    </div>
  )
}
