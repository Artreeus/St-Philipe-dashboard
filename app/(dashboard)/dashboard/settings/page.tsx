import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { SettingsClient } from "./SettingsClient"

const DEFAULT_SETTINGS: Record<string, string> = {
  institute_name: "St. Philipe Academic",
  institute_address: "",
  institute_phone: "",
  institute_email: "",
  sms_sender_name: "StPhilipe",
  receipt_footer: "Thank you for your payment.",
}

export default async function SettingsPage() {
  const rows = await prisma.systemSetting.findMany()
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS }
  for (const row of rows) settings[row.key] = row.value

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Configure institute information and system preferences"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]}
      />
      <SettingsClient settings={settings} />
    </div>
  )
}
