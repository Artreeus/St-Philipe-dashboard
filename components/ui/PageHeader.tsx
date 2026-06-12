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
    <div className="mb-6 pb-5 border-b border-gray-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="flex items-center gap-1 text-xs text-gray-400 mb-2">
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
          <h1 className="text-2xl font-bold text-[#1A2E6B] leading-tight">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {action && <div className="flex-shrink-0 mt-1">{action}</div>}
      </div>
    </div>
  )
}
