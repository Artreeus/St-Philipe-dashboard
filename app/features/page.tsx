"use client"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import {
  GraduationCap, ClipboardList, DollarSign, MessageSquare,
  BarChart3, ArrowLeft, ArrowRight, BookOpen, Check,
  Receipt, Smartphone, Activity, ChevronRight, Zap, Users, TrendingUp, Shield
} from "lucide-react"

const SECTIONS = [
  {
    id: "students",
    title: "Student Registry",
    subtitle: "Enrollment & roster management",
    icon: GraduationCap,
    color: "from-blue-600 to-blue-700",
    lightColor: "bg-blue-50 text-blue-700 border-blue-100",
    desc: "A centralized directory for managing all student details, academic history, and parent/guardian contact numbers with real-time sync.",
    steps: [
      { title: "Enroll Student", text: "Click 'Add Student', fill in name, photo, roll number, and assign Class & Batch." },
      { title: "Link Guardians", text: "Add Father and/or Mother details with phone numbers for automated SMS alerts." },
      { title: "Manage Roster", text: "Filter by class or batch. Edit profiles, view billing ledgers, or archive students." }
    ],
    mockType: "students"
  },
  {
    id: "exams",
    title: "Exams & Results",
    subtitle: "Marks, grades & rank auto-assignment",
    icon: ClipboardList,
    color: "from-violet-600 to-violet-700",
    lightColor: "bg-violet-50 text-violet-700 border-violet-100",
    desc: "Create examinations, input marks, and let the system calculate pass status, grades, and class ranks automatically.",
    steps: [
      { title: "Define Exam", text: "Select Class, Subject, Type (Weekly/Monthly/Final), and set max & pass marks." },
      { title: "Enter Marks", text: "Type raw scores or flag absent students. Ranks and grades calculate instantly." },
      { title: "Publish & Notify", text: "Publish results and dispatch grades to parents via SMS in one click." }
    ],
    mockType: "exams"
  },
  {
    id: "fees",
    title: "Smart Ledgers & Fees",
    subtitle: "Collection, due alerts & receipts",
    icon: DollarSign,
    color: "from-emerald-600 to-emerald-700",
    lightColor: "bg-emerald-50 text-emerald-700 border-emerald-100",
    desc: "Manage recurring fee categories, log payments via cash or mobile banking, and track outstanding balances per student.",
    steps: [
      { title: "Configure Fees", text: "Define fee categories with custom amounts and frequency under the Fee panel." },
      { title: "Record Collections", text: "Log cash or mobile banking payments against a student's billing row." },
      { title: "Print PDF Receipts", text: "Access the ledger, view receipts with tracking numbers, ready for printing." }
    ],
    mockType: "fees"
  },
  {
    id: "sms",
    title: "Direct SMS Engine",
    subtitle: "Dynamic templates & bulk broadcast",
    icon: MessageSquare,
    color: "from-orange-500 to-orange-600",
    lightColor: "bg-orange-50 text-orange-700 border-orange-100",
    desc: "Broadcast instant SMS alerts to parents for test scores, outstanding dues, or general academic announcements.",
    steps: [
      { title: "Create Templates", text: "Define templates like 'due_reminder' with variable hooks in Settings → SMS." },
      { title: "Target Recipients", text: "Bulk-select students from dues lists or exam results screens." },
      { title: "Dispatch", text: "Preview variables, verify recipient list, and transmit the broadcast." }
    ],
    mockType: "sms"
  },
  {
    id: "expenses",
    title: "Expenses Tracking",
    subtitle: "Utilities, rents & staff payroll",
    icon: Receipt,
    color: "from-rose-500 to-rose-600",
    lightColor: "bg-rose-50 text-rose-700 border-rose-100",
    desc: "Maintain a clear ledger of coaching centre spending with category breakdowns and accountability logs.",
    steps: [
      { title: "Record Spending", text: "Add expense with title, amount, date, and category (Utilities, Salary, Rent)." },
      { title: "Analyze Outflows", text: "Bar charts show where resources are allocated per month." },
      { title: "Audit Logs", text: "Review spending history with the admin user who created each entry." }
    ],
    mockType: "expenses"
  },
  {
    id: "reports",
    title: "Reports & Audits",
    subtitle: "CSV export & audit logs",
    icon: BarChart3,
    color: "from-cyan-600 to-cyan-700",
    lightColor: "bg-cyan-50 text-cyan-700 border-cyan-100",
    desc: "Compile reports covering revenue, SMS usage, student registrations, and administrative audit logs with CSV export.",
    steps: [
      { title: "Select Parameters", text: "Choose report type, then filter by Class, Month, and Year." },
      { title: "Analyze Metrics", text: "Review totals, paid statuses, and credit usage in clean visual tables." },
      { title: "Export to CSV", text: "Download the exact tabular data for spreadsheet audits." }
    ],
    mockType: "reports"
  }
]

const STATS = [
  { icon: Users, label: "Modules", value: "6" },
  { icon: Zap, label: "SMS Engine", value: "Live" },
  { icon: TrendingUp, label: "Reports", value: "CSV" },
  { icon: Shield, label: "Multi-Tenant", value: "Secure" },
]

export default function FeaturesGuidePage() {
  const [activeSection, setActiveSection] = useState("students")
  const [simBillStatus, setSimBillStatus] = useState("Unpaid")
  const [simPaidAmount, setSimPaidAmount] = useState("")
  const [simLedgerLogs, setSimLedgerLogs] = useState([
    { desc: "June Tuition assigned (৳3,000)", date: "June 01" }
  ])

  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(simPaidAmount)
    if (!amt || amt <= 0) return
    if (amt >= 3000) {
      setSimBillStatus("Paid")
      setSimLedgerLogs(prev => [{ desc: `Payment of ৳${amt.toLocaleString()} via Cash. Balance: ৳0.`, date: "Today" }, ...prev])
    } else {
      setSimBillStatus("Partial")
      setSimLedgerLogs(prev => [{ desc: `Partial payment ৳${amt.toLocaleString()}. Balance: ৳${(3000 - amt).toLocaleString()}.`, date: "Today" }, ...prev])
    }
    setSimPaidAmount("")
  }

  const active = SECTIONS.find(s => s.id === activeSection) || SECTIONS[0]

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans">

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:scale-105 transition-transform">
              <Image src="/St-philipes-main-logo.png" alt="Logo" width={36} height={36} className="object-contain w-full h-full" />
            </Link>
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-none">St. Philipe Academic</p>
              <p className="text-[10px] text-slate-400 font-medium tracking-widest uppercase mt-0.5">Feature Guide</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#1A2E6B] transition-colors">
              <ArrowLeft className="w-4 h-4" /> Home
            </Link>
            <Link href="/login" className="flex items-center gap-1.5 bg-[#1A2E6B] hover:bg-[#152557] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm shadow-blue-900/20 transition-all">
              Sign In <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f1e4a] via-[#1A2E6B] to-[#1e3a7a] text-white">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-20%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[#3DB8E8]/10 blur-[120px]" />
          <div className="absolute bottom-[-30%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-400/5 blur-[100px]" />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 sm:py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white/80 text-[11px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full mb-6">
              <Zap className="w-3 h-3 text-[#3DB8E8]" /> Documentation Portal
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight mb-4">
              Everything Your<br />
              <span className="text-[#3DB8E8]">Coaching Centre</span> Needs
            </h1>
            <p className="text-white/60 text-sm sm:text-base leading-relaxed max-w-xl">
              Explore step-by-step guides and live simulators for every core module — from student enrollment to fee collection and SMS broadcasting.
            </p>

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 mt-8">
              {STATS.map(s => {
                const Icon = s.icon
                return (
                  <div key={s.label} className="flex items-center gap-2 bg-white/8 border border-white/10 rounded-xl px-4 py-2.5">
                    <Icon className="w-4 h-4 text-[#3DB8E8]" />
                    <div>
                      <p className="text-white text-sm font-bold leading-none">{s.value}</p>
                      <p className="text-white/50 text-[10px] mt-0.5">{s.label}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#f8fafc]" style={{ clipPath: "ellipse(55% 100% at 50% 100%)" }} />
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full space-y-10">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Sidebar */}
          <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Feature Modules</p>
            </div>
            <div className="p-3 space-y-1">
              {SECTIONS.map((s, i) => {
                const Icon = s.icon
                const isActive = activeSection === s.id
                return (
                  <motion.button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all duration-200 cursor-pointer group ${
                      isActive
                        ? `bg-gradient-to-r ${s.color} text-white shadow-lg`
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                      isActive ? "bg-white/20" : "bg-slate-100 group-hover:bg-slate-200"
                    }`}>
                      <Icon className={`w-4.5 h-4.5 ${isActive ? "text-white" : "text-slate-500"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold leading-tight truncate">{s.title}</p>
                      <p className={`text-[11px] truncate mt-0.5 ${isActive ? "text-white/65" : "text-slate-400"}`}>{s.subtitle}</p>
                    </div>
                    <div className={`flex items-center gap-1.5 ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-50"}`}>
                      <span className={`text-[10px] font-bold tabular-nums ${isActive ? "text-white/50" : "text-slate-400"}`}>0{i + 1}</span>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? "translate-x-0.5 text-white" : "text-slate-400"}`} />
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-8 space-y-6">

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >

                {/* Module card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">

                  {/* Module header bar */}
                  <div className={`bg-gradient-to-r ${active.color} px-6 py-5`}>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="inline-block bg-white/20 text-white text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full">
                          Module Guide
                        </span>
                        <h2 className="text-2xl font-extrabold text-white mt-2">{active.title}</h2>
                        <p className="text-white/65 text-sm">{active.desc}</p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0 ml-4">
                        <active.icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">

                    {/* Steps */}
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Step-by-Step Workflow</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {active.steps.map((step, i) => (
                          <div key={i} className="relative">
                            <div className={`border ${active.lightColor.split(" ")[2]} rounded-xl p-4 h-full space-y-2`}>
                              <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black bg-gradient-to-br ${active.color} text-white`}>
                                  {i + 1}
                                </div>
                                <h4 className="text-xs font-bold text-slate-800 flex-1">{step.title}</h4>
                              </div>
                              <p className="text-[11px] text-slate-500 leading-relaxed">{step.text}</p>
                              <div className="flex items-center gap-1 pt-1">
                                <Check className={`w-3 h-3 ${active.lightColor.split(" ")[1]}`} />
                                <span className={`text-[10px] font-semibold ${active.lightColor.split(" ")[1]}`}>Completed</span>
                              </div>
                            </div>
                            {i < 2 && (
                              <div className="hidden md:block absolute top-5 -right-2 z-10">
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mockup */}
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">Interface Preview</p>
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">

                        {active.mockType === "students" && (
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-4 py-2.5 border-b border-slate-150 flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Student Profile</span>
                              <span className="text-[9px] bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">ACTIVE</span>
                            </div>
                            <div className="p-4 flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1A2E6B] to-[#3DB8E8] flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0">SH</div>
                              <div className="flex-1">
                                <p className="text-xs font-bold text-slate-800">Sazzad Hossain</p>
                                <p className="text-[10px] text-slate-400 mt-0.5">Class 8 · Roll: 04 · Bangla Version</p>
                                <div className="flex items-center gap-1 mt-1">
                                  <Smartphone className="w-3 h-3 text-[#3DB8E8]" />
                                  <span className="text-[10px] text-slate-400">Father: +880 1712-345678</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] text-slate-400 font-mono">ST-2026-004</p>
                                <p className="text-[10px] text-[#3DB8E8] font-semibold mt-1 cursor-pointer hover:underline">View Ledger →</p>
                              </div>
                            </div>
                            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                              <span className="text-[10px] text-[#3DB8E8] font-bold cursor-pointer hover:underline">Edit</span>
                              <span className="text-slate-200">|</span>
                              <span className="text-[10px] text-[#3DB8E8] font-bold cursor-pointer hover:underline">Send SMS</span>
                              <span className="text-slate-200">|</span>
                              <span className="text-[10px] text-slate-400 font-bold cursor-pointer hover:underline">Archive</span>
                            </div>
                          </div>
                        )}

                        {active.mockType === "exams" && (
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm text-xs">
                            <div className="bg-gradient-to-r from-violet-600 to-violet-700 px-4 py-2.5 text-white flex items-center justify-between">
                              <span className="font-bold">English Weekly Exam</span>
                              <span className="text-violet-200 text-[10px]">Pass: 33 / 100</span>
                            </div>
                            <div className="divide-y divide-slate-100">
                              {[
                                { name: "Sazzad Hossain", roll: "04", marks: 88, grade: "A+", rank: "1st", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
                                { name: "Tasnim Ara", roll: "02", marks: 74, grade: "A", rank: "2nd", color: "text-teal-600 bg-teal-50 border-teal-100" },
                                { name: "Mahfuz Islam", roll: "07", marks: 61, grade: "A-", rank: "3rd", color: "text-blue-600 bg-blue-50 border-blue-100" },
                              ].map(r => (
                                <div key={r.name} className="px-4 py-2.5 flex items-center justify-between">
                                  <div>
                                    <p className="font-bold text-slate-800 text-[11px]">{r.name}</p>
                                    <p className="text-[10px] text-slate-400">Roll: {r.roll} · Marks: {r.marks}</p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`font-bold text-[11px] border px-2 py-0.5 rounded-lg ${r.color}`}>{r.grade}</span>
                                    <span className="text-[10px] text-slate-400">{r.rank}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {active.mockType === "fees" && (
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm text-xs">
                            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-4 py-2.5 text-white flex items-center justify-between">
                              <span className="font-bold">Billing Ledger</span>
                              <span className="text-emerald-200 text-[10px]">June 2026</span>
                            </div>
                            <div className="p-4 space-y-3">
                              <div className="flex items-center justify-between bg-slate-50 rounded-lg p-3 border border-slate-100">
                                <div>
                                  <p className="font-bold text-slate-800">Sazzad Hossain</p>
                                  <p className="text-[10px] text-slate-400 mt-0.5">June Tuition · ৳3,000</p>
                                </div>
                                <span className="text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-1 rounded-lg">৳3,000 DUE</span>
                              </div>
                              <div className="flex items-center justify-between bg-slate-50 rounded-lg p-3 border border-slate-100">
                                <div>
                                  <p className="font-bold text-slate-800">Tasnim Ara</p>
                                  <p className="text-[10px] text-slate-400 mt-0.5">June Tuition · ৳3,000</p>
                                </div>
                                <span className="text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-1 rounded-lg">PAID ✓</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {active.mockType === "sms" && (
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm text-xs">
                            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2.5 text-white flex items-center justify-between">
                              <span className="font-bold">SMS Template Editor</span>
                              <span className="text-orange-200 text-[10px]">Variables: enabled</span>
                            </div>
                            <div className="p-4 space-y-3">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Template:</span>
                                <span className="font-mono font-bold text-slate-700 text-[11px]">due_reminder</span>
                              </div>
                              <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 font-mono text-[11px] text-slate-600 leading-relaxed">
                                Dear Guardian, tuition fees of <span className="bg-yellow-100 text-yellow-800 rounded px-1 font-bold">{"{student_name}"}</span> for <span className="bg-yellow-100 text-yellow-800 rounded px-1 font-bold">{"{month}"}</span> is outstanding: <span className="bg-yellow-100 text-yellow-800 rounded px-1 font-bold">৳{"{due_amount}"}</span>. Please clear dues promptly.
                              </div>
                              <button className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-[11px] py-2 rounded-lg">
                                Send to 24 Recipients →
                              </button>
                            </div>
                          </div>
                        )}

                        {active.mockType === "expenses" && (
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm text-xs">
                            <div className="bg-gradient-to-r from-rose-500 to-rose-600 px-4 py-2.5 text-white flex items-center justify-between">
                              <span className="font-bold">June 2026 Expenditure</span>
                              <span className="text-rose-200 text-[10px]">Total: ৳49,000</span>
                            </div>
                            <div className="p-4 space-y-3.5">
                              {[
                                { label: "Office Rent", amount: "৳25,000", pct: 51 },
                                { label: "Teacher Salary", amount: "৳18,000", pct: 37 },
                                { label: "Utilities & Misc", amount: "৳6,000", pct: 12 },
                              ].map(e => (
                                <div key={e.label} className="space-y-1.5">
                                  <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                                    <span>{e.label}</span>
                                    <span className="font-mono">{e.amount}</span>
                                  </div>
                                  <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div className="bg-gradient-to-r from-rose-500 to-rose-400 h-2 rounded-full" style={{ width: `${e.pct}%` }} />
                                  </div>
                                  <p className="text-[10px] text-slate-400 text-right">{e.pct}% of total</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {active.mockType === "reports" && (
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm text-xs">
                            <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-4 py-2.5 text-white flex items-center justify-between">
                              <span className="font-bold">Fee Collection Report</span>
                              <button className="bg-white text-cyan-700 font-bold px-3 py-1 rounded-lg text-[10px] hover:bg-cyan-50 transition-colors">
                                ↓ Export CSV
                              </button>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full text-[11px]">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-400 uppercase">Student</th>
                                    <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-400 uppercase">Class</th>
                                    <th className="px-4 py-2 text-right text-[10px] font-bold text-slate-400 uppercase">Paid</th>
                                    <th className="px-4 py-2 text-right text-[10px] font-bold text-slate-400 uppercase">Due</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                  {[
                                    { name: "Sazzad Hossain", cls: "Class 8", paid: "৳3,000", due: "৳0" },
                                    { name: "Tasnim Ara", cls: "Class 7", paid: "৳0", due: "৳3,000" },
                                    { name: "Mahfuz Islam", cls: "Class 8", paid: "৳1,500", due: "৳1,500" },
                                  ].map(r => (
                                    <tr key={r.name} className="hover:bg-slate-50">
                                      <td className="px-4 py-2.5 font-semibold text-slate-700">{r.name}</td>
                                      <td className="px-4 py-2.5 text-slate-500">{r.cls}</td>
                                      <td className="px-4 py-2.5 text-right text-emerald-600 font-mono font-bold">{r.paid}</td>
                                      <td className="px-4 py-2.5 text-right text-rose-500 font-mono font-bold">{r.due}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                      </div>
                    </div>

                  </div>
                </div>

              </motion.div>
            </AnimatePresence>

            {/* Interactive Simulator */}
            <div className="bg-gradient-to-br from-slate-900 via-[#0f1e4a] to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#3DB8E8]/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-start gap-3 pb-5 border-b border-white/10 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#3DB8E8]/15 border border-[#3DB8E8]/20 flex items-center justify-center flex-shrink-0">
                    <Activity className="w-5 h-5 text-[#3DB8E8]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold">Interactive Payment Simulator</h3>
                      <span className="text-[9px] bg-[#3DB8E8]/15 text-[#3DB8E8] border border-[#3DB8E8]/20 px-2 py-0.5 rounded-full font-mono uppercase">Live</span>
                    </div>
                    <p className="text-slate-400 text-xs mt-0.5">Simulate a fee collection and watch how student billing state updates in real time.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  <div className="space-y-5">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Outstanding Due</p>
                      <p className="text-2xl font-black font-mono text-white">৳3,000</p>
                      <p className="text-[10px] text-slate-500">June Tuition · Sazzad Hossain</p>
                    </div>

                    <form onSubmit={handleSimulatePayment} className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 font-bold uppercase block">Amount to Collect (BDT)</label>
                        <input
                          type="number" min="1" max="3000"
                          value={simPaidAmount}
                          onChange={e => setSimPaidAmount(e.target.value)}
                          placeholder="e.g. 3000 or 1500"
                          className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#3DB8E8] font-mono transition-colors"
                          required
                        />
                      </div>
                      <button type="submit" className="w-full bg-[#3DB8E8] hover:bg-[#2fa3ce] text-white text-sm font-bold py-2.5 px-4 rounded-xl transition-all shadow cursor-pointer">
                        Record Collection
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={() => { setSimBillStatus("Unpaid"); setSimLedgerLogs([{ desc: "June Tuition assigned (৳3,000)", date: "June 01" }]) }}
                      className="text-[11px] text-slate-600 hover:text-slate-400 transition-colors underline underline-offset-2"
                    >
                      Reset simulation
                    </button>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-200">Sazzad Hossain</p>
                        <p className="text-[10px] text-slate-500">Class 8 · Tuition Ledger</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] border ${
                        simBillStatus === "Paid" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        simBillStatus === "Partial" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                        "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}>
                        {simBillStatus.toUpperCase()}
                      </span>
                    </div>
                    <div className="p-4 space-y-2.5">
                      <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Transaction Log</p>
                      <div className="space-y-2 max-h-[140px] overflow-y-auto">
                        {simLedgerLogs.map((log, idx) => (
                          <motion.div
                            key={idx}
                            initial={idx === 0 ? { opacity: 0, y: -8 } : false}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex justify-between items-start gap-3 bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400"
                          >
                            <span>{log.desc}</span>
                            <span className="text-slate-600 flex-shrink-0">{log.date}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-6 mb-0 mt-6">
        <div className="relative bg-gradient-to-br from-[#1A2E6B] to-[#0f1e4a] rounded-3xl p-10 sm:p-14 text-white text-center overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[-20%] right-[-5%] w-[350px] h-[350px] rounded-full bg-[#3DB8E8]/10 blur-[80px]" />
            <div className="absolute bottom-[-20%] left-[-5%] w-[300px] h-[300px] rounded-full bg-[#C8922A]/10 blur-[80px]" />
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          </div>
          <div className="relative z-10 space-y-4 max-w-lg mx-auto">
            <span className="inline-block bg-[#C8922A]/20 border border-[#C8922A]/30 text-[#C8922A] text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full">
              Enrollment Open 2026
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Join St. Philipe Academic?
            </h2>
            <p className="text-white/55 text-sm leading-relaxed">
              Expert coaching for Class 3–8 students. English & Bangla Medium. Small disciplined batches with proven results.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/" className="flex items-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5 text-sm">
                Visit Main Site <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm">
                Staff Portal →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800/60 relative mt-14">
        <div className="h-px absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C8922A]/40 to-transparent" />
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#3DB8E8]" />
            </div>
            <div>
              <p className="text-white text-sm font-bold">St. Philipe Academic</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Management System · Build v2.4.1</p>
            </div>
          </div>
          <div className="text-center sm:text-right space-y-1.5">
            <p className="text-xs text-slate-500">© 2026 St. Philipe Academic. All rights reserved.</p>
            <p className="text-[10px] text-slate-600">
              Developed by{" "}
              <a href="https://hasan0481.netlify.app/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#3DB8E8] font-semibold transition-colors">
                Mahamudul Hasan
              </a>
            </p>
            <div className="flex items-center justify-center sm:justify-end gap-3">
              <Link href="/" className="text-[11px] text-slate-500 hover:text-[#3DB8E8] transition-colors">Home</Link>
              <span className="text-slate-700">·</span>
              <Link href="/login" className="text-[11px] text-slate-500 hover:text-[#3DB8E8] transition-colors">Staff Login</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}
