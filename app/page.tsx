import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { LandingClient } from "@/components/landing/LandingClient"

export default async function LandingPage() {
  const session = await auth()
  if (session?.user) redirect("/dashboard")

  return <LandingClient />
}

