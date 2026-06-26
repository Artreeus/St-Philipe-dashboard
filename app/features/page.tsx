"use client"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import {
  GraduationCap, ClipboardList, DollarSign, MessageSquare,
  BarChart3, ShieldCheck, ArrowLeft, ArrowRight, BookOpen, Check, Play,
  Receipt, Smartphone, UserPlus, Settings, FileText, Activity, ChevronRight
} from "lucide-react"

// Features Data
const SECTIONS = [
  {
    id: "students",
    title: "Student Registry",
    subtitle: "Profile enrollment & roster management",
    icon: GraduationCap,
    desc: "A centralized directory for managing all student details, academic history, and parent/guardian contact numbers.",
    steps: [
      { title: "Enroll Student", text: "Click 'Add Student' in the registry. Enter their name, mobile, photo, roll number, and choose their Class and Batch assignments." },
      { title: "Assign Guardian", text: "Fill in the guardian details including their full name and mobile number. This is critical for automated SMS updates." },
      { title: "Manage Roster", text: "Filter students by class or batch. Edit profiles, review billing ledger shortcuts, or archive students who complete their terms." }
    ],
    mockTitle: "Registry Interface Mockup",
    mockType: "students"
  },
  {
    id: "exams",
    title: "Exams & Results",
    subtitle: "Marks calculation, grades & rank auto-assignment",
    icon: ClipboardList,
    desc: "Create coaching centre examinations, input raw student marks, and let the system calculate pass status, grades, and class ranks.",
    steps: [
      { title: "Define Exam", text: "Navigate to Exams, click 'Add Exam' and select the Class, Subject, Exam Type (Weekly, Monthly, etc.), and max/pass marks." },
      { title: "Enter Student Marks", text: "Select the exam and click 'Enter Marks'. Type in raw scores or flag absent students. Ranks and grades calculate instantly." },
      { title: "Publish & Notify", text: "Click 'Publish' to make results official. Tutors can now download results sheets or dispatch grades to parents via SMS." }
    ],
    mockTitle: "Result Compilation Sheet Mockup",
    mockType: "exams"
  },
  {
    id: "fees",
    title: "Smart Ledgers & Fees",
    subtitle: "Tuition collection, due alerts & receipts",
    icon: DollarSign,
    desc: "Orchestrate monthly recurring fee categories, log cash or mobile banking payments, and track outstanding school balances.",
    steps: [
      { title: "Configure Fees", text: "Define fee categories (e.g. June Tuition, Model Test Fee) with custom amounts and frequency under the Fee categories panel." },
      { title: "Record Collections", text: "Click 'Collect' on a student's billing row. Type the cash or mobile banking amount and select the transaction channel." },
      { title: "Print PDF Receipts", text: "Access the student's detailed Ledger history. View transaction receipts with tracking numbers, ready for export or printing." }
    ],
    mockTitle: "Student Account Ledger Mockup",
    mockType: "fees"
  },
  {
    id: "sms",
    title: "Direct SMS Engine",
    subtitle: "Dynamic template variables & bulk broadcast",
    icon: MessageSquare,
    desc: "Broadcast instant SMS alerts to parents regarding weekly test scores, outstanding dues, or general academic announcements.",
    steps: [
      { title: "Create Templates", text: "Go to Settings → SMS Templates. Define standard formats like 'due_reminder' or 'exam_result' with variable hooks." },
      { title: "Target Recipients", text: "Select individual students or bulk-select outstanding dues lists and exam results directly from their respective screens." },
      { title: "Dispatch Broadcast", text: "Open the preview modal, choose the active SMS template, verify variables like student name or marks, and transmit." }
    ],
    mockTitle: "SMS Gateway Template Mockup",
    mockType: "sms"
  },
  {
    id: "expenses",
    title: "Expenses Tracking",
    subtitle: "Manage utilities, rents & staff payroll",
    icon: Receipt,
    desc: "Maintain a clear ledger of coaching centre spending. Categorize payments to teachers, office rents, and administrative supplies.",
    steps: [
      { title: "Record Spending", text: "Click 'Add Expense', input the title, amount, date, and select the category (Utilities, Salaries, Rent, etc.)." },
      { title: "Analyze Outflows", text: "The dashboard displays category breakdowns as horizontal comparative bar charts showing where resources are allocated." },
      { title: "Consolidate Audits", text: "Review logged spending histories marked with the admin user who created the entry to maintain accountability." }
    ],
    mockTitle: "Monthly Expense Chart Mockup",
    mockType: "expenses"
  },
  {
    id: "reports",
    title: "Reports & Audits",
    subtitle: "CSV data export & audit logs",
    icon: BarChart3,
    desc: "Compile system reports covering revenue collection, SMS usage, student registrations, and administrative audit logs.",
    steps: [
      { title: "Select Parameters", text: "Choose the target report tab (e.g. Fees Collection), then filter by specific Class, Month, and Year parameters." },
      { title: "Analyze Tabular Metrics", text: "Review compiled totals, paid statuses, and credit usages in clean visual tables before exporting." },
      { title: "Export to CSV", text: "Click the 'Download CSV' action to export the exact tabular data directly into your spreadsheets for custom audits." }
    ],
    mockTitle: "CSV Report Exporter Mockup",
    mockType: "reports"
  }
]

export default function FeaturesGuidePage() {
  const [activeSection, setActiveSection] = useState("students")
  const [demoStep, setDemoStep] = useState(0)

  // Simulation state for interactive workflows
  const [simBillStatus, setSimBillStatus] = useState("Unpaid")
  const [simPaidAmount, setSimPaidAmount] = useState("")
  const [simLedgerLogs, setSimLedgerLogs] = useState<Array<{ desc: string; date: string }>>([
    { desc: "June Tuition assigned (৳3,000)", date: "June 01" }
  ])

  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(simPaidAmount)
    if (!amt || amt <= 0) return
    
    if (amt >= 3000) {
      setSimBillStatus("Paid")
      setSimLedgerLogs(prev => [
        { desc: `Recorded payment of ৳${amt.toLocaleString()} via Cash. Bal: ৳0.`, date: "Today" },
        ...prev
      ])
    } else {
      setSimBillStatus("Partial")
      setSimLedgerLogs(prev => [
        { desc: `Recorded partial payment of ৳${amt.toLocaleString()}. Bal: ৳${(3000 - amt).toLocaleString()}.`, date: "Today" },
        ...prev
      ])
    }
    setSimPaidAmount("")
  }

  const activeData = SECTIONS.find(s => s.id === activeSection) || SECTIONS[0]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-[#3DB8E8]/30 selection:text-[#1A2E6B]">
      
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[5%] w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[100px]" />
        <div className="absolute top-[-5%] right-[5%] w-[500px] h-[500px] rounded-full bg-cyan-400/5 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-slate-200/80 transition-all">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1A2E6B] to-[#3DB8E8] p-0.5 flex items-center justify-center shadow-md shadow-blue-900/10 hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center p-1">
                <Image
                  src="/St-philipes-main-logo.png"
                  alt="St. Philipe"
                  width={32}
                  height={32}
                  className="rounded-full object-contain"
                />
              </div>
            </Link>
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-none tracking-tight">St. Philipe Academic</p>
              <p className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mt-1">Guide &amp; Features</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-medium text-slate-600 hover:text-[#1A2E6B] transition-colors flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Home
            </Link>
            <Link
              href="/login"
              className="group flex items-center gap-1.5 bg-[#1A2E6B] hover:bg-[#152557] text-white text-sm font-semibold px-4.5 py-2 rounded-xl shadow transition-all"
            >
              Sign In
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12 flex-1 w-full space-y-12">
        
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3 max-w-xl mx-auto"
        >
          <div className="inline-block bg-[#1A2E6B]/5 text-[#1A2E6B] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
            Documentation Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How The Management OS Works
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            Explore step-by-step guides, user workflows, and interactive simulators for all core modules.
          </p>
        </motion.div>

        {/* Outer Grid layout: left sidebar menu, right contents */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar Menu */}
          <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm space-y-2.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 mb-1.5">
              Features directory
            </p>
            {SECTIONS.map(s => {
              const Icon = s.icon
              const isActive = activeSection === s.id
              return (
                <motion.button
                  key={s.id}
                  onClick={() => {
                    setActiveSection(s.id)
                    setDemoStep(0)
                  }}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-left transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#1A2E6B] text-white shadow-md shadow-blue-950/15"
                      : "text-slate-600 hover:text-[#1A2E6B] hover:bg-slate-50"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? "bg-white/10 text-white" : "bg-slate-100 text-slate-500"}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold leading-tight">{s.title}</p>
                    <p className={`text-[10px] truncate max-w-[190px] mt-0.5 ${isActive ? "text-white/60" : "text-slate-400"}`}>
                      {s.subtitle}
                    </p>
                  </div>
                  <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${isActive ? "translate-x-0.5 text-white" : "text-slate-350"}`} />
                </motion.button>
              )
            })}
          </div>

          {/* Right Content View */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Card Panel */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
              
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-150 pb-5">
                <div className="space-y-1">
                  <span className="text-[10px] bg-[#3DB8E8]/10 text-[#1A2E6B] px-2.5 py-0.5 rounded-full font-bold uppercase">
                    Module Guide
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">{activeData.title}</h2>
                  <p className="text-slate-500 text-xs sm:text-sm">{activeData.desc}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#1A2E6B]/5 border border-[#1A2E6B]/10 flex items-center justify-center text-[#1A2E6B] flex-shrink-0">
                  <activeData.icon className="w-6 h-6" />
                </div>
              </div>

              {/* Step-by-Step Instructions */}
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Operational Guidelines
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {activeData.steps.map((step, index) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-4 border border-slate-150 space-y-1.5 relative overflow-hidden">
                      <span className="absolute -top-1.5 -right-1.5 text-3xl font-black text-slate-100 select-none">
                        {index + 1}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 relative z-10">
                        <Check className="w-3.5 h-3.5 text-[#3DB8E8]" />
                        {step.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed relative z-10">
                        {step.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulated UI Mockup Panels */}
              <div className="space-y-3.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {activeData.mockTitle}
                </p>
                
                {/* Visual rendering according to the mockType */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  
                  {activeData.mockType === "students" && (
                    <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-slate-50 px-4 py-2 border-b border-slate-150 flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase">
                        <span>Student details</span>
                        <span>Billing Short-cut</span>
                      </div>
                      <div className="p-4 flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#1A2E6B]/5 border border-slate-200 flex items-center justify-center text-[#1A2E6B] font-extrabold text-sm flex-shrink-0">
                          SH
                        </div>
                        <div className="text-center sm:text-left space-y-0.5">
                          <p className="text-xs font-bold text-slate-800">Sazzad Hossain</p>
                          <p className="text-[10px] text-slate-400">Class: 10 · Roll: 12 · Batch: Sunday Evening</p>
                          <p className="text-[10px] text-slate-400 flex items-center justify-center sm:justify-start gap-1">
                            <Smartphone className="w-3 h-3 text-[#3DB8E8]" /> Guardian Phone: +880 1712-345678
                          </p>
                        </div>
                        <div className="sm:ml-auto flex flex-col gap-1 items-center sm:items-end">
                          <span className="text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded-full font-bold">
                            ACTIVE
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                            ID: ST-2026-004
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-50/50 px-4 py-2 flex items-center justify-between border-t border-slate-150 text-[10px]">
                        <span className="text-[#1A2E6B] font-semibold">Actions Available:</span>
                        <div className="flex gap-2">
                          <span className="text-[#3DB8E8] hover:underline cursor-pointer font-bold">Edit Details</span>
                          <span className="text-slate-400">|</span>
                          <span className="text-[#3DB8E8] hover:underline cursor-pointer font-bold">Billing Ledger</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeData.mockType === "exams" && (
                    <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-sm text-xs">
                      <div className="bg-slate-50 px-3.5 py-2.5 border-b border-slate-150 flex items-center justify-between font-bold text-[#1A2E6B]">
                        <span>English Weekly Exam</span>
                        <span className="text-slate-400 font-normal text-[10px]">Pass Score: 33 / 100</span>
                      </div>
                      <div className="p-3 divide-y divide-slate-100">
                        <div className="py-2 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-800">Sazzad Hossain</p>
                            <p className="text-[10px] text-slate-400">Roll: 12 · Marks: 85</p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Grade: A+</span>
                            <p className="text-[10px] text-slate-400 mt-1">Rank: 1st</p>
                          </div>
                        </div>
                        <div className="py-2 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-800">Tasnim Ara Begum</p>
                            <p className="text-[10px] text-slate-400">Roll: 05 · Marks: 72</p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded">Grade: A</span>
                            <p className="text-[10px] text-slate-400 mt-1">Rank: 2nd</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeData.mockType === "fees" && (
                    <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-sm text-xs">
                      <div className="bg-slate-50 px-3.5 py-2.5 border-b border-slate-150 flex items-center justify-between font-bold text-slate-800">
                        <span>Fee Registry: Class 10 (Sunday Batch)</span>
                        <span className="text-slate-400 font-mono text-[10px]">Month: June 2026</span>
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <div>
                            <p className="font-bold text-slate-800">Tuition Fee Category</p>
                            <p className="text-[10px] text-slate-400">Assigned base amount: ৳3,000</p>
                          </div>
                          <span className="text-[10px] bg-[#1A2E6B]/5 text-[#1A2E6B] border border-[#1A2E6B]/15 px-2 py-0.5 rounded font-bold">
                            Recurring
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">Student: Sazzad Hossain</span>
                          <span className="text-rose-500 font-bold bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">
                            ৳3,000 UNPAID
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeData.mockType === "sms" && (
                    <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-sm text-xs">
                      <div className="bg-[#1A2E6B] text-white px-3.5 py-2.5 flex items-center justify-between">
                        <span className="font-bold">SMS Template Configurator</span>
                        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono">Variables allowed</span>
                      </div>
                      <div className="p-4 space-y-3">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Template Name</p>
                          <p className="font-mono font-bold text-slate-800 mt-0.5">due_reminder</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Message Body Format</p>
                          <p className="bg-slate-50 p-2.5 rounded border border-slate-150 text-[11px] font-mono text-slate-700 leading-relaxed mt-1">
                            Dear Guardian, tuition fees of <span className="bg-yellow-100 text-slate-800 rounded px-0.5 font-bold">{"{student_name}"}</span> for <span className="bg-yellow-100 text-slate-800 rounded px-0.5 font-bold">{"{month}"}</span> is outstanding: <span className="bg-yellow-100 text-slate-800 rounded px-0.5 font-bold">৳{"{due_amount}"}</span>. Please clear dues.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeData.mockType === "expenses" && (
                    <div className="bg-white border border-slate-150 rounded-xl p-4 shadow-sm text-xs space-y-3.5">
                      <p className="font-bold text-slate-800">Monthly Expenditures (June 2026)</p>
                      
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-slate-600 font-bold">
                            <span>Office Rent</span>
                            <span className="font-mono">৳25,000</span>
                          </div>
                          <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-[#1A2E6B] h-2 rounded-full" style={{ width: "65%" }} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-slate-600 font-bold">
                            <span>Teacher Salary</span>
                            <span className="font-mono">৳12,000</span>
                          </div>
                          <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-[#1A2E6B] h-2 rounded-full" style={{ width: "32%" }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeData.mockType === "reports" && (
                    <div className="bg-white border border-slate-150 rounded-xl p-4 shadow-sm text-xs space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="font-bold text-slate-800">Export Registry Data</span>
                        <button className="bg-[#1A2E6B] text-white px-2.5 py-1 rounded text-[10px] font-bold shadow-sm flex items-center gap-1">
                          Download CSV Report
                        </button>
                      </div>
                      <div className="bg-slate-50 rounded p-2 text-[10px] font-mono text-slate-500 overflow-x-auto whitespace-pre">
                        "Student ID","Name","Class","Total Paid","Dues Outstanding"{"\n"}
                        "ST-001","Sazzad Hossain","Class 10",3000,0{"\n"}
                        "ST-002","Mustafa Kamal","Class 10",0,3000
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

            {/* Interactive Workflow simulator (Interactive Playground) */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="space-y-1 pb-4 border-b border-white/10 mb-6">
                <span className="text-[10px] bg-[#3DB8E8]/10 text-[#3DB8E8] px-2 py-0.5 rounded font-mono uppercase">
                  Live simulator
                </span>
                <h3 className="text-lg font-bold text-slate-150 flex items-center gap-2 mt-1">
                  <Activity className="w-5 h-5 text-[#3DB8E8]" /> Interactive Ledger Workflow
                </h3>
                <p className="text-slate-400 text-xs">
                  Run through a simulated payment transaction. Watch how student billing states updates in real time.
                </p>
              </div>

              {/* Step content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                
                {/* Left side: Controls */}
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Transaction Panel
                  </p>

                  <form onSubmit={handleSimulatePayment} className="space-y-3.5">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        Outstanding Due Amount
                      </label>
                      <p className="text-lg font-bold font-mono text-white">৳3,000</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 block">
                        Record Paid Amount (BDT)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="3000"
                        value={simPaidAmount}
                        onChange={(e) => setSimPaidAmount(e.target.value)}
                        placeholder="e.g. 3000 or 1500"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#3DB8E8] font-mono"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#3DB8E8] hover:bg-[#2fa3ce] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all cursor-pointer shadow"
                    >
                      Record Collection
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setSimBillStatus("Unpaid")
                      setSimLedgerLogs([{ desc: "June Tuition assigned (৳3,000)", date: "June 01" }])
                    }}
                    className="text-[11px] text-slate-500 hover:text-slate-400 hover:underline block"
                  >
                    Reset Workflow
                  </button>
                </div>

                {/* Right side: Mock Screen */}
                <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4.5 space-y-3.5 text-xs font-sans">
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-200">Sazzad Hossain</p>
                      <p className="text-[10px] text-slate-500">Class 10 · Tuition Ledger</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                      simBillStatus === "Paid" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" :
                      simBillStatus === "Partial" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                      "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                    }`}>
                      {simBillStatus.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-slate-900">
                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-wide">
                      Transaction Logs
                    </p>
                    <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                      {simLedgerLogs.map((log, idx) => (
                        <div key={idx} className="flex justify-between items-start gap-3 bg-slate-900/50 p-2 rounded border border-slate-900 text-[10px] font-mono text-slate-400">
                          <span>{log.desc}</span>
                          <span className="text-slate-600 flex-shrink-0">{log.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

      {/* Enrollment CTA */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 mt-8 mb-0">
        <div className="bg-[#1A2E6B] rounded-3xl p-8 sm:p-10 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[-20%] right-[-5%] w-[300px] h-[300px] rounded-full bg-[#3DB8E8]/10 blur-[80px]" />
            <div className="absolute bottom-[-20%] left-[-5%] w-[300px] h-[300px] rounded-full bg-[#C8922A]/10 blur-[80px]" />
            <div
              className="absolute inset-0 opacity-[0.025]"
              style={{
                backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />
          </div>
          <div className="relative z-10 space-y-5 max-w-xl mx-auto">
            <span className="inline-block bg-[#C8922A]/15 border border-[#C8922A]/30 text-[#C8922A] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              Enrollment Open
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Join St. Philipe Academic?
            </h2>
            <p className="text-white/60 text-sm leading-relaxed">
              Explore our SSC and HSC programmes, meet our expert faculty, and secure your child&apos;s place in the upcoming academic year.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/"
                className="flex items-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-black/20 transition-all hover:-translate-y-0.5 text-sm"
              >
                Visit Main Site <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm"
              >
                Staff Portal →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800/60 relative z-10 mt-14">
        <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C8922A]/40 to-transparent" />
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 p-1.5 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-[#3DB8E8]" />
              </div>
              <p className="text-white text-sm font-bold tracking-tight">St. Philipe Academic</p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              High-fidelity management portal for student registries, exam results, billing, and SMS communications.
            </p>
          </div>
          <div className="md:col-span-5 md:text-right space-y-2">
            <p className="text-xs text-slate-500">© 2026 St. Philipe Academic. All rights reserved.</p>
            <p className="text-[10px] text-slate-600 font-mono">Build v2.4.1 · SSL Secured</p>
            <div className="flex items-center justify-end gap-3 pt-1">
              <Link href="/" className="text-[11px] text-slate-500 hover:text-[#3DB8E8] transition-colors font-medium">Home</Link>
              <span className="text-slate-700">·</span>
              <Link href="/login" className="text-[11px] text-slate-500 hover:text-[#3DB8E8] transition-colors font-medium">Staff Login</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}
