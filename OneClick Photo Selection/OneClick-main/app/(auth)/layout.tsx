import { Loading } from "@/components/ui/loading"
import Image from "next/image"
import { Suspense } from "react"
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh flex items-center w-full">
      <div className="hidden sm:block h-full w-[70%] bg-blue-100 relative">
        <Image
          src="/wedding.jpeg"
          alt="Login"
          fill
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="sm:w-[30%] w-full sm:min-w-[500px] flex items-center justify-center p-6">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </div>
    </div>
  )
}
