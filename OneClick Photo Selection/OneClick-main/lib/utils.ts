import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import ExifReader from "exifreader"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats a number as Indian Rupees (₹)
 * @param amount The amount to format
 * @returns Formatted string with ₹ symbol and thousands separators
 */
export function formatMoney(amount?: number | null): string {
  if (amount === null) return "-"
  if (amount === undefined) return "₹0"
  return `₹${amount.toLocaleString("en-IN")}`
}

/**
 * Extracts initials from a display name or string
 * @param name The name to extract initials from
 * @returns Uppercase initials (1-2 characters)
 */
export function getUserInitials(name?: string | null): string {
  if (!name) return "U"

  const nameParts = name.split(/[\s._-]/)
  if (nameParts.length >= 2) {
    return (nameParts[0][0] + nameParts[1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

/**
 * Formats bytes to human-readable size with appropriate units
 * @param bytes The size in bytes to format
 * @param decimals Number of decimal places to include
 * @returns Formatted string with appropriate size unit (Bytes, KB, MB, GB, TB)
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"]

  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

export function getBaseUrl() {
  const isProduction = process.env.NODE_ENV === "production"
  const protocol = isProduction ? "https" : "http"
  const domain = process.env.NEXT_PUBLIC_URL
  const baseUrl = `${protocol}://${domain}`
  return baseUrl
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
}

export async function getExifDate(file: File) {
  const tags = await ExifReader.load(file)
  const dateTimeOriginal = tags.DateTimeOriginal?.description
  const formattedDate = dateTimeOriginal?.split(" ")[0].replace(/:/g, "/")
  const formattedTime = dateTimeOriginal?.split(" ")[1]
  const formattedDateTime = `${formattedDate} ${formattedTime}`
  return new Date(formattedDateTime)
}
