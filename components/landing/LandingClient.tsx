"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import {
  GraduationCap, ClipboardList, DollarSign, MessageSquare,
  BarChart3, ShieldCheck, ArrowRight, Users,
  Send, Sparkles, Check, Activity, Smartphone, Play,
  Menu, X, ChevronRight,
} from "lucide-react"

const FEATURES = [
  { icon: GraduationCap, title: "Student Management",  desc: "Enroll and manage student profiles, photos, guardians, and academic history in one place." },
  { icon: ClipboardList,  title: "Exams & Results",    desc: "Create exams, enter marks, auto-calculate grades and ranks, and publish results instantly." },
  { icon: DollarSign,     title: "Fee Tracking",        desc: "Assign fees, record payments, generate receipts, and monitor dues with one-click reports." },
  { icon: MessageSquare,  title: "SMS Notifications",   desc: "Send bulk SMS to students and guardians using templates. Track delivery status in real time." },
  { icon: BarChart3,      title: "Reports & Analytics", desc: "Generate student, fee, exam, and SMS reports with CSV export and dashboard charts." },
  { icon: ShieldCheck,    title: "Multi-Role Access",   desc: "7 roles — Super Admin to Read-Only. Every user sees exactly what they need, nothing more." },
]

const STATS = [
  { label: "Active Students", value: "1,200+", description: "Enrolled & Managed" },
  { label: "Result Cards",    value: "99.8%",  description: "Automated Accuracy" },
  { label: "SMS Alerts",      value: "Instant", description: "Carrier Grade Delivery" },
  { label: "Role Segregation", value: "7 Levels", description: "Granular Security" },
]

const NAV_LINKS = [
  { label: "Features",    href: "/features" },
  { label: "Playground",  href: "#interactive-playground" },
]

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }

export function LandingClient() {
  const [activeTab,      setActiveTab]      = useState("students")
  const [smsText,        setSmsText]        = useState("Dear Guardian, Sazzad Hossain obtained 85 marks in English Weekly Test. Rank: 3rd. Status: Passed.")
  const [smsPhone,       setSmsPhone]       = useState("+880 1712-345678")
  const [smsSending,     setSmsSending]     = useState(false)
  const [smsSentLogs,    setSmsSentLogs]    = useState<Array<{ id: number; text: string; time: string }>>([])
  const [calcObtained,   setCalcObtained]   = useState(82)
  const [studentCounter, setStudentCounter] = useState(1054)
  const [scrolled,       setScrolled]       = useState(false)
  const [mobileOpen,     setMobileOpen]     = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", fn, { passive: true })
    return () => window.removeEventListener("scroll", fn)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setStudentCounter(prev => prev + (Math.random() > 0.7 ? 1 : 0))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const calcTotal = 100
  const percentage = Math.round((calcObtained / calcTotal) * 100)
  let calculatedGrade = "F"
  let gradeColor = "text-red-500 bg-red-900/30 border-red-500/30"
  if (percentage >= 80)      { calculatedGrade = "A+"; gradeColor = "text-emerald-400 bg-emerald-900/30 border-emerald-500/30" }
  else if (percentage >= 70) { calculatedGrade = "A";  gradeColor = "text-teal-400 bg-teal-900/30 border-teal-500/30" }
  else if (percentage >= 60) { calculatedGrade = "A-"; gradeColor = "text-[#3DB8E8] bg-[#3DB8E8]/10 border-[#3DB8E8]/30" }
  else if (percentage >= 50) { calculatedGrade = "B";  gradeColor = "text-indigo-400 bg-indigo-900/30 border-indigo-500/30" }
  else if (percentage >= 40) { calculatedGrade = "C";  gradeColor = "text-amber-400 bg-amber-900/30 border-amber-500/30" }
  else if (percentage >= 33) { calculatedGrade = "D";  gradeColor = "text-orange-400 bg-orange-900/30 border-orange-500/30" }

  function handleSendSms(e: React.FormEvent) {
    e.preventDefault()
    if (!smsText.trim() || !smsPhone.trim()) return
    setSmsSending(true)
    setTimeout(() => {
      setSmsSentLogs(prev => [{
        id: Date.now(),
        text: smsText,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      }, ...prev.slice(0, 2)])
      setSmsSending(false)
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-[#EEF2FA] text-slate-800 flex flex-col font-sans selection:bg-[#C8922A]/20 selection:text-[#1A2E6B]">

      {/* ── Ambient glow ─────────────────────────────────────── */}
      <div className="absolute top-0 inset-x-0 pointer-events-none overflow-hidden h-[700px] z-0">
        <div className="absolute top-[-15%] left-[5%]  w-[500px] h-[500px] rounded-full bg-[#1A2E6B]/8  blur-[120px]" />
        <div className="absolute top-[-10%] right-[5%] w-[600px] h-[600px] rounded-full bg-[#3DB8E8]/6  blur-[140px]" />
        <div className="absolute top-[20%]  left-[40%] w-[400px] h-[400px] rounded-full bg-[#C8922A]/5  blur-[100px]" />
      </div>

      {/* ── Navbar ───────────────────────────────────────────── */}
      <header className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-[#E2EAF4] shadow-[0_1px_12px_rgba(26,46,107,0.07)]"
          : "bg-white/80 backdrop-blur-md border-b border-[#E2EAF4]"
      }`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              src="/St-philipes-main-logo.png"
              alt="St. Philipe"
              width={40}
              height={40}
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
              priority
            />
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-none tracking-tight">St. Philipe Academic</p>
              <p className="text-[10px] text-[#3DB8E8] font-semibold tracking-wider uppercase mt-0.5">Management System</p>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.label}
                href={link.href}
                className="relative px-4 py-2 text-sm font-medium text-gray-500 hover:text-[#1A2E6B] rounded-lg hover:bg-[#1A2E6B]/5 transition-all group"
              >
                {link.label}
                <span className="absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#C8922A] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
              </Link>
            ))}
            <div className="w-px h-5 bg-[#E2EAF4] mx-2" />
            <Link
              href="/login"
              className="group flex items-center gap-1.5 bg-[#C8922A] hover:bg-[#b07e24] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm shadow-[#C8922A]/20 hover:shadow-[#C8922A]/30 transition-all"
            >
              Login <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </nav>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-[#1A2E6B] hover:bg-[#1A2E6B]/5 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="md:hidden overflow-hidden border-t border-[#E2EAF4] bg-white/95 backdrop-blur-md"
            >
              <div className="max-w-6xl mx-auto px-6 py-4 space-y-1">
                {NAV_LINKS.map(link => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-[#1A2E6B] hover:bg-[#EEF2FA] transition-colors"
                  >
                    {link.label}
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>
                ))}
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full mt-3 bg-[#C8922A] hover:bg-[#b07e24] text-white text-sm font-semibold px-4 py-3 rounded-xl transition-all"
                >
                  Login to Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative z-10 pt-14 pb-24 lg:pt-20 lg:pb-32">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <motion.div
            initial="hidden" animate="show"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.12 } } }}
            className="lg:col-span-6 space-y-7 text-center lg:text-left"
          >
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 bg-[#C8922A]/10 border border-[#C8922A]/25 text-[#9A6B18] text-xs font-bold px-3 py-1.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-[#C8922A]" />
                Coaching Administration Refined
              </span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl font-extrabold text-[#1A2E6B] tracking-tight leading-[1.1]">
              Manage Your Coaching Centre With{" "}
              <span className="relative inline-block">
                <span className="text-[#C8922A]">Absolute Precision</span>
                <span className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-[#C8922A]/25" />
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-gray-500 text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
              St. Philipe Academic OS is a high-performance administration portal designed to streamline operations, automate results, and orchestrate direct communication with guardians.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                href="/login"
                className="group flex items-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-semibold px-6 py-3.5 rounded-xl shadow-md shadow-[#C8922A]/25 hover:shadow-[#C8922A]/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                Access Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#interactive-playground"
                className="flex items-center gap-2 bg-white text-[#1A2E6B] font-semibold px-6 py-3.5 rounded-xl border border-[#E2EAF4] shadow-sm hover:border-[#1A2E6B]/20 hover:shadow-md transition-all duration-200"
              >
                <Play className="w-4 h-4 text-[#3DB8E8] fill-[#3DB8E8]" />
                Try Live Playground
              </a>
            </motion.div>

            <motion.div variants={fadeUp} className="pt-6 border-t border-[#E2EAF4] grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
              <div>
                <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">System State</p>
                <p className="text-xs font-bold flex items-center justify-center lg:justify-start gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-flex" />
                  <span className="text-emerald-600 font-semibold">Active</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Students</p>
                <p className="text-sm font-bold text-[#1A2E6B] font-mono mt-1">{studentCounter}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Latency</p>
                <p className="text-sm font-bold text-[#1A2E6B] font-mono mt-1">~120ms</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Dashboard mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-6 relative"
          >
            <motion.div
              animate={{ opacity: [0.5, 0.8, 0.5] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute -inset-5 bg-gradient-to-br from-[#1A2E6B]/15 via-[#3DB8E8]/10 to-[#C8922A]/10 rounded-3xl blur-2xl"
            />
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative bg-white border border-[#E2EAF4] rounded-2xl shadow-[0_24px_64px_rgba(26,46,107,0.12)] overflow-hidden hover:scale-[1.01] transition-transform duration-500"
            >
              <div className="bg-[#F7F9FD] px-4 py-3 border-b border-[#E2EAF4] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="bg-[#E2EAF4] px-4 py-0.5 rounded text-[11px] font-mono text-[#1A2E6B]/50 tracking-wide">
                  dashboard.st-philipe.com
                </div>
                <div className="w-6" />
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Admin Overview</p>
                    <p className="text-sm font-bold text-[#1A2E6B] mt-0.5">St. Philipe Academic</p>
                  </div>
                  <span className="text-[10px] bg-[#C8922A]/10 text-[#9A6B18] border border-[#C8922A]/20 px-2 py-0.5 rounded-full font-bold">Super Admin</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Fee Collection", value: "৳94,250", sub: "92% paid",     subColor: "text-emerald-600" },
                    { label: "SMS Credits",    value: "4,812",   sub: "Auto-renew",   subColor: "text-[#3DB8E8]" },
                  ].map(w => (
                    <div key={w.label} className="bg-[#EEF2FA] border border-[#E2EAF4] rounded-xl p-3">
                      <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{w.label}</p>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-lg font-bold font-mono text-[#1A2E6B]">{w.value}</span>
                        <span className={`text-[10px] font-semibold ${w.subColor}`}>{w.sub}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-[#1A2E6B] text-white rounded-xl p-4 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-28 h-28 bg-[#3DB8E8]/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#3DB8E8] flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Result Generator
                    </span>
                    <span className="text-[9px] bg-white/10 text-white/60 px-1.5 py-0.5 rounded font-mono">Interactive</span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-white/60">
                      <span>Marks Obtained</span>
                      <span className="font-bold text-white font-mono">{calcObtained} / {calcTotal}</span>
                    </div>
                    <input type="range" min="0" max="100" value={calcObtained}
                      onChange={e => setCalcObtained(Number(e.target.value))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C8922A]"
                    />
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <div>
                        <p className="text-[10px] text-white/40">Percentage</p>
                        <p className="text-sm font-bold font-mono text-white">{percentage}%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-white/40">Grade</p>
                        <span className={`inline-block px-2.5 py-0.5 text-xs font-extrabold rounded border ${gradeColor}`}>{calculatedGrade}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-gray-400 flex items-center justify-between pt-1 border-t border-[#E2EAF4]">
                  <span className="flex items-center gap-1">✓ DB Synced</span>
                  <span>SSL 256-bit</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────── */}
      <section className="relative z-10 py-14 bg-white border-y border-[#E2EAF4]">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {STATS.map(s => (
              <motion.div key={s.label} variants={fadeUp}
                className="bg-[#F7F9FD] border border-[#E2EAF4] rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group"
              >
                <p className="text-3xl font-black text-[#C8922A] font-mono tracking-tight group-hover:scale-105 transition-transform duration-300 origin-left">{s.value}</p>
                <p className="text-sm font-bold text-[#1A2E6B] mt-2">{s.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features grid ────────────────────────────────────── */}
      <section id="features" className="py-24 lg:py-32 relative z-10 bg-[#EEF2FA]">
        <div className="max-w-6xl mx-auto px-6 space-y-16">
          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-4 max-w-xl mx-auto"
          >
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 bg-white border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
                Comprehensive Suite
              </span>
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight">
              Designed For The Specific Needs Of Coaching Centres
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 text-sm sm:text-base leading-relaxed">
              Every tool is optimised for speed and utility. Eliminate paperwork and manage your academy with a high-fidelity system.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map(f => {
              const Icon = f.icon
              return (
                <motion.div key={f.title} variants={fadeUp} whileHover={{ y: -6 }}
                  className="bg-white rounded-2xl border border-[#E2EAF4] p-6 shadow-sm hover:shadow-[0_8px_32px_rgba(26,46,107,0.10)] hover:border-[#1A2E6B]/15 transition-all duration-300 group cursor-default"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#EEF2FA] border border-[#E2EAF4] flex items-center justify-center mb-5 group-hover:bg-[#1A2E6B] group-hover:border-[#1A2E6B] transition-all duration-300">
                    <Icon className="w-5 h-5 text-[#1A2E6B] group-hover:text-white transition-colors duration-300" />
                  </div>
                  <div className="w-8 h-[3px] rounded-full bg-[#C8922A] mb-3 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                  <h3 className="text-base font-bold text-[#1A2E6B] mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Playground ───────────────────────────────────────── */}
      <section id="interactive-playground" className="py-24 lg:py-32 bg-white border-t border-[#E2EAF4] relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-5 space-y-6"
            >
              <span className="inline-flex items-center gap-2 bg-[#3DB8E8]/10 border border-[#3DB8E8]/20 text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                Live Interactive Sandbox
              </span>
              <h2 className="text-3xl font-extrabold text-[#1A2E6B] tracking-tight leading-tight">
                Carrier-Grade SMS<br />Notifications
              </h2>
              <p className="text-gray-500 text-base leading-relaxed">St. Philipe Academic automatically notifies guardians when:</p>
              <ul className="space-y-3">
                {["Monthly coaching dues are pending", "Student obtains marks in weekly / monthly / model tests", "Urgent centre closures or announcements occur"].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-gray-600">
                    <span className="w-5 h-5 rounded-full bg-[#EEF2FA] text-[#C8922A] border border-[#C8922A]/20 flex items-center justify-center flex-shrink-0 font-bold mt-0.5 text-xs">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-gray-400 text-xs">* Test sending simulated messages on the right. Logs appear in real time.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-7 bg-[#0B1629] text-slate-100 rounded-3xl p-6 shadow-2xl border border-[#1A2E6B] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#3DB8E8]/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#C8922A]/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#3DB8E8]" />
                  <span className="text-sm font-bold text-slate-200">SMS Gateway Sandbox</span>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> ONLINE
                </span>
              </div>
              <form onSubmit={handleSendSms} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Recipient Guardian Mobile</label>
                  <input type="text" value={smsPhone} onChange={e => setSmsPhone(e.target.value)} placeholder="+880 1xxx-xxxxxx" required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-[#C8922A]/60 focus:ring-1 focus:ring-[#C8922A]/20 transition-colors font-mono placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Message Body</label>
                  <textarea rows={3} value={smsText} onChange={e => setSmsText(e.target.value)} required
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-slate-100 focus:outline-none focus:border-[#C8922A]/60 focus:ring-1 focus:ring-[#C8922A]/20 transition-colors resize-none leading-relaxed placeholder:text-slate-600"
                  />
                </div>
                <button type="submit" disabled={smsSending}
                  className="w-full flex items-center justify-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {smsSending ? (
                    <span className="flex items-center gap-2 text-sm">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Transmitting…
                    </span>
                  ) : (
                    <><Send className="w-4 h-4" /> Transmit Simulated SMS</>
                  )}
                </button>
              </form>
              <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transmission Console</p>
                {smsSentLogs.length === 0
                  ? <p className="text-xs text-slate-500 font-mono italic">Console idle. Awaiting transmission…</p>
                  : (
                    <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                      {smsSentLogs.map(log => (
                        <div key={log.id} className="bg-white/5 border border-white/8 rounded-lg p-2.5 text-xs font-mono space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-emerald-400 font-semibold">✓ DELIVERED</span>
                            <span className="text-slate-500">{log.time}</span>
                          </div>
                          <p className="leading-relaxed text-slate-300">{log.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Deep-dive tabs ───────────────────────────────────── */}
      <section className="py-24 lg:py-32 relative z-10 bg-[#EEF2FA] border-t border-[#E2EAF4]">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <motion.div
            initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-3 max-w-xl mx-auto"
          >
            <motion.h2 variants={fadeUp} className="text-3xl font-extrabold text-[#1A2E6B] tracking-tight">Interactive Dashboard Deep-Dive</motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 text-sm">Select a module to see its layout structure and operational overview.</motion.p>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: "students", label: "Student Registry",   icon: GraduationCap },
              { id: "exams",    label: "Results Engine",     icon: ClipboardList },
              { id: "fees",     label: "Student Ledger",     icon: DollarSign },
              { id: "access",   label: "Multi-Role Control", icon: ShieldCheck },
            ].map(t => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#1A2E6B] text-white shadow-md shadow-[#1A2E6B]/20"
                      : "bg-white text-gray-500 border border-[#E2EAF4] hover:text-[#1A2E6B] hover:border-[#1A2E6B]/20"
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              )
            })}
          </div>

          <div className="bg-white rounded-2xl border border-[#E2EAF4] p-6 sm:p-8 shadow-sm overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
                {activeTab === "students" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <div className="flex items-center gap-3"><div className="w-[3px] h-5 rounded-full bg-[#C8922A]" /><h3 className="text-xl font-bold text-[#1A2E6B]">Unified Student Profiles</h3></div>
                      <p className="text-sm text-gray-500 leading-relaxed">Our student directory captures comprehensive details: photos, roll numbers, custom classes, guardian contacts, and dynamic statuses.</p>
                      <ul className="space-y-2">{["Searchable database with filters for batch and class", "Direct link to billing ledgers and SMS history", "Archiving to maintain accurate active rosters"].map((b, i) => (<li key={i} className="flex items-center gap-2 text-xs text-gray-600"><Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />{b}</li>))}</ul>
                    </div>
                    <div className="lg:col-span-7 bg-[#F7F9FD] rounded-xl p-4 border border-[#E2EAF4] space-y-3">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Registry Screen Mock</p>
                      <div className="divide-y divide-[#E2EAF4] bg-white border border-[#E2EAF4] rounded-xl overflow-hidden">
                        {[{ name: "Sazzad Hossain", class: "Class 10", batch: "Sunday Evening", phone: "+880 1712-345678", id: "ST-2026-004" }, { name: "Tasnim Ara Begum", class: "Class 12", batch: "Friday Morning", phone: "+880 1923-998877", id: "ST-2026-011" }].map((mock, i) => (
                          <div key={i} className="p-3 flex items-center justify-between text-xs hover:bg-[#F7F9FD] transition-colors">
                            <div><p className="font-bold text-[#1A2E6B]">{mock.name}</p><p className="text-[10px] text-gray-400 mt-0.5">{mock.id} · {mock.class} ({mock.batch})</p></div>
                            <div className="text-right"><p className="font-medium text-gray-500">{mock.phone}</p><span className="inline-block mt-0.5 px-1.5 py-0.5 text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full font-bold">Active</span></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {activeTab === "exams" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <div className="flex items-center gap-3"><div className="w-[3px] h-5 rounded-full bg-[#C8922A]" /><h3 className="text-xl font-bold text-[#1A2E6B]">Advanced Results Calculator</h3></div>
                      <p className="text-sm text-gray-500 leading-relaxed">Tutors enter raw marks and the system automatically compiles pass/fail, grade metrics, averages, and ranks.</p>
                      <ul className="space-y-2">{["Configurable pass marks and grading schemes (A+, A, B…)", "Automated rank generation based on obtained scores", "CSV result reports & direct-to-guardian SMS dispatch"].map((b, i) => (<li key={i} className="flex items-center gap-2 text-xs text-gray-600"><Check className="w-4 h-4 text-[#3DB8E8] flex-shrink-0" />{b}</li>))}</ul>
                    </div>
                    <div className="lg:col-span-7 bg-[#F7F9FD] rounded-xl p-4 border border-[#E2EAF4] space-y-3">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Exam Results Sheet Mock</p>
                      <div className="bg-white border border-[#E2EAF4] rounded-xl overflow-hidden text-xs">
                        <table className="w-full text-left">
                          <thead><tr className="bg-[#F7F9FD] border-b border-[#E2EAF4] text-[10px] font-bold text-gray-400 uppercase"><th className="p-2.5">Student</th><th className="p-2.5 text-center">Marks</th><th className="p-2.5 text-center">Grade</th><th className="p-2.5 text-center">Rank</th><th className="p-2.5 text-right">Status</th></tr></thead>
                          <tbody className="divide-y divide-[#F0F4FC]">
                            {[{ name: "Sazzad Hossain", marks: "85/100", grade: "A+", rank: "1st", passed: true }, { name: "Mustafa Kamal", marks: "74/100", grade: "A", rank: "2nd", passed: true }, { name: "Junaid Ahmed", marks: "31/100", grade: "F", rank: "3rd", passed: false }].map((mock, i) => (
                              <tr key={i} className="hover:bg-[#F7F9FD]">
                                <td className="p-2.5 font-bold text-[#1A2E6B]">{mock.name}</td>
                                <td className="p-2.5 text-center font-mono text-gray-600">{mock.marks}</td>
                                <td className="p-2.5 text-center"><span className="font-bold text-[#1A2E6B] bg-[#EEF2FA] px-1.5 py-0.5 rounded">{mock.grade}</span></td>
                                <td className="p-2.5 text-center font-bold text-gray-400">{mock.rank}</td>
                                <td className="p-2.5 text-right"><span className={`inline-block px-1.5 py-0.5 text-[10px] font-bold rounded-full ${mock.passed ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-red-50 text-red-600 border border-red-100"}`}>{mock.passed ? "Passed" : "Failed"}</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
                {activeTab === "fees" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <div className="flex items-center gap-3"><div className="w-[3px] h-5 rounded-full bg-[#C8922A]" /><h3 className="text-xl font-bold text-[#1A2E6B]">Dynamic Ledgers & Dues</h3></div>
                      <p className="text-sm text-gray-500 leading-relaxed">Never lose track of centre revenue. Handle fee categories, partial/full payments, and PDF-ready receipts.</p>
                      <ul className="space-y-2">{["Monthly recurring billing auto-assignment", "Cash, bank transfer, and mobile banking support", "Visual badges for unpaid, partial, overdue, paid states"].map((b, i) => (<li key={i} className="flex items-center gap-2 text-xs text-gray-600"><Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />{b}</li>))}</ul>
                    </div>
                    <div className="lg:col-span-7 bg-[#F7F9FD] rounded-xl p-4 border border-[#E2EAF4] space-y-3">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Student Billing Ledger Mock</p>
                      <div className="bg-white border border-[#E2EAF4] rounded-xl p-4 space-y-3 text-xs">
                        <div className="flex items-center justify-between font-bold text-[#1A2E6B] border-b border-[#E2EAF4] pb-2"><span>Tuition Fee — June 2026</span><span className="text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full text-[10px]">PAID</span></div>
                        <div className="grid grid-cols-2 gap-y-3 text-gray-500">{[{ label: "Assigned Amount", val: "৳3,000" }, { label: "Payment Method", val: "bKash" }, { label: "Paid Date", val: "June 08, 2026" }, { label: "Receipt Number", val: "REC-63910" }].map(r => (<div key={r.label}><p className="text-[10px] text-gray-400">{r.label}</p><p className="font-bold text-[#1A2E6B] mt-0.5">{r.val}</p></div>))}</div>
                      </div>
                    </div>
                  </div>
                )}
                {activeTab === "access" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <div className="flex items-center gap-3"><div className="w-[3px] h-5 rounded-full bg-[#C8922A]" /><h3 className="text-xl font-bold text-[#1A2E6B]">Granular Security & Logging</h3></div>
                      <p className="text-sm text-gray-500 leading-relaxed">7 access levels with tamper-proof operation logs to ensure full accountability.</p>
                      <ul className="space-y-2">{["Roles: Super Admin, Admin, Accountant, Teacher, Read-Only…", "Tamper-proof log of creation, editing, and deletion", "Controlled permissions block unauthorised modifications"].map((b, i) => (<li key={i} className="flex items-center gap-2 text-xs text-gray-600"><Check className="w-4 h-4 text-rose-500 flex-shrink-0" />{b}</li>))}</ul>
                    </div>
                    <div className="lg:col-span-7 bg-[#F7F9FD] rounded-xl p-4 border border-[#E2EAF4] space-y-3">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Access Controls Panel Mock</p>
                      <div className="bg-white border border-[#E2EAF4] rounded-xl p-4 space-y-3 text-xs">{[{ role: "SUPER_ADMIN", desc: "Full database read/write/delete permissions" }, { role: "ACCOUNTANT", desc: "Access fee ledgers, reports, and billing data" }, { role: "TEACHER", desc: "View student lists and input exam result scores" }].map((priv, idx) => (<div key={idx} className="flex items-start gap-3"><span className="bg-[#1A2E6B] text-white px-2 py-0.5 rounded text-[9px] font-mono font-bold w-24 text-center flex-shrink-0 mt-0.5">{priv.role}</span><p className="text-gray-500">{priv.desc}</p></div>))}</div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="relative z-10 py-20 sm:py-28 bg-[#1A2E6B] text-white overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 -translate-y-1/2 left-[-100px] w-80 h-80 rounded-full border border-white/5" />
          <div className="absolute top-1/2 -translate-y-1/2 left-[-60px]  w-56 h-56 rounded-full border border-white/5" />
          <div className="absolute top-[-80px] right-[-80px] w-80 h-80 rounded-full border border-white/5" />
          <div className="absolute bottom-[-60px] right-[10%] w-64 h-64 rounded-full bg-[#3DB8E8]/8 blur-3xl" />
          <div className="absolute top-[20%] left-[30%] w-48 h-48 rounded-full bg-[#C8922A]/8 blur-2xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-4xl mx-auto px-6 text-center space-y-8 relative z-10"
        >
          <div className="flex justify-center"><div className="w-12 h-[3px] rounded-full bg-[#C8922A]" /></div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Ready To Streamline Your Institution?</h2>
          <p className="text-white/70 max-w-xl mx-auto text-base sm:text-lg leading-relaxed">Register students, schedule exams, generate receipts, and broadcast updates to guardians — everything in one place.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/login" className="group inline-flex items-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-[#C8922A]/20 hover:shadow-[#C8922A]/40 hover:-translate-y-0.5 transition-all duration-200 text-sm">
              <Users className="w-4 h-4" /> Login to Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#features" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold px-6 py-3.5 rounded-xl transition-all text-sm">
              Explore Features
            </a>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="bg-[#0B1629] text-slate-400 relative z-10">
        {/* Gold top accent bar */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#C8922A] to-transparent opacity-60" />

        {/* Main footer grid */}
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <Image src="/St-philipes-main-logo.png" alt="St. Philipe" width={36} height={36} className="w-9 h-9 object-contain opacity-90" />
              <div>
                <p className="text-white text-sm font-bold tracking-tight">St. Philipe Academic</p>
                <p className="text-[10px] text-[#3DB8E8]/60 font-semibold tracking-widest uppercase mt-0.5">Management System</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              Unleash Your Potential, Illuminate Your Path. High-fidelity school operations and messaging engine for coaching centres.
            </p>
            <p className="text-xs text-slate-500">
              Developed by{" "}
              <a href="https://hasan0481.netlify.app/" target="_blank" rel="noopener noreferrer" className="text-[#3DB8E8] hover:text-[#3DB8E8]/80 font-semibold transition-colors">
                Mahamudul Hasan
              </a>
            </p>
          </div>

          {/* Navigation col */}
          <div className="space-y-4">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Navigation</p>
            <ul className="space-y-2.5">
              {[
                { label: "Home",        href: "/" },
                { label: "Features",    href: "/features" },
                { label: "Playground",  href: "#interactive-playground" },
                { label: "Login",       href: "/login" },
              ].map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group">
                    <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-[#C8922A] transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* System info col */}
          <div className="space-y-4">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">System</p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-xs text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                All systems operational
              </li>
              <li className="text-xs text-slate-500">
                <span className="text-slate-600">Build</span>
                <span className="font-mono text-slate-400 ml-2">v2.4.1</span>
              </li>
              <li className="text-xs text-slate-500">
                <span className="text-slate-600">Security</span>
                <span className="ml-2">SSL 256-bit</span>
              </li>
              <li className="text-xs text-slate-500">
                <span className="text-slate-600">Auth</span>
                <span className="ml-2">Audited & Logged</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.05] py-4">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-600">
            <span>© 2026 St. Philipe Academic. All rights reserved.</span>
            <span className="font-mono">Authorized access only · Logins are audited</span>
          </div>
        </div>
      </footer>

    </div>
  )
}
