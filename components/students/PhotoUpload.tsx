"use client"
import { useState } from "react"
import { CldUploadWidget } from "next-cloudinary"
import Image from "next/image"
import { Camera, X } from "lucide-react"

interface Props {
  value: string | null
  onChange: (url: string | null) => void
}

export function PhotoUpload({ value, onChange }: Props) {
  const [uploading, setUploading] = useState(false)

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Photo</label>
      <div className="flex items-center gap-4">
        {/* Preview */}
        <div className="w-20 h-20 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden flex-shrink-0">
          {value ? (
            <Image src={value} alt="Student photo" width={80} height={80} className="w-full h-full object-cover rounded-full" />
          ) : (
            <Camera className="w-6 h-6 text-gray-300" />
          )}
        </div>

        <div className="space-y-2">
          <CldUploadWidget
            signatureEndpoint="/api/cloudinary/sign"
            options={{
              folder: "st-philipe/students",
              cropping: true,
              croppingAspectRatio: 1,
              maxFileSize: 2000000,
              sources: ["local", "camera"],
            }}
            onSuccess={(result: any) => {
              const url = result?.info?.secure_url
              if (url) onChange(url)
              setUploading(false)
            }}
            onError={() => setUploading(false)}
          >
            {({ open }) => (
              <button
                type="button"
                onClick={() => { setUploading(true); open() }}
                disabled={uploading}
                className="px-3 py-1.5 text-sm border border-[#1A2E6B]/30 text-[#1A2E6B] rounded-lg hover:bg-[#1A2E6B]/5 transition disabled:opacity-50"
              >
                {uploading ? "Uploading…" : value ? "Change Photo" : "Upload Photo"}
              </button>
            )}
          </CldUploadWidget>

          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
            >
              <X className="w-3 h-3" /> Remove
            </button>
          )}
          <p className="text-xs text-gray-400">JPG or PNG, max 2MB</p>
        </div>
      </div>
    </div>
  )
}
