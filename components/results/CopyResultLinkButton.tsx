"use client"
import { useState } from "react"
import { Check, Link2 } from "lucide-react"
import { Button } from "@/components/ui/Button"

interface Props {
  path: string
  variant?: "button" | "icon"
  label?: string
  title?: string
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand("copy")
  document.body.removeChild(textarea)
}

export function CopyResultLinkButton({
  path,
  variant = "button",
  label = "Copy Result Link",
  title = "Copy live individual result link",
}: Props) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const url = `${window.location.origin}${path}`
    try {
      await copyText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this live result link:", url)
    }
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        title={copied ? "Link copied!" : title}
        className={`p-1.5 rounded transition ${
          copied
            ? "text-emerald-600 bg-emerald-50"
            : "text-gray-400 hover:text-[#1A2E6B] hover:bg-gray-100"
        }`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
      </button>
    )
  }

  return (
    <Button type="button" size="sm" variant="outline" onClick={handleCopy} title={title}>
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
      {copied ? "Link Copied" : label}
    </Button>
  )
}
