"use client"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft, Loader2 } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Invalid email address or password combination.")
        setLoading(false)
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 font-sans">
      
      {/* Left Column: Premium Brand Panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:col-span-7 relative bg-gradient-to-br from-[#0c1635] via-[#1A2E6B] to-[#3DB8E8]/70 overflow-hidden flex-col justify-between p-12 text-white">
        
        {/* Soft glowing ambient light blobs */}
        <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-400/20 blur-[130px] pointer-events-none" />
        
        {/* Top bar: Back to Home Link */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white text-xs font-semibold uppercase tracking-wider bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl backdrop-blur-md transition-all hover:-translate-x-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>

        {/* Center: Branding & Mission Statement */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10 max-w-xl space-y-6"
        >
          <div className="w-20 h-20 rounded-2xl bg-white p-1 flex items-center justify-center shadow-2xl shadow-blue-950/40">
            <Image
              src="/St-philipes-main-logo.png"
              alt="St. Philipe Academic"
              width={72}
              height={72}
              className="rounded-xl object-contain"
              priority
            />
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
              Unleash Your Potential, <br />
              <span className="bg-gradient-to-r from-[#3DB8E8] to-white bg-clip-text text-transparent">
                Illuminate Your Path
              </span>
            </h1>
            <p className="text-white/75 text-base leading-relaxed">
              Log in to the St. Philipe Academic Operations Portal. Manage student registries, track billing ledger activities, coordinate direct SMS alerts, and compile exam grade report cards.
            </p>
          </div>

          {/* Features checkmarks list */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            {[
              "Automated Grade Sheets",
              "Sms Alert Broadcaster",
              "Dynamic Billing Ledgers",
              "Granular User Permissions"
            ].map((text, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs text-white/85">
                <span className="w-4.5 h-4.5 rounded-full bg-white/10 flex items-center justify-center text-[#3DB8E8] font-bold text-[10px]">✓</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bottom bar: Footer Info */}
        <div className="relative z-10 text-[10px] text-white/50 font-mono flex items-center justify-between">
          <span>St. Philipe Academic Portal v2.4</span>
          <span>Verified SSL Encrypted connection</span>
        </div>
      </div>

      {/* Right Column: Interactive Login Container */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-slate-50">
        
        {/* Soft background glow for mobile */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none lg:hidden" />
        
        <div className="w-full max-w-md space-y-8 relative z-10">
          
          {/* Mobile brand header (shown only on mobile) */}
          <div className="lg:hidden flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-xl bg-white p-1 shadow-md border border-slate-200 flex items-center justify-center">
              <Image
                src="/St-philipes-main-logo.png"
                alt="St. Philipe Academic"
                width={56}
                height={56}
                className="rounded-lg object-contain animate-pulse"
                priority
              />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 leading-none">St. Philipe Academic</h2>
              <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase mt-1">Management Portal</p>
            </div>
          </div>

          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl shadow-slate-100"
          >
            <div className="space-y-1 mb-6 text-center lg:text-left">
              <h2 className="text-xl font-bold text-slate-900">Portal Login</h2>
              <p className="text-xs text-slate-400">Sign in with your administrative credentials to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Email Address */}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9.5 pr-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1A2E6B] focus:ring-4 focus:ring-[#1A2E6B]/5 transition-all"
                    placeholder="admin@stphilipe.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9.5 pr-10 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1A2E6B] focus:ring-4 focus:ring-[#1A2E6B]/5 transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error Banner */}
              {error && (
                <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs p-3 rounded-xl transition-all duration-200 animate-shake">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#1A2E6B] hover:bg-[#152557] text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-950/10 hover:shadow-blue-950/25 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-4 active:scale-98"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <span>Sign In to Portal</span>
                )}
              </button>
            </form>
          </motion.div>

          {/* Footer citation */}
          <div className="text-center space-y-1 pt-2">
            <p className="text-[10px] text-slate-400">
              Authorized access only. Logins are audited and logged.
            </p>
            <Link href="/" className="text-xs text-[#3DB8E8] hover:text-[#1A2E6B] font-semibold transition-colors inline-flex items-center gap-1">
              ← Go back to main site
            </Link>
          </div>

        </div>
      </div>

    </div>
  )
}
