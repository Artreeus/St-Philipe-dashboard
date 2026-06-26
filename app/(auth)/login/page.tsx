"use client"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Mail, Lock, Eye, EyeOff, AlertCircle,
  ArrowLeft, Loader2, ShieldCheck, ClipboardList, DollarSign, MessageSquare
} from "lucide-react"

const FEATURES = [
  { icon: ClipboardList, text: "Automated Grade Sheets" },
  { icon: MessageSquare, text: "SMS Alert Broadcaster" },
  { icon: DollarSign,   text: "Dynamic Billing Ledgers" },
  { icon: ShieldCheck,  text: "Granular Permissions" },
]

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail]               = useState("")
  const [password, setPassword]         = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]               = useState("")
  const [errorKey, setErrorKey]         = useState(0)
  const [loading, setLoading]           = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("Invalid email or password. Please try again.")
        setErrorKey(k => k + 1)
        setLoading(false)
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch {
      setError("An unexpected error occurred. Please try again.")
      setErrorKey(k => k + 1)
      setLoading(false)
    }
  }

  const inputCls = [
    "w-full py-2.5 text-sm text-gray-900 bg-white border border-[#D1D9E6] rounded-lg transition-all",
    "focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A]",
    "hover:border-[#B8C4D8] placeholder:text-gray-300",
  ].join(" ")

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#EEF2FA] font-sans">

      {/* ── Left brand panel (desktop only) ─────────────────── */}
      <div className="hidden lg:flex lg:col-span-7 relative bg-[#0B1629] overflow-hidden flex-col justify-between p-12 text-white">

        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-15%] w-[600px] h-[600px] rounded-full bg-[#1A2E6B]/60 blur-[100px]" />
          <div className="absolute bottom-[-15%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#1A2E6B]/40 blur-[120px]" />
          <div className="absolute top-[35%] right-[15%]  w-[280px] h-[280px] rounded-full bg-[#C8922A]/6  blur-[80px]" />
          {/* Subtle grid */}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        {/* Back link */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/50 hover:text-white text-xs font-semibold uppercase tracking-wider bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl transition-all hover:-translate-x-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>

        {/* Main branding */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10 space-y-8 max-w-lg"
        >
          {/* Logo + name */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-2xl shadow-black/30 flex-shrink-0">
              <Image
                src="/St-philipes-main-logo.png"
                alt="St. Philipe Academic"
                width={52}
                height={52}
                className="object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-white font-bold text-base leading-tight">St. Philipe Academic</p>
              <p className="text-[#3DB8E8]/60 text-xs font-semibold tracking-widest uppercase mt-0.5">Management System</p>
            </div>
          </div>

          {/* Headline */}
          <div className="space-y-4">
            <div className="w-10 h-[3px] rounded-full bg-[#C8922A]" />
            <h1 className="text-4xl font-extrabold tracking-tight leading-[1.15]">
              Unleash Your Potential,<br />
              <span className="text-[#C8922A]">Illuminate Your Path</span>
            </h1>
            <p className="text-white/55 text-sm leading-relaxed">
              Log in to manage student registries, track billing activities, coordinate SMS alerts, and compile exam grade reports — all from one unified portal.
            </p>
          </div>

          {/* Feature tiles */}
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] rounded-xl px-3 py-2.5 transition-colors">
                <div className="w-7 h-7 rounded-lg bg-[#C8922A]/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-3.5 h-3.5 text-[#C8922A]" />
                </div>
                <span className="text-xs text-white/75 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Status bar */}
        <div className="relative z-10 flex items-center justify-between text-[10px] text-white/25 font-mono border-t border-white/[0.06] pt-4">
          <span>St. Philipe Academic Portal v2.4</span>
          <div className="flex items-center gap-3">
            <Link href="/features" className="text-white/25 hover:text-white/60 transition-colors underline underline-offset-2">
              Features Guide
            </Link>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              SSL Encrypted
            </span>
          </div>
        </div>
      </div>

      {/* ── Right form panel ─────────────────────────────────── */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        {/* Ambient glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#3DB8E8]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#C8922A]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md space-y-6 relative z-10">

          {/* Mobile logo (only visible on mobile) */}
          <div className="lg:hidden flex flex-col items-center text-center space-y-3 pb-2">
            <Image
              src="/St-philipes-main-logo.png"
              alt="St. Philipe Academic"
              width={56}
              height={56}
              className="object-contain"
              priority
            />
            <div>
              <p className="text-base font-bold text-[#1A2E6B] leading-tight">St. Philipe Academic</p>
              <p className="text-xs text-gray-400 font-semibold tracking-wide uppercase mt-0.5">Management Portal</p>
            </div>
          </div>

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="bg-white rounded-2xl border border-[#E2EAF4] shadow-[0_4px_24px_rgba(26,46,107,0.08)] overflow-hidden"
          >
            {/* Card header */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-[#E2EAF4] bg-[#F7F9FD]">
              <div className="w-[3px] h-5 rounded-full bg-[#C8922A] flex-shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-[#1A2E6B] leading-tight tracking-tight">Welcome Back</h2>
                <p className="text-[11px] text-gray-400 mt-0.5">Sign in with your administrative credentials</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="admin@stphilipe.com"
                    className={`${inputCls} pl-10 pr-4`}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className={`${inputCls} pl-10 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error — framer-motion shake on each new error */}
              {error && (
                <motion.div
                  key={errorKey}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, x: [-6, 5, -5, 5, 0] }}
                  transition={{ duration: 0.4 }}
                  className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-semibold py-3 px-4 rounded-xl shadow-sm shadow-[#C8922A]/20 hover:shadow-[#C8922A]/30 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2 active:scale-[0.98]"
              >
                {loading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying Credentials…</>
                  : "Sign In to Portal"}
              </button>
            </form>
          </motion.div>

          {/* Footer links */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-[#1A2E6B]/50 hover:text-[#1A2E6B] font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to main site
              </Link>
              <span className="text-[#E2EAF4]">|</span>
              <Link
                href="/features"
                className="inline-flex items-center gap-1 text-xs text-[#1A2E6B]/40 hover:text-[#1A2E6B] font-semibold transition-colors"
              >
                Features Guide →
              </Link>
            </div>
            <p className="text-[10px] text-gray-400">
              Authorized access only. All logins are audited and logged.
            </p>
            <p className="text-[10px] text-gray-400">
              Developed by{" "}
              <a href="https://hasan0481.netlify.app/" target="_blank" rel="noopener noreferrer"
                className="text-[#1A2E6B]/60 hover:text-[#1A2E6B] font-semibold transition-colors">
                Mahamudul Hasan
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
