import Link from "next/link"
import { ShieldX } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4 px-4">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <ShieldX className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-[#1A2E6B]">Access Denied</h1>
        <p className="text-gray-500 max-w-sm">
          You do not have permission to view this page. Contact your administrator
          if you believe this is a mistake.
        </p>
        <Link
          href="/dashboard"
          className="inline-block mt-4 bg-[#1A2E6B] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#243d8f] transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
