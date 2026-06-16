"use client"
import { signOut } from "next-auth/react"
import { LogOut, Menu } from "lucide-react"
import type { RoleName } from "@prisma/client"

const ROLE_LABELS: Record<RoleName, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  TEACHER: "Teacher",
  ACCOUNTANT: "Accountant",
  RECEPTIONIST: "Receptionist",
  SMS_MANAGER: "SMS Manager",
  READ_ONLY: "Read Only",
}

const ROLE_COLORS: Record<RoleName, string> = {
  SUPER_ADMIN: "bg-[#1A2E6B] text-white",
  ADMIN: "bg-[#3DB8E8] text-white",
  TEACHER: "bg-emerald-600 text-white",
  ACCOUNTANT: "bg-[#C8922A] text-white",
  RECEPTIONIST: "bg-purple-600 text-white",
  SMS_MANAGER: "bg-pink-600 text-white",
  READ_ONLY: "bg-gray-400 text-white",
}

const AVATAR_COLORS: Record<RoleName, string> = {
  SUPER_ADMIN: "bg-[#1A2E6B] text-white",
  ADMIN: "bg-[#3DB8E8] text-white",
  TEACHER: "bg-emerald-600 text-white",
  ACCOUNTANT: "bg-[#C8922A] text-white",
  RECEPTIONIST: "bg-purple-600 text-white",
  SMS_MANAGER: "bg-pink-600 text-white",
  READ_ONLY: "bg-gray-500 text-white",
}

interface TopbarProps {
  userName: string
  userEmail: string
  role: RoleName
  onMenuClick?: () => void
}

export function Topbar({ userName, userEmail, role, onMenuClick }: TopbarProps) {
  const initial = userName.charAt(0).toUpperCase()

  return (
    <header className="h-14 bg-gray-50 border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-gray-600 hover:text-[#1A2E6B] p-1.5 -ml-1.5 rounded-lg hover:bg-gray-200/60 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-3 ml-auto">
        {/* Role badge */}
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ROLE_COLORS[role]}`}>
          {ROLE_LABELS[role]}
        </span>

        {/* User info */}
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${AVATAR_COLORS[role]}`}>
            {initial}
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-gray-900 leading-tight">{userName}</p>
            <p className="text-xs text-gray-400 leading-tight">{userEmail}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 transition-colors ml-1 px-2.5 py-1.5 rounded-lg hover:bg-red-50"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
