import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/ui/PageHeader"
import { TemplatesClient } from "./TemplatesClient"

export default async function SmsTemplatesPage() {
  const templates = await prisma.smsTemplate.findMany({ orderBy: { name: "asc" } })
  return (
    <div>
      <PageHeader
        title="SMS Templates"
        subtitle="Manage message templates for result notifications and reminders"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "SMS Logs", href: "/dashboard/sms" },
          { label: "Templates" },
        ]}
      />
      <TemplatesClient templates={templates} />
    </div>
  )
}
