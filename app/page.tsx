import { redirect } from "next/navigation"
import { auth } from "@/auth"
import Link from "next/link"
import Image from "next/image"
import {
  GraduationCap, ClipboardList, DollarSign, MessageSquare,
  BarChart3, ShieldCheck, ArrowRight, Users, BookOpen, CheckCircle2,
} from "lucide-react"

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Student Management",
    desc: "Enroll and manage student profiles, photos, guardians, and academic history in one place.",
  },
  {
    icon: ClipboardList,
    title: "Exams & Results",
    desc: "Create exams, enter marks, auto-calculate grades and ranks, and publish results instantly.",
  },
  {
    icon: DollarSign,
    title: "Fee Tracking",
    desc: "Assign fees, record payments, generate receipts, and monitor dues with one-click reports.",
  },
  {
    icon: MessageSquare,
    title: "SMS Notifications",
    desc: "Send bulk SMS to students and guardians using templates. Track delivery status in real time.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    desc: "Generate student, fee, exam, and SMS reports with CSV export and dashboard charts.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Role Access",
    desc: "7 roles — Super Admin to Read-Only. Every user sees exactly what they need, nothing more.",
  },
]

const STATS = [
  { label: "Student Records", value: "1,000+" },
  { label: "Exam Modules", value: "Full Suite" },
  { label: "SMS Integration", value: "Built-in" },
  { label: "Report Types", value: "4 Types" },
]

export default async function LandingPage() {
  const session = await auth()
  if (session?.user) redirect("/dashboard")

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1A2E6B] p-0.5 flex items-center justify-center">
              <Image
                src="/St-philipes-main-logo.png"
                alt="St. Philipe"
                width={32}
                height={32}
                className="rounded-full object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-tight">St. Philipe Academic</p>
              <p className="text-[10px] text-gray-400 leading-tight">Management System</p>
            </div>
          </div>
          <Link
            href="/login"
            className="flex items-center gap-1.5 bg-[#1A2E6B] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#1A2E6B]/90 transition-colors"
          >
            Login <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1A2E6B] via-[#1A2E6B] to-[#0f1c46] text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 text-[#3DB8E8] text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-white/10">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All systems operational
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-5">
              Manage Your Coaching Centre
              <span className="text-[#3DB8E8]"> with Confidence</span>
            </h1>
            <p className="text-white/70 text-lg leading-relaxed mb-8">
              A complete management system for St. Philipe Academic — students, exams, fees, SMS, and reports, all in one place.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="flex items-center gap-2 bg-[#3DB8E8] hover:bg-[#3DB8E8]/90 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Login to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3 rounded-xl border border-white/20 transition-colors"
              >
                Explore Features
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-[#1A2E6B]/5 border-y border-[#1A2E6B]/10">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-extrabold text-[#1A2E6B]">{s.value}</div>
                <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Everything you need, nothing you don't</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Built specifically for coaching centres — lean, fast, and purpose-driven.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => {
              const Icon = f.icon
              return (
                <div key={f.title} className="p-6 rounded-2xl border border-gray-100 hover:border-[#3DB8E8]/30 hover:shadow-md transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-[#1A2E6B]/8 flex items-center justify-center mb-4 group-hover:bg-[#3DB8E8]/10 transition-colors">
                    <Icon className="w-5 h-5 text-[#1A2E6B] group-hover:text-[#3DB8E8] transition-colors" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-[#1A2E6B] to-[#3DB8E8] py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white mb-4">Ready to get started?</h2>
          <p className="text-white/75 mb-8">Log in to your dashboard and take control of your coaching centre today.</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-white text-[#1A2E6B] font-bold px-8 py-3.5 rounded-xl hover:bg-white/90 transition-colors text-sm"
          >
            <Users className="w-4 h-4" />
            Login to Dashboard
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1A2E6B] text-white/50 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-white/70" />
            </div>
            <div>
              <p className="text-white text-xs font-bold leading-tight">St. Philipe Academic</p>
              <p className="text-[10px] leading-tight">Unleash Your Potential, Illuminate Your Path</p>
            </div>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} St. Philipe Academic. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
