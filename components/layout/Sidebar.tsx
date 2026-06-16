"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  BookOpen,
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
} from "lucide-react"
import type { RoleName } from "@prisma/client"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: RoleName[]
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "ADMIN", "TEACHER", "ACCOUNTANT", "RECEPTIONIST", "SMS_MANAGER", "READ_ONLY"],
  },
  {
    label: "Students",
    href: "/dashboard/students",
    icon: GraduationCap,
    roles: ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST", "READ_ONLY"],
  },
  {
    label: "Classes & Batches",
    href: "/dashboard/classes",
    icon: School,
    roles: ["SUPER_ADMIN", "ADMIN", "TEACHER", "READ_ONLY"],
  },
  {
    label: "Examinations",
    href: "/dashboard/exams",
    icon: ClipboardList,
    roles: ["SUPER_ADMIN", "ADMIN", "TEACHER", "READ_ONLY"],
  },
  {
    label: "Guardians",
    href: "/dashboard/guardians",
    icon: Users,
    roles: ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST"],
  },
  {
    label: "Fees & Payments",
    href: "/dashboard/fees",
    icon: DollarSign,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  },
  {
    label: "Due Report",
    href: "/dashboard/dues",
    icon: AlertCircle,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  },
  {
    label: "Fee Status",
    href: "/dashboard/fee-status",
    icon: CreditCard,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  },
  {
    label: "Expenses",
    href: "/dashboard/expenses",
    icon: Receipt,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  },
  {
    label: "SMS Logs",
    href: "/dashboard/sms",
    icon: MessageSquare,
    roles: ["SUPER_ADMIN", "ADMIN", "SMS_MANAGER"],
  },
  {
    label: "Notices",
    href: "/dashboard/notices",
    icon: Bell,
    roles: ["SUPER_ADMIN", "ADMIN", "SMS_MANAGER"],
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
    icon: BarChart3,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "READ_ONLY"],
  },
  {
    label: "Staff / Users",
    href: "/dashboard/staff",
    icon: UserCog,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Organizations",
    href: "/dashboard/organizations",
    icon: Building2,
    roles: ["SUPER_ADMIN"],
  },
]

interface SidebarProps {
  role: RoleName
  open?: boolean
  onClose?: () => void
}

export function Sidebar({ role, open = false, onClose }: SidebarProps) {
  const pathname = usePathname()

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role))

  return (
    <aside
      className={cn(
        "w-64 flex-shrink-0 bg-[#1A2E6B] flex flex-col h-screen z-50",
        "fixed inset-y-0 left-0 transform transition-transform duration-300 ease-in-out",
        "lg:static lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-3 border-b border-white/10">
        <Image
          src="/St-philipes-main-logo.png"
          alt="St. Philipe"
          width={56}
          height={56}
          className="w-14 h-14 object-contain flex-shrink-0"
        />
        <div className="overflow-hidden">
          <p className="text-white text-sm font-bold leading-tight truncate">
            St. Philipe Academic
          </p>
          <p className="text-[#3DB8E8] text-xs truncate">Management System</p>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden ml-auto text-white/70 hover:text-white p-1 -mr-1"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm transition-all",
                isActive
                  ? "bg-[#3DB8E8] text-white font-medium"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-white/10">
        <p className="text-white/40 text-[10px] text-center leading-relaxed">
          Unleash Your Potential,
          <br />
          Illuminate Your Path
        </p>
      </div>
    </aside>
  )
}
