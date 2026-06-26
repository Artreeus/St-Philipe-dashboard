"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import {
  Menu, X, ChevronRight, ChevronDown, ArrowRight,
  GraduationCap, Users, BookOpen, Trophy, Clock, MessageSquare,
  Star, Award, Target, CheckCircle2, MapPin, Phone, Mail,
  BarChart3, Zap, ClipboardList,
} from "lucide-react"

// ─── Brand tokens ────────────────────────────────────────
// Navy  #1A2E6B  |  Gold #C8922A  |  Cyan #3DB8E8
// BG    #EEF2FA  |  Border #E2EAF4  |  Card #F7F9FD

const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } }
const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }

// ─── Data ────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Courses",      href: "#courses" },
  { label: "Results",      href: "#results" },
  { label: "How to Enroll", href: "#enroll" },
  { label: "Contact",      href: "#contact" },
]

const STATS = [
  { value: "12+",    label: "Years of Excellence",        icon: Award,   color: "text-[#C8922A]",   bg: "bg-[#C8922A]/10" },
  { value: "600+",   label: "Students Enrolled",          icon: Users,   color: "text-[#3DB8E8]",   bg: "bg-[#3DB8E8]/10" },
  { value: "98%+",   label: "Annual Pass Rate",           icon: Trophy,  color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { value: "Cl. 3–8", label: "English & Bangla Medium",  icon: Star,    color: "text-[#C8922A]",   bg: "bg-[#C8922A]/10" },
]

const WHY_US = [
  { icon: GraduationCap, title: "Expert Faculty",         desc: "Subject specialists with 10+ years of teaching experience and deep knowledge of both Bangla Medium and English Medium curricula." },
  { icon: Users,          title: "Small Batch Sizes",     desc: "Maximum 25 students per batch so every student gets personal attention and can ask questions freely." },
  { icon: Target,         title: "Result-Oriented",       desc: "Weekly tests, monthly mock exams, and detailed teacher feedback create consistent, measurable improvement throughout the year." },
  { icon: MessageSquare,  title: "Guardian SMS Alerts",   desc: "Parents receive instant SMS notifications for exam results, attendance flags, and fee reminders." },
  { icon: Clock,          title: "Flexible Scheduling",   desc: "Morning and evening batches accommodate every student's school timetable across all class levels." },
  { icon: BarChart3,      title: "Progress Tracking",     desc: "Detailed performance analytics help identify and address weak subjects so students stay ahead all year long." },
]

const COURSES = [
  {
    id: "bn-primary",
    level: "Bangla Medium",
    grades: "Class III – V",
    badge: "Primary",
    accent: "#3DB8E8",
    tagCls: "bg-[#3DB8E8]/10 text-[#3DB8E8] border-[#3DB8E8]/25",
    barCls: "bg-[#3DB8E8]",
    subjects: [
      "Bangla (Sahityo & Byakaran)",
      "English",
      "Mathematics",
      "Primary Science",
      "Bangladesh & Global Studies",
      "Religion (Islamic / Hindu)",
    ],
    batches: [
      { label: "Morning", time: "7:30 – 9:00 AM", days: "Sat – Thu" },
      { label: "Evening", time: "4:00 – 5:30 PM", days: "Sat – Thu" },
    ],
    fee: "৳1,200 / month",
    desc: "Foundational coaching for Bangla Medium primary students — building strong basics in core subjects and nurturing disciplined study habits from an early age.",
  },
  {
    id: "bn-junior",
    level: "Bangla Medium",
    grades: "Class VI – VIII",
    badge: "Junior",
    accent: "#1A2E6B",
    tagCls: "bg-[#1A2E6B]/10 text-[#1A2E6B] border-[#1A2E6B]/25",
    barCls: "bg-[#1A2E6B]",
    subjects: [
      "Bangla (1st & 2nd Paper)",
      "English (1st & 2nd Paper)",
      "Mathematics",
      "General Science",
      "Bangladesh & World Civilization",
      "Religion",
      "ICT",
    ],
    batches: [
      { label: "Morning", time: "7:00 – 9:00 AM", days: "Sat – Thu" },
      { label: "Evening", time: "4:30 – 6:30 PM", days: "Sat – Thu" },
    ],
    fee: "৳1,500 / month",
    desc: "Comprehensive coaching for Bangla Medium junior secondary students — full syllabus coverage with weekly tests, mock exams, and focused subject-by-subject feedback.",
  },
  {
    id: "en-primary",
    level: "English Medium",
    grades: "Class 3 – 5",
    badge: "Primary",
    accent: "#C8922A",
    tagCls: "bg-[#C8922A]/10 text-[#C8922A] border-[#C8922A]/25",
    barCls: "bg-[#C8922A]",
    subjects: [
      "English (Language Arts)",
      "Mathematics",
      "Science",
      "Social Studies",
      "Bengali (2nd Language)",
      "ICT Basics",
    ],
    batches: [
      { label: "Morning", time: "8:00 – 9:30 AM", days: "Sat – Thu" },
      { label: "Evening", time: "4:00 – 5:30 PM", days: "Sat – Thu" },
    ],
    fee: "৳1,800 / month",
    desc: "Tailored coaching for English Medium primary students — curriculum-aligned support that strengthens core academic skills in a focused, small-group setting.",
  },
  {
    id: "en-junior",
    level: "English Medium",
    grades: "Class 6 – 8",
    badge: "Junior",
    accent: "#C8922A",
    tagCls: "bg-[#C8922A]/10 text-[#C8922A] border-[#C8922A]/25",
    barCls: "bg-[#C8922A]",
    subjects: [
      "English (Literature & Language)",
      "Mathematics / Additional Math",
      "Science (Physics, Chemistry, Biology)",
      "Social Studies & Geography",
      "Bengali",
      "ICT",
    ],
    batches: [
      { label: "Morning", time: "7:30 – 9:30 AM", days: "Sat – Thu" },
      { label: "Evening", time: "5:00 – 7:00 PM", days: "Sat – Thu" },
    ],
    fee: "৳2,000 / month",
    desc: "In-depth coaching for English Medium junior students — structured mock tests, detailed feedback, and exam technique training aligned with the school curriculum.",
  },
]

const TOPPERS = [
  { name: "Sazzad Hossain",  result: "A+", exam: "Annual 2025", subject: "Class VIII · BM" },
  { name: "Nasrin Akter",    result: "A+", exam: "Annual 2025", subject: "Class VIII · EM" },
  { name: "Farhan Mahmud",   result: "A+", exam: "Annual 2024", subject: "Class VII · BM" },
  { name: "Tasnim Ara",      result: "A+", exam: "Annual 2025", subject: "Class VI · EM" },
  { name: "Imran Hossain",   result: "A+", exam: "Annual 2024", subject: "Class V · BM" },
  { name: "Marufa Begum",    result: "A",  exam: "Annual 2025", subject: "Class VII · EM" },
]

const STEPS = [
  { step: "01", title: "Call or Visit",        desc: "Reach out by phone or visit our centre to learn about current batches, fees, and availability.", icon: Phone },
  { step: "02", title: "Academic Counseling",  desc: "Our advisors assess the student's current level and recommend the most suitable programme and medium track.", icon: BookOpen },
  { step: "03", title: "Enrollment",           desc: "Complete the form, submit your documents, confirm your batch, and make your first payment.", icon: ClipboardList },
  { step: "04", title: "Begin Your Journey",   desc: "Receive your timetable and study materials. Learning starts on day one.", icon: Zap },
]

const TESTIMONIALS = [
  { name: "Sazzad Hossain",   batch: "Class VIII · Bangla Medium",  result: "A+",     quote: "St. Philipe Academic completely transformed my preparation. The teachers are exceptional and the weekly tests kept me on track. I couldn't have done so well in my annual exams without their guidance." },
  { name: "Nasrin Akter",     batch: "Class VIII · English Medium",  result: "A+",     quote: "The best coaching centre I have attended. Small batches meant I could freely ask questions. My Maths score jumped from 60 to 92 within three months of joining." },
  { name: "Mrs. Razia Begum", batch: "Parent · Class VI",            result: "Trusted", quote: "The SMS notification system keeps me informed about my daughter's results and fees instantly. A very professional and transparent institution — I trust them fully." },
  { name: "Farhan Mahmud",    batch: "Class VII · Bangla Medium",    result: "A+",     quote: "Joining St. Philipe was the best decision of my academic career. The structured mock exams and detailed feedback made the actual school exams feel straightforward." },
]

const FAQS = [
  { q: "What levels and programmes do you offer?",                     a: "We offer coaching for Class III to Class VIII, covering both Bangla Medium and English Medium curricula. Each programme is tailored to the specific syllabus and class level." },
  { q: "How many students are in each batch?",                         a: "We maintain a strict maximum of 25 students per batch to ensure personal attention from teachers and a productive, focused learning environment for every student." },
  { q: "What are the monthly tuition fees?",                           a: "Fees range from ৳1,200/month for Bangla Medium Primary to ৳2,000/month for English Medium Junior. Please contact us for a detailed breakdown and available concessions." },
  { q: "Do you teach both Bangla Medium and English Medium students?", a: "Yes. We have dedicated sections for both Bangla Medium and English Medium students from Class III to Class VIII, with subject content fully aligned to each curriculum." },
  { q: "How are students and parents kept informed?",                  a: "We use a dedicated SMS notification system to instantly update guardians with exam results, attendance alerts, fee reminders, and important centre announcements." },
  { q: "What documents are required for enrollment?",                  a: "Students should bring their most recent report card or mark sheet, one passport-size photograph, and a parent or guardian's contact number." },
]

// ─── Grade grading helper (Bangladesh Board system) ──────
function getGrade(pct: number): { letter: string; point: string; color: string; track: string } {
  if (pct >= 80) return { letter: "A+", point: "5.00", color: "text-emerald-500", track: "bg-emerald-500" }
  if (pct >= 70) return { letter: "A",  point: "4.00", color: "text-teal-500",    track: "bg-teal-500" }
  if (pct >= 60) return { letter: "A-", point: "3.50", color: "text-[#3DB8E8]",   track: "bg-[#3DB8E8]" }
  if (pct >= 50) return { letter: "B",  point: "3.00", color: "text-indigo-500",  track: "bg-indigo-500" }
  if (pct >= 40) return { letter: "C",  point: "2.00", color: "text-amber-500",   track: "bg-amber-500" }
  if (pct >= 33) return { letter: "D",  point: "1.00", color: "text-orange-500",  track: "bg-orange-500" }
  return { letter: "F", point: "0.00", color: "text-red-500", track: "bg-red-500" }
}

// ─── Component ────────────────────────────────────────────
export function LandingClient() {
  const [scrolled,     setScrolled]     = useState(false)
  const [mobileOpen,   setMobileOpen]   = useState(false)
  const [activeCourse, setActiveCourse] = useState("bn-junior")
  const [openFaq,      setOpenFaq]      = useState<number | null>(null)
  const [marks,        setMarks]        = useState(82)
  const [contactSent,  setContactSent]  = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", fn, { passive: true })
    return () => window.removeEventListener("scroll", fn)
  }, [])

  const course  = COURSES.find(c => c.id === activeCourse) ?? COURSES[1]
  const pct     = marks
  const grade   = getGrade(pct)

  function handleContact(e: React.FormEvent) {
    e.preventDefault()
    setContactSent(true)
  }

  return (
    <div className="min-h-screen bg-[#EEF2FA] text-slate-800 flex flex-col font-sans selection:bg-[#C8922A]/20 selection:text-[#1A2E6B]">

      {/* ══ ANNOUNCEMENT BAR ════════════════════════════════ */}
      <div className="bg-[#1A2E6B] text-white py-2.5 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8922A] animate-pulse flex-shrink-0" />
          <p className="text-xs font-medium text-white/80">
            <span className="text-[#C8922A] font-bold">Enrollment Open</span>{" "}
            for 2026–2027 Academic Year —{" "}
            <a href="#contact" className="underline underline-offset-2 hover:text-[#C8922A] transition-colors font-semibold">
              Apply for a batch today
            </a>
          </p>
        </div>
      </div>

      {/* ══ NAVBAR ══════════════════════════════════════════ */}
      <header className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-[#E2EAF4] shadow-[0_1px_12px_rgba(26,46,107,0.07)]"
          : "bg-white/80 backdrop-blur-md border-b border-[#E2EAF4]"
      }`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <Image src="/St-philipes-main-logo.png" alt="St. Philipe" width={40} height={40}
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform" priority />
            <div>
              <p className="text-sm font-bold text-[#1A2E6B] leading-none tracking-tight">St. Philipe Academic</p>
              <p className="text-[10px] text-[#3DB8E8] font-semibold tracking-wider uppercase mt-0.5">Coaching Centre</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <a key={link.label} href={link.href}
                className="relative px-4 py-2 text-sm font-medium text-gray-500 hover:text-[#1A2E6B] rounded-lg hover:bg-[#1A2E6B]/5 transition-all group">
                {link.label}
                <span className="absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#C8922A] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
              </a>
            ))}
            <div className="w-px h-5 bg-[#E2EAF4] mx-2" />
            <a href="#contact"
              className="group flex items-center gap-1.5 bg-[#C8922A] hover:bg-[#b07e24] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm shadow-[#C8922A]/20 hover:shadow-[#C8922A]/30 transition-all">
              Enroll Now <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
            <Link href="/login"
              className="text-xs text-gray-400 hover:text-[#1A2E6B] font-medium ml-2 transition-colors">
              Staff Portal →
            </Link>
          </nav>

          <button onClick={() => setMobileOpen(o => !o)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-[#1A2E6B] hover:bg-[#1A2E6B]/5 transition-colors"
            aria-label="Toggle menu">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t border-[#E2EAF4] bg-white/95 backdrop-blur-md">
              <div className="max-w-6xl mx-auto px-6 py-4 space-y-1">
                {NAV_LINKS.map(link => (
                  <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-[#1A2E6B] hover:bg-[#EEF2FA] transition-colors">
                    {link.label} <ChevronRight className="w-4 h-4 text-gray-400" />
                  </a>
                ))}
                <a href="#contact" onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full mt-3 bg-[#C8922A] hover:bg-[#b07e24] text-white text-sm font-semibold px-4 py-3 rounded-xl transition-all">
                  Enroll Now <ArrowRight className="w-4 h-4" />
                </a>
                <Link href="/login" onClick={() => setMobileOpen(false)}
                  className="block text-center text-xs text-gray-400 py-2">Staff Portal →</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ══ HERO ════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-28">
        {/* Ambient decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[#1A2E6B]/6 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-[#3DB8E8]/5 blur-[120px]" />
          <div className="absolute top-[30%] left-[40%] w-[400px] h-[400px] rounded-full bg-[#C8922A]/4 blur-[100px]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <motion.div initial="hidden" animate="show"
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.12 } } }}
            className="lg:col-span-6 space-y-7 text-center lg:text-left">

            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 bg-[#C8922A]/10 border border-[#C8922A]/25 text-[#9A6B18] text-xs font-bold px-3 py-1.5 rounded-full">
                <Star className="w-3.5 h-3.5 text-[#C8922A] fill-[#C8922A]" />
                12 Years of Academic Excellence
              </span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-[#1A2E6B] tracking-tight leading-[1.1]">
              Your Path to Academic{" "}
              <span className="relative inline-block">
                <span className="text-[#C8922A]">Excellence</span>
                <span className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-[#C8922A]/30" />
              </span>{" "}
              Starts Here
            </motion.h1>

            <motion.p variants={fadeUp} className="text-gray-500 text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
              St. Philipe Academic coaches students from Class 3 to Class 8 — both English and Bangla Medium — with expert teachers, disciplined small batches, and a proven track record of excellent results.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <a href="#contact"
                className="group flex items-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-semibold px-7 py-3.5 rounded-xl shadow-md shadow-[#C8922A]/25 hover:shadow-[#C8922A]/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200">
                Enroll Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <a href="#courses"
                className="flex items-center gap-2 bg-white text-[#1A2E6B] font-semibold px-6 py-3.5 rounded-xl border border-[#E2EAF4] shadow-sm hover:border-[#1A2E6B]/20 hover:shadow-md transition-all duration-200">
                View Courses <ChevronRight className="w-4 h-4 text-[#3DB8E8]" />
              </a>
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center lg:justify-start gap-5 pt-2">
              {[
                { icon: CheckCircle2, text: "Expert subject teachers" },
                { icon: CheckCircle2, text: "Max 25 students/batch" },
                { icon: CheckCircle2, text: "Real-time guardian SMS" },
              ].map(b => (
                <span key={b.text} className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                  <b.icon className="w-4 h-4 text-emerald-500" /> {b.text}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* Hero visual — achievement card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-6 relative">

            <motion.div animate={{ opacity: [0.5, 0.8, 0.5] }} transition={{ repeat: Infinity, duration: 5 }}
              className="absolute -inset-6 bg-gradient-to-br from-[#1A2E6B]/12 via-[#3DB8E8]/8 to-[#C8922A]/8 rounded-3xl blur-2xl" />

            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative bg-white rounded-2xl border border-[#E2EAF4] shadow-[0_20px_60px_rgba(26,46,107,0.12)] overflow-hidden">

              {/* Card top bar */}
              <div className="bg-[#1A2E6B] px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image src="/St-philipes-main-logo.png" alt="St. Philipe" width={32} height={32} className="w-8 h-8 object-contain" />
                  <div>
                    <p className="text-white font-bold text-sm leading-none">St. Philipe Academic</p>
                    <p className="text-[#3DB8E8]/70 text-[10px] font-semibold tracking-wider mt-0.5">ANNUAL RESULTS 2025</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Big stats row */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { val: "98%+",    sub: "Pass Rate",   color: "text-emerald-600" },
                    { val: "Cl. 3–8", sub: "All Levels",  color: "text-[#C8922A]" },
                    { val: "12 yrs",  sub: "Excellence",  color: "text-[#1A2E6B]" },
                  ].map(s => (
                    <div key={s.sub} className="bg-[#EEF2FA] border border-[#E2EAF4] rounded-xl p-2.5 text-center">
                      <p className={`text-lg font-black font-mono ${s.color}`}>{s.val}</p>
                      <p className="text-[9px] text-gray-400 font-semibold uppercase tracking-wide mt-0.5">{s.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Top achievers list */}
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Top Achievers 2025</p>
                  {TOPPERS.slice(0, 4).map((t, i) => (
                    <div key={t.name} className="flex items-center justify-between py-1.5 border-b border-[#E2EAF4] last:border-0">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#1A2E6B] text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#1A2E6B] leading-none">{t.name}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{t.exam} · {t.subject}</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-[#C8922A]">{t.result}</span>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="bg-[#EEF2FA] rounded-xl p-3 border border-[#E2EAF4]">
                  <div className="flex justify-between text-[10px] font-semibold text-gray-500 mb-2">
                    <span>A+ Achievers — 2025</span>
                    <span className="text-[#C8922A] font-bold">480+ students</span>
                  </div>
                  <div className="h-1.5 bg-white rounded-full border border-[#E2EAF4] overflow-hidden">
                    <motion.div className="h-full bg-[#C8922A] rounded-full"
                      initial={{ width: 0 }} animate={{ width: "94%" }} transition={{ duration: 1.5, delay: 0.8 }} />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating badge */}
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4, delay: 1 }}
              className="absolute -top-4 -right-4 bg-white border border-[#E2EAF4] rounded-xl shadow-lg px-4 py-2.5 hidden sm:block">
              <p className="text-[10px] text-gray-400 font-semibold">Class Size</p>
              <p className="text-base font-extrabold text-[#1A2E6B] leading-tight">Max 25 <span className="text-[#C8922A]">students</span></p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══ STATS BAR ═══════════════════════════════════════ */}
      <section className="bg-white border-y border-[#E2EAF4] py-12">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map(s => (
              <motion.div key={s.label} variants={fadeUp}
                className="flex items-center gap-4 bg-[#F7F9FD] border border-[#E2EAF4] rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
                <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div>
                  <p className={`text-2xl font-black font-mono ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-500 font-semibold mt-0.5">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ WHY CHOOSE US ══════════════════════════════════ */}
      <section id="about" className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6 space-y-16">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-4 max-w-2xl mx-auto">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-white border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
              Why Students Choose Us
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight">
              Everything You Need to{" "}
              <span className="text-[#C8922A]">Excel</span>{" "}
              at Board Exams
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 text-base leading-relaxed">
              We combine experienced faculty, curriculum-aligned teaching for both Bangla and English Medium, and continuous parent communication to deliver results year after year.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.08 } } }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_US.map(f => (
              <motion.div key={f.title} variants={fadeUp} whileHover={{ y: -6 }}
                className="bg-white rounded-2xl border border-[#E2EAF4] p-6 shadow-sm hover:shadow-[0_8px_32px_rgba(26,46,107,0.10)] hover:border-[#1A2E6B]/15 transition-all duration-300 group cursor-default">
                <div className="w-11 h-11 rounded-xl bg-[#EEF2FA] border border-[#E2EAF4] flex items-center justify-center mb-5 group-hover:bg-[#1A2E6B] group-hover:border-[#1A2E6B] transition-all duration-300">
                  <f.icon className="w-5 h-5 text-[#1A2E6B] group-hover:text-white transition-colors duration-300" />
                </div>
                <div className="w-8 h-[3px] rounded-full bg-[#C8922A] mb-3 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                <h3 className="text-base font-bold text-[#1A2E6B] mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ COURSES ═════════════════════════════════════════ */}
      <section id="courses" className="py-24 lg:py-32 bg-white border-t border-[#E2EAF4]">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-4 max-w-xl mx-auto">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-[#EEF2FA] border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              Programmes Offered
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight">
              Courses Tailored to Every Level
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 text-sm sm:text-base leading-relaxed">
              From junior secondary to higher secondary — we've got the right programme for your academic stage.
            </motion.p>
          </motion.div>

          {/* Course tabs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {COURSES.map(c => (
              <button key={c.id} onClick={() => setActiveCourse(c.id)}
                className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border cursor-pointer ${
                  activeCourse === c.id
                    ? "bg-[#1A2E6B] text-white border-[#1A2E6B] shadow-md shadow-[#1A2E6B]/20"
                    : "bg-[#F7F9FD] text-gray-500 border-[#E2EAF4] hover:text-[#1A2E6B] hover:border-[#1A2E6B]/25"
                }`}>
                <GraduationCap className="w-4 h-4" />
                {c.level}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  activeCourse === c.id ? "bg-white/15 text-white/80 border-white/20" : c.tagCls
                }`}>{c.badge}</span>
              </button>
            ))}
          </div>

          {/* Active course detail */}
          <AnimatePresence mode="wait">
            <motion.div key={activeCourse} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* Info */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-[3px] h-6 rounded-full flex-shrink-0" style={{ background: course.accent }} />
                    <div>
                      <h3 className="text-xl font-extrabold text-[#1A2E6B]">{course.level}</h3>
                      <p className="text-sm text-gray-400 font-medium">{course.grades}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed">{course.desc}</p>
                </div>

                {/* Batches */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Available Batches</p>
                  <div className="grid grid-cols-1 gap-2">
                    {course.batches.map(b => (
                      <div key={b.label} className="flex items-center gap-3 bg-[#EEF2FA] border border-[#E2EAF4] rounded-xl px-4 py-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${course.accent}15` }}>
                          <Clock className="w-4 h-4" style={{ color: course.accent }} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#1A2E6B]">{b.label} Batch</p>
                          <p className="text-[11px] text-gray-400">{b.time} · {b.days}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fee */}
                <div className="flex items-center justify-between bg-[#F7F9FD] border border-[#E2EAF4] rounded-xl px-5 py-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Monthly Tuition Fee</p>
                    <p className="text-2xl font-black text-[#1A2E6B] font-mono mt-0.5">{course.fee}</p>
                  </div>
                  <a href="#contact"
                    className="flex items-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm">
                    Apply <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Subjects */}
              <div className="lg:col-span-7">
                <div className="bg-[#F7F9FD] rounded-2xl border border-[#E2EAF4] p-6 h-full">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Subjects Covered</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {course.subjects.map((sub, i) => (
                      <motion.div key={sub} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="flex items-center gap-3 bg-white border border-[#E2EAF4] rounded-xl px-4 py-3 hover:border-[#1A2E6B]/20 hover:shadow-sm transition-all group">
                        <div className="w-2 h-2 rounded-full flex-shrink-0 transition-transform group-hover:scale-125" style={{ background: course.accent }} />
                        <span className="text-sm text-gray-700 font-medium">{sub}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══ RESULTS & ACHIEVEMENTS ══════════════════════════ */}
      <section id="results" className="py-24 lg:py-32 bg-[#1A2E6B] text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-15%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#3DB8E8]/8 blur-[120px]" />
          <div className="absolute bottom-[-15%] left-[-5%] w-[500px] h-[500px] rounded-full bg-[#C8922A]/8 blur-[120px]" />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 space-y-16">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-4 max-w-xl mx-auto">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              Our Record
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Results That <span className="text-[#C8922A]">Speak</span> for Themselves
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/60 text-base leading-relaxed">
              Twelve consecutive years of outstanding annual exam results across Class III to Class VIII in both medium tracks.
            </motion.p>
          </motion.div>

          {/* Pass rates */}
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.12 } } }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: "Bangla Medium Annual Pass Rate",  pct: 98, color: "#C8922A", count: "350+ students" },
              { label: "English Medium Annual Pass Rate", pct: 97, color: "#3DB8E8", count: "200+ students" },
              { label: "A+ Achievers Rate",               pct: 85, color: "#C8922A", count: "480+ of 560 total" },
            ].map(r => (
              <motion.div key={r.label} variants={fadeUp}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 hover:bg-white/8 transition-colors">
                <p className="text-sm font-semibold text-white/70">{r.label}</p>
                <p className="text-4xl font-black font-mono" style={{ color: r.color }}>{r.pct}%</p>
                <div className="space-y-1.5">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full"
                      style={{ background: r.color }}
                      initial={{ width: 0 }} whileInView={{ width: `${r.pct}%` }}
                      viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.3 }} />
                  </div>
                  <p className="text-[11px] text-white/40 font-mono">{r.count}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Top achievers grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-3">
              <div className="h-px flex-1 bg-white/10 max-w-xs" />
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Top Achievers 2024 – 2025</span>
              <div className="h-px flex-1 bg-white/10 max-w-xs" />
            </div>
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
              variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.07 } } }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {TOPPERS.map((t, i) => (
                <motion.div key={t.name} variants={fadeUp}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 text-center transition-colors group cursor-default">
                  <div className="w-8 h-8 rounded-full bg-[#C8922A]/15 border border-[#C8922A]/30 flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
                    <span className="text-[#C8922A] text-xs font-black">#{i + 1}</span>
                  </div>
                  <p className="text-xs font-bold text-white leading-tight">{t.name}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">{t.exam}</p>
                  <p className="text-sm font-black text-[#C8922A] mt-1.5">{t.result}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ HOW TO ENROLL ═══════════════════════════════════ */}
      <section id="enroll" className="py-24 lg:py-32 bg-[#EEF2FA]">
        <div className="max-w-6xl mx-auto px-6 space-y-16">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-4 max-w-xl mx-auto">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-white border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
              Simple Process
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight">
              How to <span className="text-[#C8922A]">Enroll</span> Your Child
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 text-base leading-relaxed">
              Getting started is straightforward. Our team guides you through every step.
            </motion.p>
          </motion.div>

          <div className="relative">
            {/* Connector line (desktop) */}
            <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-[#E2EAF4] via-[#C8922A]/30 to-[#E2EAF4]" />

            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
              variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.15 } } }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STEPS.map((s, idx) => (
                <motion.div key={s.step} variants={fadeUp}
                  className="bg-white rounded-2xl border border-[#E2EAF4] p-6 shadow-sm text-center hover:shadow-[0_6px_24px_rgba(26,46,107,0.09)] hover:-translate-y-1 transition-all duration-300 group relative">
                  {/* Step number badge */}
                  <div className="w-10 h-10 rounded-full bg-[#1A2E6B] text-white text-xs font-black flex items-center justify-center mx-auto mb-5 shadow-md shadow-[#1A2E6B]/25 group-hover:bg-[#C8922A] group-hover:shadow-[#C8922A]/25 transition-all duration-300">
                    {s.step}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#EEF2FA] border border-[#E2EAF4] flex items-center justify-center mx-auto mb-4 group-hover:bg-[#1A2E6B] group-hover:border-[#1A2E6B] transition-all duration-300">
                    <s.icon className="w-5 h-5 text-[#1A2E6B] group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-sm font-bold text-[#1A2E6B] mb-2">{s.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ════════════════════════════════════ */}
      <section className="py-24 lg:py-32 bg-white border-t border-[#E2EAF4]">
        <div className="max-w-6xl mx-auto px-6 space-y-14">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-4 max-w-xl mx-auto">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-[#EEF2FA] border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              Student Stories
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight">
              What Our <span className="text-[#C8922A]">Students</span> Say
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} variants={fadeUp}
                className={`bg-[#F7F9FD] rounded-2xl border border-[#E2EAF4] p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${i === 0 ? "md:row-span-1 border-l-4 border-l-[#C8922A]" : ""}`}>
                {/* Quote mark */}
                <div className="text-5xl font-serif text-[#C8922A]/20 leading-none mb-3 select-none">"</div>
                <p className="text-sm text-gray-600 leading-relaxed mb-5 -mt-3">{t.quote}</p>
                <div className="flex items-center justify-between border-t border-[#E2EAF4] pt-4">
                  <div>
                    <p className="text-sm font-bold text-[#1A2E6B]">{t.name}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{t.batch}</p>
                  </div>
                  <span className="text-sm font-black text-[#C8922A] bg-[#C8922A]/10 border border-[#C8922A]/20 px-3 py-1 rounded-full">{t.result}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ GRADE CALCULATOR (interactive, student-facing) ══ */}
      <section className="py-24 lg:py-32 bg-[#EEF2FA] border-t border-[#E2EAF4]">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="space-y-8">
            <div className="text-center space-y-3">
              <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-white border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
                Student Tool
              </motion.span>
              <motion.h2 variants={fadeUp} className="text-3xl font-extrabold text-[#1A2E6B] tracking-tight">
                Bangladesh Board <span className="text-[#C8922A]">Grade Calculator</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-500 text-sm">
                Enter your marks to instantly calculate your grade letter and GPA point based on the official board grading system.
              </motion.p>
            </div>

            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-[#E2EAF4] shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-[#E2EAF4] bg-[#F7F9FD]">
                <div className="w-[3px] h-5 rounded-full bg-[#C8922A]" />
                <p className="text-sm font-bold text-[#1A2E6B]">Grade Calculator</p>
                <span className="ml-auto text-[10px] bg-[#1A2E6B]/10 text-[#1A2E6B] border border-[#1A2E6B]/15 px-2 py-0.5 rounded-full font-bold">SSC / HSC / Junior</span>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Marks Obtained (out of 100)</label>
                      <span className="text-lg font-black text-[#1A2E6B] font-mono">{marks}</span>
                    </div>
                    <input type="range" min="0" max="100" value={marks} onChange={e => setMarks(Number(e.target.value))}
                      className="w-full h-2 bg-[#EEF2FA] rounded-lg appearance-none cursor-pointer accent-[#C8922A] border border-[#E2EAF4]" />
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                      <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
                    </div>
                  </div>

                  {/* Grade scale reference */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Grade Scale</p>
                    {[
                      { range: "80–100", letter: "A+", point: "5.00", color: "bg-emerald-500" },
                      { range: "70–79",  letter: "A",  point: "4.00", color: "bg-teal-500" },
                      { range: "60–69",  letter: "A-", point: "3.50", color: "bg-[#3DB8E8]" },
                      { range: "50–59",  letter: "B",  point: "3.00", color: "bg-indigo-500" },
                      { range: "33–49",  letter: "C/D", point: "1–2",  color: "bg-amber-500" },
                    ].map(g => (
                      <div key={g.letter} className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg ${marks >= parseInt(g.range) ? "bg-[#EEF2FA] border border-[#E2EAF4]" : "opacity-40"} transition-opacity`}>
                        <div className={`w-2 h-2 rounded-full ${g.color} flex-shrink-0`} />
                        <span className="text-[10px] font-mono text-gray-500 w-12">{g.range}%</span>
                        <span className="text-[10px] font-black text-[#1A2E6B]">{g.letter}</span>
                        <span className="text-[10px] text-gray-400 ml-auto">GPA {g.point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Result display */}
                <div className="flex flex-col items-center justify-center gap-5 py-4">
                  <div className="relative">
                    <svg className="w-36 h-36" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#E2EAF4" strokeWidth="8" />
                      <motion.circle cx="50" cy="50" r="42" fill="none" strokeWidth="8"
                        strokeLinecap="round" stroke={grade.track.replace("bg-", "#").length > 3 ? "#C8922A" : "#C8922A"}
                        style={{ stroke: pct >= 80 ? "#22c55e" : pct >= 70 ? "#14b8a6" : pct >= 60 ? "#3DB8E8" : pct >= 50 ? "#6366f1" : pct >= 40 ? "#f59e0b" : pct >= 33 ? "#f97316" : "#ef4444" }}
                        strokeDasharray={`${(pct / 100) * 264} 264`}
                        transform="rotate(-90 50 50)"
                        initial={{ strokeDasharray: "0 264" }}
                        animate={{ strokeDasharray: `${(pct / 100) * 264} 264` }}
                        transition={{ duration: 0.6 }} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-[#1A2E6B] font-mono">{pct}%</span>
                      <span className="text-[10px] text-gray-400 font-semibold">percentage</span>
                    </div>
                  </div>

                  <div className="text-center space-y-2">
                    <div className={`text-5xl font-black ${grade.color} transition-colors duration-300`}>{grade.letter}</div>
                    <p className="text-sm font-semibold text-gray-500">Grade Point: <span className="text-[#1A2E6B] font-black">{grade.point}</span></p>
                    <p className={`text-xs font-bold px-3 py-1 rounded-full ${pct >= 33 ? "text-emerald-600 bg-emerald-50 border border-emerald-100" : "text-red-600 bg-red-50 border border-red-100"}`}>
                      {pct >= 33 ? "✓ Passed" : "✗ Failed"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══ FAQ ══════════════════════════════════════════════ */}
      <section className="py-24 lg:py-32 bg-white border-t border-[#E2EAF4]">
        <div className="max-w-3xl mx-auto px-6 space-y-10">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.1 } } }}
            className="text-center space-y-3">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 bg-[#EEF2FA] border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              FAQ
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl font-extrabold text-[#1A2E6B] tracking-tight">
              Frequently Asked <span className="text-[#C8922A]">Questions</span>
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }}
            variants={{ ...stagger, show: { ...stagger.show, transition: { staggerChildren: 0.07 } } }}
            className="space-y-3">
            {FAQS.map((f, idx) => (
              <motion.div key={idx} variants={fadeUp}
                className={`bg-[#F7F9FD] border rounded-2xl overflow-hidden transition-all duration-200 ${openFaq === idx ? "border-[#C8922A]/40 shadow-sm" : "border-[#E2EAF4] hover:border-[#1A2E6B]/20"}`}>
                <button onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer">
                  <span className="text-sm font-semibold text-[#1A2E6B] pr-4">{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#C8922A] flex-shrink-0 transition-transform duration-200 ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                      className="overflow-hidden">
                      <div className="px-6 pb-5 border-t border-[#E2EAF4] pt-3">
                        <p className="text-sm text-gray-500 leading-relaxed">{f.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ CONTACT & ENROLLMENT CTA ═══════════════════════ */}
      <section id="contact" className="py-24 lg:py-32 bg-[#EEF2FA] border-t border-[#E2EAF4]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

            {/* Info */}
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.7 }}
              className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 bg-white border border-[#E2EAF4] text-[#1A2E6B] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
                  Enrollment Open
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A2E6B] tracking-tight leading-tight">
                  Ready to Begin?<br />
                  <span className="text-[#C8922A]">Get in Touch Today</span>
                </h2>
                <p className="text-gray-500 text-base leading-relaxed">
                  Send us a message or call directly. Our team will respond within the same day and guide you through the enrollment process.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { icon: Phone,   label: "Phone / WhatsApp", value: "+880 1XXX-XXXXXX" },
                  { icon: Mail,    label: "Email",            value: "info@stphilipe.com" },
                  { icon: MapPin,  label: "Address",          value: "Dhaka, Bangladesh" },
                  { icon: Clock,   label: "Office Hours",     value: "Sat – Thu: 7:00 AM – 8:00 PM" },
                ].map(c => (
                  <div key={c.label} className="flex items-center gap-4 bg-white border border-[#E2EAF4] rounded-xl px-5 py-3.5 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF2FA] border border-[#E2EAF4] flex items-center justify-center flex-shrink-0 group-hover:bg-[#1A2E6B] group-hover:border-[#1A2E6B] transition-all duration-300">
                      <c.icon className="w-4 h-4 text-[#1A2E6B] group-hover:text-white transition-colors duration-300" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{c.label}</p>
                      <p className="text-sm font-semibold text-[#1A2E6B]">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Contact form */}
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.7 }}
              className="lg:col-span-7">
              <div className="bg-white rounded-2xl border border-[#E2EAF4] shadow-[0_4px_24px_rgba(26,46,107,0.07)] overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 bg-[#F7F9FD] border-b border-[#E2EAF4]">
                  <div className="w-[3px] h-5 rounded-full bg-[#C8922A]" />
                  <p className="text-sm font-bold text-[#1A2E6B]">Enrollment Inquiry Form</p>
                </div>

                {contactSent ? (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="p-10 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1A2E6B]">Message Received!</h3>
                    <p className="text-sm text-gray-500 max-w-xs mx-auto leading-relaxed">We'll contact you within the same day to discuss batch availability and enrollment details.</p>
                    <button onClick={() => setContactSent(false)}
                      className="text-xs text-[#C8922A] font-semibold hover:underline">Send another message</button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContact} className="p-6 sm:p-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { label: "Student Name",   name: "name",  type: "text",  placeholder: "Full name" },
                        { label: "Guardian Phone", name: "phone", type: "tel",   placeholder: "+880 1XXX-XXXXXX" },
                      ].map(f => (
                        <div key={f.name} className="space-y-1.5">
                          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">{f.label}</label>
                          <input type={f.type} name={f.name} required placeholder={f.placeholder}
                            className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-[#D1D9E6] rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A] hover:border-[#B8C4D8] placeholder:text-gray-300" />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Programme</label>
                        <select required
                          className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-[#D1D9E6] rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A] hover:border-[#B8C4D8]">
                          <option value="">Select programme…</option>
                          <option value="bn-primary">Bangla Medium – Primary (Class III–V)</option>
                          <option value="bn-junior">Bangla Medium – Junior (Class VI–VIII)</option>
                          <option value="en-primary">English Medium – Primary (Class 3–5)</option>
                          <option value="en-junior">English Medium – Junior (Class 6–8)</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Preferred Batch</label>
                        <select className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-[#D1D9E6] rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A] hover:border-[#B8C4D8]">
                          <option value="">Any available</option>
                          <option value="morning">Morning Batch</option>
                          <option value="evening">Evening Batch</option>
                          <option value="friday">Friday Batch</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Message (optional)</label>
                      <textarea rows={3} placeholder="Any additional questions or details…"
                        className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-[#D1D9E6] rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A] hover:border-[#B8C4D8] placeholder:text-gray-300 resize-none" />
                    </div>

                    <button type="submit"
                      className="w-full flex items-center justify-center gap-2 bg-[#C8922A] hover:bg-[#b07e24] text-white font-semibold py-3 px-4 rounded-xl shadow-sm shadow-[#C8922A]/20 hover:shadow-[#C8922A]/30 transition-all duration-200 active:scale-[0.98]">
                      Submit Enrollment Inquiry <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══════════════════════════════════════════ */}
      <footer className="bg-[#0B1629] text-slate-400">
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#C8922A] to-transparent opacity-60" />
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <Image src="/St-philipes-main-logo.png" alt="St. Philipe" width={36} height={36} className="w-9 h-9 object-contain opacity-90" />
              <div>
                <p className="text-white text-sm font-bold tracking-tight">St. Philipe Academic</p>
                <p className="text-[10px] text-[#3DB8E8]/60 font-semibold tracking-widest uppercase mt-0.5">Coaching Centre</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">Your Path to Academic Excellence Starts Here. Expert coaching for Class III–VIII, Bangla Medium and English Medium.</p>
            <p className="text-xs text-slate-500">Developed by{" "}
              <a href="https://hasan0481.netlify.app/" target="_blank" rel="noopener noreferrer" className="text-[#3DB8E8] hover:text-[#3DB8E8]/80 font-semibold transition-colors">Mahamudul Hasan</a>
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Navigate</p>
            <ul className="space-y-2.5">
              {[
                { label: "Courses",        href: "#courses" },
                { label: "Results",        href: "#results" },
                { label: "How to Enroll",  href: "#enroll" },
                { label: "Contact",        href: "#contact" },
              ].map(link => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group">
                    <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-[#C8922A] transition-colors" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Contact</p>
            <ul className="space-y-3 text-xs text-slate-500">
              <li className="flex items-start gap-2"><Phone className="w-3.5 h-3.5 mt-0.5 text-[#C8922A] flex-shrink-0" /> +880 1XXX-XXXXXX</li>
              <li className="flex items-start gap-2"><Mail className="w-3.5 h-3.5 mt-0.5 text-[#C8922A] flex-shrink-0" /> info@stphilipe.com</li>
              <li className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 mt-0.5 text-[#C8922A] flex-shrink-0" /> Dhaka, Bangladesh</li>
              <li className="flex items-start gap-2"><Clock className="w-3.5 h-3.5 mt-0.5 text-[#C8922A] flex-shrink-0" /> Sat–Thu: 7 AM – 8 PM</li>
            </ul>
            <Link href="/login" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#3DB8E8] transition-colors font-medium mt-2">
              Staff Portal <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
        <div className="border-t border-white/[0.05] py-4">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-600">
            <span>© 2026 St. Philipe Academic. All rights reserved.</span>
            <span>Authorized staff access via <Link href="/login" className="text-[#3DB8E8]/70 hover:text-[#3DB8E8]">Staff Portal</Link></span>
          </div>
        </div>
      </footer>

    </div>
  )
}
