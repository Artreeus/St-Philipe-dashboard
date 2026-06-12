"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import {
  GraduationCap, ClipboardList, DollarSign, MessageSquare,
  BarChart3, ShieldCheck, ArrowRight, Users, BookOpen, CheckCircle2,
  Send, Sparkles, Check, ChevronRight, Activity, Smartphone, Play, X
} from "lucide-react"

const FEATURES = [
  {
    id: "students",
    icon: GraduationCap,
    title: "Student Management",
    desc: "Enroll and manage student profiles, photos, guardians, and academic history in one place.",
    color: "from-blue-500 to-cyan-500",
    glowColor: "rgba(59, 130, 246, 0.15)"
  },
  {
    id: "exams",
    icon: ClipboardList,
    title: "Exams & Results",
    desc: "Create exams, enter marks, auto-calculate grades and ranks, and publish results instantly.",
    color: "from-purple-500 to-pink-500",
    glowColor: "rgba(168, 85, 247, 0.15)"
  },
  {
    id: "fees",
    icon: DollarSign,
    title: "Fee Tracking",
    desc: "Assign fees, record payments, generate receipts, and monitor dues with one-click reports.",
    color: "from-emerald-500 to-teal-500",
    glowColor: "rgba(16, 185, 129, 0.15)"
  },
  {
    id: "sms",
    icon: MessageSquare,
    title: "SMS Notifications",
    desc: "Send bulk SMS to students and guardians using templates. Track delivery status in real time.",
    color: "from-amber-500 to-orange-500",
    glowColor: "rgba(245, 158, 11, 0.15)"
  },
  {
    id: "reports",
    icon: BarChart3,
    title: "Reports & Analytics",
    desc: "Generate student, fee, exam, and SMS reports with CSV export and dashboard charts.",
    color: "from-indigo-500 to-violet-500",
    glowColor: "rgba(99, 102, 241, 0.15)"
  },
  {
    id: "access",
    icon: ShieldCheck,
    title: "Multi-Role Access",
    desc: "7 roles — Super Admin to Read-Only. Every user sees exactly what they need, nothing more.",
    color: "from-rose-500 to-red-500",
    glowColor: "rgba(244, 63, 94, 0.15)"
  },
]

const STATS = [
  { label: "Active Students", value: "1,200+", description: "Enrolled & Managed" },
  { label: "Result Cards", value: "99.8%", description: "Automated Accuracy" },
  { label: "SMS Alerts", value: "Instant", description: "Carrier Grade Delivery" },
  { label: "Role Segregation", value: "7 Levels", description: "Granular Security" },
]

export function LandingClient() {
  // Feature deep dive tab state
  const [activeTab, setActiveTab] = useState("students")

  // SMS Simulator state
  const [smsText, setSmsText] = useState("Dear Guardian, Sazzad Hossain obtained 85 marks in English Weekly Test. Rank: 3rd. Status: Passed.")
  const [smsPhone, setSmsPhone] = useState("+880 1712-345678")
  const [smsSending, setSmsSending] = useState(false)
  const [smsSentLogs, setSmsSentLogs] = useState<Array<{ id: number; text: string; time: string }>>([])

  // Grade Calculator state
  const [calcObtained, setCalcObtained] = useState(82)
  const [calcTotal, setCalcTotal] = useState(100)

  // Counter simulation
  const [studentCounter, setStudentCounter] = useState(1054)

  useEffect(() => {
    const interval = setInterval(() => {
      setStudentCounter(prev => prev + (Math.random() > 0.7 ? 1 : 0))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Grade calculation logic
  const percentage = Math.round((calcObtained / (calcTotal || 1)) * 100)
  let calculatedGrade = "F"
  let gradeColor = "text-red-500 bg-red-50 border-red-200"

  if (percentage >= 80) {
    calculatedGrade = "A+"
    gradeColor = "text-emerald-600 bg-emerald-50 border-emerald-200"
  } else if (percentage >= 70) {
    calculatedGrade = "A"
    gradeColor = "text-teal-600 bg-teal-50 border-teal-200"
  } else if (percentage >= 60) {
    calculatedGrade = "A-"
    gradeColor = "text-blue-600 bg-blue-50 border-blue-200"
  } else if (percentage >= 50) {
    calculatedGrade = "B"
    gradeColor = "text-indigo-600 bg-indigo-50 border-indigo-200"
  } else if (percentage >= 40) {
    calculatedGrade = "C"
    gradeColor = "text-amber-600 bg-amber-50 border-amber-200"
  } else if (percentage >= 33) {
    calculatedGrade = "D"
    gradeColor = "text-orange-600 bg-orange-50 border-orange-200"
  }

  const handleSendSms = (e: React.FormEvent) => {
    e.preventDefault()
    if (!smsText.trim() || !smsPhone.trim()) return
    setSmsSending(true)
    setTimeout(() => {
      setSmsSentLogs(prev => [
        {
          id: Date.now(),
          text: smsText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        },
        ...prev.slice(0, 2)
      ])
      setSmsSending(false)
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-[#3DB8E8]/30 selection:text-[#1A2E6B]">
      {/* Top ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px]" />
        <div className="absolute top-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-cyan-400/10 blur-[130px]" />
      </div>

      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-slate-200/80 transition-all">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1A2E6B] to-[#3DB8E8] p-0.5 flex items-center justify-center shadow-md shadow-blue-900/10 hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center p-1">
                <Image
                  src="/St-philipes-main-logo.png"
                  alt="St. Philipe"
                  width={32}
                  height={32}
                  className="rounded-full object-contain"
                  priority
                />
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-none tracking-tight">St. Philipe Academic</p>
              <p className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mt-1">Management OS</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/features" className="text-sm font-medium text-slate-600 hover:text-[#1A2E6B] hidden sm:inline-block transition-colors">
              Features
            </Link>
            <a href="#interactive-playground" className="text-sm font-medium text-slate-600 hover:text-[#1A2E6B] hidden sm:inline-block transition-colors">
              Playground
            </a>
            <Link
              href="/login"
              className="group flex items-center gap-1.5 bg-[#1A2E6B] hover:bg-[#152557] text-white text-sm font-semibold px-4.5 py-2 rounded-xl shadow-lg shadow-blue-900/10 hover:shadow-blue-900/20 active:scale-98 transition-all"
            >
              Login
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-10 pb-20 lg:pt-16 lg:pb-28">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headline & Value Prop */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-6 text-center lg:text-left space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#1A2E6B]/10 to-[#3DB8E8]/10 border border-[#1A2E6B]/15 px-3 py-1.5 rounded-full text-[#1a2e6b] text-xs font-semibold shadow-sm animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-[#3DB8E8]" />
              <span>Coaching Administration Refined</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Manage Your Coaching Centre With <span className="bg-gradient-to-r from-[#1A2E6B] via-[#2A4EB6] to-[#3DB8E8] bg-clip-text text-transparent font-black">Absolute Precision</span>
            </h1>

            <p className="text-slate-600 text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
              St. Philipe Academic OS is a high-performance administration portal designed to streamline operations, optimize fee collection, automate results generation, and orchestrate direct communication with guardians.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/login"
                className="group flex items-center gap-2 bg-[#1A2E6B] hover:bg-[#152557] text-white font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-blue-950/20 hover:shadow-blue-950/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                <span>Access Dashboard</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#interactive-playground"
                className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-6 py-3.5 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-all duration-200"
              >
                <Play className="w-4 h-4 text-[#3DB8E8] fill-[#3DB8E8]" />
                <span>Try Live Playground</span>
              </a>
            </div>

            {/* Quick trust metrics */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">System State</p>
                <p className="text-sm font-bold text-slate-800 flex items-center justify-center lg:justify-start gap-1 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                  <span className="text-emerald-600 font-semibold text-xs">Active</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Students Active</p>
                <p className="text-sm font-bold text-slate-800 font-mono mt-0.5">{studentCounter}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Latency</p>
                <p className="text-sm font-bold text-slate-800 font-mono mt-0.5">~120ms</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Premium Dashboard Preview Card (Interactive) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 35 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
            className="lg:col-span-6 relative"
          >
            {/* Background glowing blobs */}
            <motion.div
              animate={{ opacity: [0.5, 0.85, 0.5], scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -inset-4 bg-gradient-to-r from-[#1A2E6B]/20 to-[#3DB8E8]/20 rounded-3xl blur-2xl opacity-70"
            />

            {/* Glass dashboard mockup */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative bg-white/80 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-2xl shadow-blue-900/10 overflow-hidden transform hover:scale-[1.015] transition-transform duration-500"
            >

              {/* Mockup Header */}
              <div className="bg-slate-900/5 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                </div>
                <div className="bg-slate-200/80 px-4 py-0.5 rounded text-[11px] font-mono text-slate-500 tracking-wide">
                  dashboard.st-philipe.com
                </div>
                <div className="w-6" />
              </div>

              {/* Mockup Dashboard Content */}
              <div className="p-5 space-y-4">
                {/* Simulated Header inside Mockup */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Admin Overview</h4>
                    <p className="text-sm font-bold text-[#1A2E6B]">St. Philipe Academic</p>
                  </div>
                  <span className="text-xs bg-[#3DB8E8]/10 text-[#1a2e6b] px-2 py-0.5 rounded-full font-semibold font-mono">
                    Super Admin
                  </span>
                </div>

                {/* Simulated Widgets Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gradient-to-br from-[#1A2E6B]/5 to-transparent border border-slate-100 rounded-xl p-3 space-y-1">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Fee Collection</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold font-mono text-slate-800">৳94,250</span>
                      <span className="text-[10px] text-emerald-600 font-medium">92% paid</span>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-[#3DB8E8]/5 to-transparent border border-slate-100 rounded-xl p-3 space-y-1">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">SMS Credits</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold font-mono text-slate-800">4,812</span>
                      <span className="text-[10px] text-blue-500 font-medium">Auto-renew</span>
                    </div>
                  </div>
                </div>

                {/* Simulated Main Widget - Interactive Grade preview */}
                <div className="bg-slate-900 text-white rounded-xl p-4.5 space-y-3 relative overflow-hidden shadow-md">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-blue-400 flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Live Simulator: Result Generator
                    </span>
                    <span className="text-[9px] bg-white/10 text-white/70 px-1.5 py-0.5 rounded font-mono">Interactive</span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Adjust Marks Obtained:</span>
                      <span className="font-bold text-white font-mono">{calcObtained} / {calcTotal}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={calcObtained}
                      onChange={(e) => setCalcObtained(Number(e.target.value))}
                      className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#3DB8E8]"
                    />

                    <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
                      <div>
                        <p className="text-[10px] text-slate-400">Calculated Percentage</p>
                        <p className="text-sm font-bold font-mono text-slate-200">{percentage}%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400">Student Grade</p>
                        <span className={`inline-block px-2.5 py-0.5 text-xs font-extrabold rounded border ${gradeColor}`}>
                          {calculatedGrade}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative status bar */}
                <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Database synchronized
                  </span>
                  <span>SSL Secured 256-bit</span>
                </div>
              </div>

            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar (Sleek Glass Cards) */}
      <section className="relative z-10 py-12 border-t border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {STATS.map((s) => (
              <motion.div
                key={s.label}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0 }
                }}
                className="bg-slate-50 border border-slate-150 rounded-2xl p-5 hover:bg-slate-100/50 hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 group"
              >
                <p className="text-3xl font-black text-[#1A2E6B] font-mono tracking-tight group-hover:scale-105 transition-transform duration-300">
                  {s.value}
                </p>
                <p className="text-sm font-bold text-slate-800 mt-2">{s.label}</p>
                <p className="text-xs text-slate-400 mt-1">{s.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-20 lg:py-28 relative z-10 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6 space-y-16">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-4 max-w-xl mx-auto"
          >
            <div className="inline-block bg-[#1A2E6B]/5 text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              Comprehensive Suite
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Designed For The Specific Needs Of Coaching Centers
            </h2>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
              Every tool and view is optimized for speed and utility. Eliminate paperwork and manage your academy with a high-fidelity system.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.08
                }
              }
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <motion.div
                  key={f.title}
                  variants={{
                    hidden: { opacity: 0, y: 25 },
                    show: { opacity: 1, y: 0 }
                  }}
                  whileHover={{ y: -8, scale: 1.015 }}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:border-slate-350 transition-all duration-300 relative overflow-hidden group cursor-default"
                >
                  {/* Glow backdrop on hover */}
                  <div
                    className="absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ backgroundColor: f.glowColor }}
                  />

                  {/* Icon Wrapper */}
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-150 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-[#1A2E6B]/5 group-hover:border-[#1A2E6B]/20 transition-all duration-300">
                    <Icon className="w-5.5 h-5.5 text-[#1A2E6B] group-hover:text-[#3DB8E8] transition-colors" />
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mb-2.5 group-hover:text-[#1A2E6B] transition-colors">
                    {f.title}
                  </h3>

                  <p className="text-sm text-slate-500 leading-relaxed">
                    {f.desc}
                  </p>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Interactive Playground Section */}
      <section id="interactive-playground" className="py-20 lg:py-28 bg-white border-t border-slate-200 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left side: Intro to interactive demo */}
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="inline-block bg-[#3DB8E8]/10 text-[#1A2E6B] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                Live Interactive Sandbox
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Try Our Carrier-Grade SMS Notifications
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                St. Philipe Academic handles SMS templates to automatically notify guardians when:
              </p>
              <ul className="space-y-3">
                {[
                  "Monthly school and coaching dues are pending",
                  "Student obtains marks in weakly/monthly/model tests",
                  "Urgent center closures or announcement updates occur"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center flex-shrink-0 font-bold mt-0.5 text-xs">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-slate-400 text-xs">
                * Test sending simulated messages on the right. Logs will appear inside the dashboard console in real time.
              </p>
            </motion.div>

            {/* Right side: The SMS Simulator Sandbox */}
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-7 bg-slate-950 text-slate-100 rounded-3xl p-6 shadow-2xl relative border border-slate-800 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#3DB8E8]" />
                  <span className="text-sm font-bold text-slate-200">SMS Gateway Sandbox</span>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                  <span className="w-2 h-2 rounded-full bg-green-500" /> ONLINE
                </span>
              </div>

              <form onSubmit={handleSendSms} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Recipient Guardian Mobile
                  </label>
                  <input
                    type="text"
                    value={smsPhone}
                    onChange={(e) => setSmsPhone(e.target.value)}
                    placeholder="+880 1xxx-xxxxxx"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-[#3DB8E8] transition-colors font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Message Body (using template variables)
                  </label>
                  <textarea
                    rows={3}
                    value={smsText}
                    onChange={(e) => setSmsText(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 focus:outline-none focus:border-[#3DB8E8] transition-colors resize-none font-sans leading-relaxed"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={smsSending}
                  className="w-full flex items-center justify-center gap-2 bg-[#3DB8E8] hover:bg-[#32a2cf] text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {smsSending ? (
                    <span className="flex items-center gap-1.5 text-sm">
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Transmitting SMS...
                    </span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Transmit Simulated SMS</span>
                    </>
                  )}
                </button>
              </form>

              {/* Logs area */}
              <div className="mt-6 pt-5 border-t border-slate-800 space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Transmission Console Logs
                </p>

                {smsSentLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 font-mono italic">
                    Console idle. Awaiting transmission...
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {smsSentLogs.map(log => (
                      <div key={log.id} className="bg-slate-900/60 border border-slate-900 rounded-lg p-2.5 text-xs font-mono text-slate-350 space-y-1">
                        <div className="flex items-center justify-between text-slate-500">
                          <span className="text-emerald-500 font-semibold">✓ DELIVERED</span>
                          <span>{log.time}</span>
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

      {/* Feature Deep Dive (Interactive Tab Section) */}
      <section className="py-20 lg:py-28 relative z-10 bg-slate-50 border-t border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-4 max-w-xl mx-auto"
          >
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Interactive Dashboard Deep-Dive
            </h2>
            <p className="text-slate-500 text-sm">
              Select a module to view its simplified layout structure and operational overview.
            </p>
          </motion.div>

          {/* Tabs header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-2"
          >
            {[
              { id: "students", label: "Student Registry", icon: GraduationCap },
              { id: "exams", label: "Results Engine", icon: ClipboardList },
              { id: "fees", label: "Student Ledger", icon: DollarSign },
              { id: "access", label: "Multi-Role Control", icon: ShieldCheck },
            ].map(t => {
              const Icon = t.icon
              const isSelected = activeTab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${isSelected
                      ? "bg-[#1A2E6B] text-white shadow"
                      : "text-slate-500 hover:text-[#1A2E6B] hover:bg-slate-200/50"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </motion.div>

          {/* Tabs Body / Previews */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                {activeTab === "students" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <h3 className="text-xl font-bold text-slate-800">Unified Student Profiles</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Our student directory captures comprehensive student details: photos, roll numbers, custom classes, guardian contact information, and dynamic statuses.
                      </p>
                      <div className="space-y-2">
                        {[
                          "Searchable database with filters for batch and class",
                          "Direct link to billing ledgers and SMS communication history",
                          "Archiving mechanism to maintain accurate active rosters"
                        ].map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                            <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="lg:col-span-7 bg-slate-50 rounded-xl p-4 border border-slate-150 space-y-3">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Registry Screen Mock</p>
                      <div className="divide-y divide-slate-100 bg-white border border-slate-200 rounded-lg overflow-hidden">
                        {[
                          { name: "Sazzad Hossain", class: "Class 10", batch: "Sunday Evening", phone: "+880 1712-345678", id: "ST-2026-004", status: "Active" },
                          { name: "Tasnim Ara Begum", class: "Class 12", batch: "Friday Morning", phone: "+880 1923-998877", id: "ST-2026-011", status: "Active" },
                        ].map((mock, i) => (
                          <div key={i} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors">
                            <div>
                              <p className="font-bold text-slate-800">{mock.name}</p>
                              <p className="text-[10px] text-slate-400">{mock.id} · {mock.class} ({mock.batch})</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-slate-600">{mock.phone}</p>
                              <span className="inline-block px-1.5 py-0.5 text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full font-bold">
                                {mock.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "exams" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <h3 className="text-xl font-bold text-slate-800">Advanced Results Calculator</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Tutors enter raw test marks and the system automatically compiles pass/fail states, grade metrics, averages, and ranks across all classes and batches.
                      </p>
                      <div className="space-y-2">
                        {[
                          "Configurable pass marks and grading schemes (A+, A, B, etc.)",
                          "Automated rank generation based on obtained scores",
                          "Downloadable CSV result reports & direct-to-guardian SMS dispatch"
                        ].map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                            <Check className="w-4 h-4 text-purple-500 flex-shrink-0" />
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="lg:col-span-7 bg-slate-50 rounded-xl p-4 border border-slate-150 space-y-3">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Exam Results Sheet Mock</p>
                      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden text-xs">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                              <th className="p-2.5">Student</th>
                              <th className="p-2.5 text-center">Marks</th>
                              <th className="p-2.5 text-center">Grade</th>
                              <th className="p-2.5 text-center">Rank</th>
                              <th className="p-2.5 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {[
                              { name: "Sazzad Hossain", marks: "85 / 100", grade: "A+", rank: "1st", status: "Passed", statusColor: "text-emerald-600 bg-emerald-55/10" },
                              { name: "Mustafa Kamal", marks: "74 / 100", grade: "A", rank: "2nd", status: "Passed", statusColor: "text-emerald-600 bg-emerald-55/10" },
                              { name: "Junaid Ahmed", marks: "31 / 100", grade: "F", rank: "3rd", status: "Failed", statusColor: "text-rose-600 bg-rose-55/10" },
                            ].map((mock, i) => (
                              <tr key={i} className="hover:bg-slate-50">
                                <td className="p-2.5 font-bold text-slate-800">{mock.name}</td>
                                <td className="p-2.5 text-center font-mono">{mock.marks}</td>
                                <td className="p-2.5 text-center"><span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{mock.grade}</span></td>
                                <td className="p-2.5 text-center font-bold text-slate-500">{mock.rank}</td>
                                <td className="p-2.5 text-right">
                                  <span className={`inline-block px-1.5 py-0.5 text-[10px] font-bold rounded ${mock.statusColor}`}>
                                    {mock.status}
                                  </span>
                                </td>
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
                      <h3 className="text-xl font-bold text-slate-800">Dynamic Ledgers & Dues Tracking</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Never lose track of center revenue. The ledger handles assigning categories (e.g. tuition, model tests), recording partial or full payments, and generating dynamic PDF-ready receipts.
                      </p>
                      <div className="space-y-2">
                        {[
                          "Monthly recurring billing auto-assignment",
                          "Support for cash, bank transfers, and mobile banking portals",
                          "Visual badge coding for unpaid, partial, overdue, and paid states"
                        ].map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                            <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="lg:col-span-7 bg-slate-50 rounded-xl p-4 border border-slate-150 space-y-3">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Student Billing Ledger Mock</p>
                      <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-800 border-b border-slate-100 pb-2">
                          <span>Tuition Fee — June 2026</span>
                          <span className="text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-[10px]">PAID</span>
                        </div>
                        <div className="grid grid-cols-2 gap-y-2 text-slate-500">
                          <div>
                            <p className="text-[10px]">Assigned Amount</p>
                            <p className="font-bold text-slate-800">৳3,000</p>
                          </div>
                          <div>
                            <p className="text-[10px]">Payment Method</p>
                            <p className="font-bold text-slate-800">Mobile Banking (bKash)</p>
                          </div>
                          <div>
                            <p className="text-[10px]">Paid Date</p>
                            <p className="font-bold text-slate-800">June 08, 2026</p>
                          </div>
                          <div>
                            <p className="text-[10px]">Receipt Number</p>
                            <p className="font-bold text-slate-800 font-mono">REC-63910</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "access" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                      <h3 className="text-xl font-bold text-slate-800">Granular Security & Logging</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        St. Philipe Academic handles security with 7 access levels. The system log tracks admin operations to ensure accountability.
                      </p>
                      <div className="space-y-2">
                        {[
                          "Defined roles: Super Admin, Admin, Accountant, Teacher, Read-Only, etc.",
                          "Tamper-proof backend log of creation, editing, and deletion operations",
                          "Controlled permissions block unauthorized modifications"
                        ].map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                            <Check className="w-4 h-4 text-rose-500 flex-shrink-0" />
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="lg:col-span-7 bg-slate-50 rounded-xl p-4 border border-slate-150 space-y-3">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Access Controls Panel Mock</p>
                      <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2.5 text-xs">
                        {[
                          { role: "SUPER_ADMIN", desc: "Full database read/write/delete permissions" },
                          { role: "ACCOUNTANT", desc: "Access fee ledgers, reports, and billing data" },
                          { role: "TEACHER", desc: "View student lists and input exam result scores" },
                        ].map((priv, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <span className="bg-[#1A2E6B] text-white px-2 py-0.5 rounded text-[9px] font-mono font-bold w-24 text-center flex-shrink-0 mt-0.5">
                              {priv.role}
                            </span>
                            <p className="text-slate-600">{priv.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Modern Call to Action (CTA) */}
      <section className="relative z-10 py-16 sm:py-24 bg-gradient-to-r from-[#1A2E6B] to-[#3DB8E8] text-white overflow-hidden">
        {/* Subtle geometric circles */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-0 right-10 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-4xl mx-auto px-6 text-center space-y-8 relative z-10"
        >
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready To Streamline Your Institution?
          </h2>
          <p className="text-white/80 max-w-xl mx-auto text-base sm:text-lg leading-relaxed">
            Register students, schedule exam modules, generate receipts, and broadcast updates to guardians. Get started with St. Philipe Academic management portal.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-white text-[#1A2E6B] font-bold px-8 py-3.5 rounded-xl hover:bg-slate-50 transition-colors shadow-lg shadow-black/10 text-sm"
            >
              <Users className="w-4 h-4 text-[#3DB8E8]" />
              <span>Login to Dashboard</span>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 relative z-10 border-t border-slate-850">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 p-1 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-[#3DB8E8]" />
              </div>
              <p className="text-white text-sm font-bold tracking-tight">St. Philipe Academic</p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Unleash Your Potential, Illuminate Your Path. High-fidelity school operations and messaging engine designed for educators in St. Philipe Coaching Centre.
            </p>
          </div>
          <div className="md:col-span-6 md:text-right space-y-2">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} St. Philipe Academic. All rights reserved. <br className="md:hidden" />
              Developed by <a href="https://hasan0481.netlify.app/" target="_blank" rel="noopener noreferrer" className="text-[#3DB8E8] hover:underline font-semibold">Mahamudul Hasan </a>
            </p>
            <p className="text-[10px] text-slate-600 font-mono">Build v2.4.1 · Verified SSL Secured Portal</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
