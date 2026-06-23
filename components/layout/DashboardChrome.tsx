"use client"
import { useState, useEffect } from "react"
import { Sidebar } from "./Sidebar"
import { Topbar } from "./Topbar"
import { OrgContextBanner } from "./OrgContextBanner"
import type { RoleName } from "@prisma/client"

interface Props {
  role: RoleName
  name: string
  email: string
  activeOrgName: string | null
  exitRedirect: string
  children: React.ReactNode
}

export function DashboardChrome({ role, name, email, activeOrgName, exitRedirect, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  // Restore from localStorage after hydration (avoids SSR mismatch)
  useEffect(() => {
    const stored = localStorage.getItem("sidebar-collapsed")
    if (stored !== null) setCollapsed(stored === "true")
  }, [])

  function toggleCollapsed() {
    setCollapsed(prev => {
      const next = !prev
      localStorage.setItem("sidebar-collapsed", String(next))
      return next
    })
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role={role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggle={toggleCollapsed}
      />

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Topbar userName={name} userEmail={email} role={role} onMenuClick={() => setSidebarOpen(true)} />
        {activeOrgName && <OrgContextBanner orgName={activeOrgName} exitRedirect={exitRedirect} />}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-background">
          {children}
        </main>
      </div>
    </div>
  )
}
