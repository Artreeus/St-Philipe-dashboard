import Link from "next/link"
import Image from "next/image"
import { ShieldX, Home, ArrowLeft, LogIn } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-[#EEF2FA] font-sans flex flex-col">

      {/* Branded header */}
      <header className="bg-white border-b border-[#E2EAF4] shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center">
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              src="/St-philipes-main-logo.png"
              alt="St. Philipe Academic"
              width={36}
              height={36}
              className="w-9 h-9 object-contain group-hover:scale-105 transition-transform"
            />
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-none tracking-tight">St. Philipe Academic</p>
              <p className="text-[10px] text-[#3DB8E8] font-semibold tracking-wider uppercase mt-0.5">Management Portal</p>
            </div>
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-6 py-16 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#1A2E6B]/5 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full bg-[#3DB8E8]/5 blur-[120px]" />
          <div className="absolute top-[40%] left-[40%] w-[300px] h-[300px] rounded-full bg-red-500/3 blur-[100px]" />
        </div>

        <div className="relative z-10 text-center max-w-md space-y-8">

          {/* Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-3xl bg-red-50 border border-red-100 flex items-center justify-center shadow-lg shadow-red-100/60">
                <ShieldX className="w-12 h-12 text-red-500" />
              </div>
              <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#1A2E6B] flex items-center justify-center shadow-md">
                <span className="text-white text-[9px] font-black tracking-tight">403</span>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight">Access Denied</h1>
            <p className="text-gray-500 text-sm leading-relaxed">
              You do not have the required permissions to view this page.
              If you believe this is a mistake, please contact your system administrator.
            </p>
          </div>

          {/* Error detail card */}
          <div className="bg-white border border-[#E2EAF4] rounded-2xl px-6 py-5 shadow-sm text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Error Code</span>
              <span className="bg-red-50 text-red-500 border border-red-100 px-3 py-1 rounded-lg text-[10px] font-bold font-mono">
                HTTP 403 FORBIDDEN
              </span>
            </div>
            <div className="h-px bg-[#E2EAF4]" />
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Your account role does not have access to this resource. All access
              attempts are logged for security and audit purposes.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 bg-[#1A2E6B] hover:bg-[#152557] text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-[#1A2E6B]/20 hover:-translate-y-0.5 transition-all duration-200 text-sm"
            >
              <Home className="w-4 h-4" /> Back to Home
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 bg-white border border-[#E2EAF4] hover:border-[#1A2E6B]/20 text-[#1A2E6B] font-semibold px-6 py-3 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#1A2E6B] font-medium transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" /> Sign in with a different account
          </Link>
        </div>
      </main>

      {/* Footer bar */}
      <footer className="bg-white border-t border-[#E2EAF4] py-3 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-[10px] text-gray-400 font-mono">
          <span>© 2026 St. Philipe Academic. All rights reserved.</span>
          <span className="flex items-center gap-3">
            <span>
              Developed by{" "}
              <a href="https://hasan0481.netlify.app/" target="_blank" rel="noopener noreferrer"
                className="text-gray-500 hover:text-[#1A2E6B] font-semibold transition-colors not-italic">
                Mahamudul Hasan
              </a>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              SSL Encrypted
            </span>
          </span>
        </div>
      </footer>
    </div>
  )
}
