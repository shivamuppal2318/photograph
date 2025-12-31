"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"

// Common country codes with flags using emoji
const countryCodes = [
  { code: "91", country: "IN", flag: "🇮🇳", name: "India" },
  { code: "1", country: "US", flag: "🇺🇸", name: "United States" },
  { code: "44", country: "GB", flag: "🇬🇧", name: "United Kingdom" },
  { code: "61", country: "AU", flag: "🇦🇺", name: "Australia" },
  { code: "86", country: "CN", flag: "🇨🇳", name: "China" },
  { code: "81", country: "JP", flag: "🇯🇵", name: "Japan" },
  { code: "65", country: "SG", flag: "🇸🇬", name: "Singapore" },
  { code: "971", country: "AE", flag: "🇦🇪", name: "UAE" },
  // Add more countries as needed
]

// Sort codes by length (longest first) for more accurate matching
const sortedCountryCodes = [...countryCodes].sort(
  (a, b) => b.code.length - a.code.length
)
const sortedCodes = sortedCountryCodes.map((c) => c.code)

export interface PhoneInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string
  onChange: (value: string) => void
  error?: boolean
}

export function PhoneInput({
  className,
  value,
  onChange,
  disabled,
  ...props
}: PhoneInputProps) {
  // Parse the phone number into country code and local number
  const parsePhoneNumber = (val: string) => {
    if (!val) return { countryCode: "91", localNumber: "" }

    // Remove any non-digit characters (including +)
    const digitsOnly = val.replace(/\D/g, "")

    // Find the first matching country code from our pre-sorted list
    const matchingCode =
      sortedCodes.find((code) => digitsOnly.startsWith(code)) || "91"

    // Everything after the country code is the local number
    const localNumber = digitsOnly.slice(matchingCode.length)

    return { countryCode: matchingCode, localNumber }
  }

  const { countryCode, localNumber } = parsePhoneNumber(value)

  // Handle country code change
  const handleCountryChange = (code: string) => {
    if (disabled) return
    const newValue = `+${code}${localNumber}`
    onChange(newValue)
  }

  // Handle number input change
  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return
    const newNumber = e.target.value.replace(/\D/g, "")
    const newValue = `${countryCode}${newNumber}`
    onChange(newValue)
  }

  return (
    <div className={cn("flex gap-2", className)}>
      <Select
        value={countryCode}
        onValueChange={handleCountryChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {countryCodes.map(({ code, flag }) => (
            <SelectItem key={code} value={code}>
              <span className="flex items-center gap-2">
                <span>{flag}</span>
                <span>+{code}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        type="tel"
        value={localNumber}
        onChange={handleNumberChange}
        placeholder="Phone number"
        disabled={disabled}
        {...props}
      />
    </div>
  )
}
