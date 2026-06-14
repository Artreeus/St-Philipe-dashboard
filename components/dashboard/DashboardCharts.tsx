"use client"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts"

interface MonthlyData { month: string; count: number }
interface FeeData { name: string; value: number }

interface Props {
  monthlyAdmissions: MonthlyData[]
  studentsByClassAndBatch: Record<string, string | number>[]
  batchNames: string[]
  feeCollection: FeeData[]
}

const PIE_COLORS = ["#22c55e", "#ef4444"]
const BATCH_COLORS = ["#1A2E6B", "#3DB8E8", "#C8922A", "#22c55e", "#a855f7"]

export function DashboardCharts({ monthlyAdmissions, studentsByClassAndBatch, batchNames, feeCollection }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Monthly Admissions */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly Admissions (Last 6 Months)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyAdmissions} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
              cursor={{ fill: "#f1f5f9" }}
            />
            <Bar dataKey="count" name="Students" fill="#1A2E6B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Earning / Due donut */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Earning / Due</h3>
        {feeCollection[0]?.value === 0 && feeCollection[1]?.value === 0 ? (
          <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">No fee data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={feeCollection}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {feeCollection.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
                formatter={(v) => `৳${Number(v).toLocaleString()}`}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Students by Class & Batch — grouped bars */}
      <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-sm font-semibold text-gray-700">Students by Class &amp; Batch</h3>
          <div className="flex items-center gap-4 flex-wrap">
            {batchNames.map((b, i) => (
              <span key={b} className="flex items-center gap-1.5 text-xs text-gray-500">
                <span
                  className="w-3 h-3 rounded-sm inline-block flex-shrink-0"
                  style={{ background: BATCH_COLORS[i % BATCH_COLORS.length] }}
                />
                {b}
              </span>
            ))}
          </div>
        </div>
        {studentsByClassAndBatch.length === 0 ? (
          <div className="h-[200px] flex items-center justify-center text-sm text-gray-400">No class data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={studentsByClassAndBatch}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
              barCategoryGap="25%"
              barGap={3}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
                cursor={{ fill: "#f8fafc" }}
              />
              {batchNames.map((b, i) => (
                <Bar
                  key={b}
                  dataKey={b}
                  fill={BATCH_COLORS[i % BATCH_COLORS.length]}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={36}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  )
}
