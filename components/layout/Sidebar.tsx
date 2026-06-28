"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  DollarSign,
  MessageSquare,
  BarChart3,
  Settings,
  UserCog,
  GraduationCap,
  Building2,
  School,
  AlertCircle,
  Bell,
  CreditCard,
  Receipt,
  X,
  BarChart2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import type { RoleName } from "@prisma/client"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: RoleName[]
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard",       href: "/dashboard",            icon: LayoutDashboard, roles: ["SUPER_ADMIN","ADMIN","TEACHER","ACCOUNTANT","RECEPTIONIST","SMS_MANAGER","READ_ONLY"] },
  { label: "Students",        href: "/dashboard/students",   icon: GraduationCap,   roles: ["SUPER_ADMIN","ADMIN","RECEPTIONIST","READ_ONLY"] },
  { label: "Classes & Batches", href: "/dashboard/classes",  icon: School,          roles: ["SUPER_ADMIN","ADMIN","TEACHER","READ_ONLY"] },
  { label: "Examinations",    href: "/dashboard/exams",      icon: ClipboardList,   roles: ["SUPER_ADMIN","ADMIN","TEACHER","READ_ONLY"] },
  { label: "Result",          href: "/dashboard/result",     icon: BarChart2,       roles: ["SUPER_ADMIN","ADMIN","TEACHER","READ_ONLY"] },
  { label: "Guardians",       href: "/dashboard/guardians",  icon: Users,           roles: ["SUPER_ADMIN","ADMIN","RECEPTIONIST"] },
  { label: "Fees & Payments", href: "/dashboard/fees",       icon: DollarSign,      roles: ["SUPER_ADMIN","ADMIN","ACCOUNTANT"] },
  { label: "Due Report",      href: "/dashboard/dues",       icon: AlertCircle,     roles: ["SUPER_ADMIN","ADMIN","ACCOUNTANT"] },
  { label: "Fee Status",      href: "/dashboard/fee-status", icon: CreditCard,      roles: ["SUPER_ADMIN","ADMIN","ACCOUNTANT"] },
  { label: "Expenses",        href: "/dashboard/expenses",   icon: Receipt,         roles: ["SUPER_ADMIN","ADMIN","ACCOUNTANT"] },
  { label: "SMS Logs",        href: "/dashboard/sms",        icon: MessageSquare,   roles: ["SUPER_ADMIN","ADMIN","SMS_MANAGER"] },
  { label: "Notices",         href: "/dashboard/notices",    icon: Bell,            roles: ["SUPER_ADMIN","ADMIN","SMS_MANAGER"] },
  { label: "Reports",         href: "/dashboard/reports",    icon: BarChart3,       roles: ["SUPER_ADMIN","ADMIN","ACCOUNTANT","READ_ONLY"] },
  { label: "Staff / Users",   href: "/dashboard/staff",      icon: UserCog,         roles: ["SUPER_ADMIN"] },
  { label: "Settings",        href: "/dashboard/settings",   icon: Settings,        roles: ["SUPER_ADMIN"] },
  { label: "Organizations",   href: "/dashboard/organizations", icon: Building2,    roles: ["SUPER_ADMIN"] },
]

interface SidebarProps {
  role: RoleName
  open?: boolean
  onClose?: () => void
  collapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ role, open = false, onClose, collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(role))

  return (
    <aside
      className={cn(
        "bg-[#1A2E6B] flex flex-col h-screen z-50 flex-shrink-0",
        // Mobile: fixed overlay; Desktop: static
        "fixed inset-y-0 left-0 transform lg:static lg:translate-x-0",
        // Width: always 256px on mobile, responsive on desktop
        "w-64",
        collapsed && "lg:w-16",
        // Smooth width + slide transitions
        "transition-[width,transform] duration-200 ease-in-out",
        // Mobile open/close via transform
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      {/* ── Logo ──────────────────────────────────────────────── */}
      <div
        className={cn(
          "flex items-center border-b border-white/[0.08] flex-shrink-0 overflow-hidden",
          // Mobile always padded; desktop collapses
          "px-4 py-5 gap-3",
          collapsed && "lg:justify-center lg:px-0 lg:py-4 lg:gap-0"
        )}
      >
        <Image
          src="/St-philipes-main-logo.png"
          alt="St. Philipe"
          width={56}
          height={56}
          className={cn(
            "object-contain flex-shrink-0 transition-all duration-200",
            collapsed ? "w-14 h-14 lg:w-8 lg:h-8" : "w-14 h-14"
          )}
        />

        {/* Text label — always visible on mobile, hidden on desktop when collapsed */}
        <div className={cn("overflow-hidden min-w-0 flex-1 transition-all duration-200", collapsed && "lg:hidden")}>
          <p className="text-white text-sm font-bold leading-tight truncate">John sir&apos;s insights</p>
          <p className="text-[#3DB8E8] text-xs truncate">Management System</p>
        </div>

        {/* Mobile-only close button */}
        <button
          onClick={onClose}
          className={cn("lg:hidden text-white/70 hover:text-white p-1 -mr-1 flex-shrink-0", collapsed && "hidden")}
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* ── Nav ───────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 overflow-x-hidden">
        {visibleItems.map(item => {
          const Icon = item.icon
          const isActive = item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              // title shows as native tooltip when collapsed (desktop only)
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center py-2.5 rounded-lg mb-0.5 text-sm transition-all",
                // Mobile always has gap+padding; desktop collapses to centered
                "gap-3 px-3",
                collapsed && "lg:justify-center lg:px-0 lg:gap-0",
                isActive
                  ? "bg-white/[0.12] text-white font-semibold [box-shadow:inset_3px_0_0_#C8922A]"
                  : "text-white/70 hover:bg-white/[0.08] hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {/* Label hidden on desktop when collapsed */}
              <span className={cn("truncate", collapsed && "lg:hidden")}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>

      {/* ── Bottom: footer + collapse toggle ─────────────────── */}
      <div className="border-t border-white/[0.08] flex-shrink-0">
        {/* Footer tagline — hidden on desktop when collapsed */}
        <div className={cn("px-4 pt-3 pb-1", collapsed && "lg:hidden")}>
          <p className="text-[#C8922A]/60 text-[10px] text-center leading-relaxed font-medium tracking-wide uppercase">
            Unleash Your Potential
            <br />
            <span className="text-white/30 normal-case tracking-normal font-normal">Illuminate Your Path</span>
          </p>
        </div>

        {/* Desktop-only collapse toggle */}
        <div className="hidden lg:flex justify-center py-2">
          <button
            onClick={onToggle}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/[0.08] transition-all"
          >
            {collapsed
              ? <ChevronRight className="w-4 h-4" />
              : <ChevronLeft  className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </aside>
  )
}
