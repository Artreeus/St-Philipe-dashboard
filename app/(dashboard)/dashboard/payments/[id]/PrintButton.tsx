"use client"
import { Button } from "@/components/ui/Button"
import { Printer } from "lucide-react"

export function PrintButton() {
  return (
    <Button size="sm" variant="outline" onClick={() => window.print()}>
      <Printer className="w-4 h-4" /> Print Receipt
    </Button>
  )
}
