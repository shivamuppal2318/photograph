import Image from "next/image"

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="OneClick"
      width={713}
      height={250}
      className={className}
    />
  )
}
