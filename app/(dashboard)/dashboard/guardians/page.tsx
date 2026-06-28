import { getOrgId } from "@/lib/org"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { PageHeader } from "@/components/ui/PageHeader"
import { EmptyState } from "@/components/ui/EmptyState"
import { Users, Phone, ExternalLink, Search, ArrowUpDown } from "lucide-react"

interface SearchParams { search?: string; page?: string; sort?: string }

const SORT_OPTIONS = [
  { value: "createdAt", label: "Date added" },
  { value: "name", label: "Name" },
  { value: "profession", label: "Profession" },
]

export default async function GuardiansPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const orgId = await getOrgId()
  if (!orgId) redirect("/dashboard")

  const params = await searchParams
  const search = params.search ?? ""
  const page = Math.max(1, Number(params.page ?? "1"))
  const sort = SORT_OPTIONS.some(o => o.value === params.sort) ? params.sort! : "createdAt"
  const limit = 25

  const orderBy =
    sort === "name"       ? { name: "asc" as const } :
    sort === "profession" ? { profession: "asc" as const } :
                            { createdAt: "desc" as const }

  const where = search
    ? {
        orgId,
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
          { profession: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : { orgId }

  const [guardians, total] = await Promise.all([
    prisma.guardian.findMany({
      where,
      include: {
        studentGuardians: {
          include: {
            student: { select: { id: true, name: true, studentId: true, isActive: true, class: { select: { name: true } } } },
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.guardian.count({ where }),
  ])

  return (
    <div>
      <PageHeader
        title="Guardians"
        subtitle={`${total} guardian${total !== 1 ? "s" : ""} registered`}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Guardians" }]}
      />

      {/* Search & Sort */}
      <form method="GET" className="mb-5">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Search className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search & Sort</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                name="search"
                defaultValue={search}
                placeholder="Search by name, phone or profession…"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white font-medium focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400 transition-all"
              />
            </div>
            <div className="relative">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <select
                name="sort"
                defaultValue={sort}
                className="pl-9 pr-8 py-2.5 text-sm border border-gray-300 rounded-lg bg-white font-medium focus:outline-none focus:ring-2 focus:ring-[#3DB8E8]/40 focus:border-[#3DB8E8] hover:border-gray-400 transition-all appearance-none cursor-pointer"
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="px-4 py-2.5 text-sm font-semibold bg-[#1A2E6B] text-white rounded-lg hover:bg-[#1A2E6B]/90 transition-colors">
              Search
            </button>
          </div>
        </div>
      </form>

      {guardians.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No guardians found"
          description="Guardians are created automatically when adding students."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Guardian</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Profession</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Contact</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Students</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {guardians.map(g => (
                <tr key={g.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-[#C8922A]/10 flex items-center justify-center inline-flex mr-3">
                      <span className="text-[#C8922A] text-xs font-bold">{g.name.charAt(0)}</span>
                    </div>
                    <span className="font-medium text-gray-900">{g.name}</span>
                    <span className="ml-2 text-xs text-gray-400">{g.relation}</span>
                  </td>
                  <td className="px-4 py-3">
                    {g.profession
                      ? <span className="text-gray-700">{g.profession}</span>
                      : <span className="text-gray-300 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-gray-600">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      <span>{g.phone}</span>
                    </div>
                    {g.whatsapp && <p className="text-xs text-green-600 mt-0.5 pl-5">WA: {g.whatsapp}</p>}
                    {g.altPhone && <p className="text-xs text-gray-400 mt-0.5 pl-5">{g.altPhone}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {g.studentGuardians.map(sg => (
                        <Link
                          key={sg.student.id}
                          href={`/dashboard/students/${sg.student.id}`}
                          className="inline-flex items-center gap-1 text-xs bg-[#1A2E6B]/5 text-[#1A2E6B] px-2 py-1 rounded hover:bg-[#1A2E6B]/10 transition"
                        >
                          {sg.student.name}
                          <span className="text-gray-400">· {sg.student.class.name}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      ))}
                      {g.studentGuardians.length === 0 && <span className="text-gray-300 text-xs">No students</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {Math.ceil(total / limit) > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
              <span>Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</span>
              <div className="flex gap-1">
                {page > 1 && (
                  <Link href={`?search=${search}&sort=${sort}&page=${page - 1}`} className="px-3 py-1 rounded hover:bg-gray-100">Previous</Link>
                )}
                {page < Math.ceil(total / limit) && (
                  <Link href={`?search=${search}&sort=${sort}&page=${page + 1}`} className="px-3 py-1 rounded hover:bg-gray-100">Next</Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
