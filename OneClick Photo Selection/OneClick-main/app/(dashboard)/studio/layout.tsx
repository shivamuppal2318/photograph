"use client"

import { Sidebar } from "@/components/sidebar"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Users, BookOpen, Scissors, BarChart } from "lucide-react"
import type React from "react"

const sidebarItems = [
  { title: "Dashboard", href: "/studio/dashboard", icon: BarChart },
  { title: "Customers", href: "/studio/customers", icon: Users },
  {
    title: "Photo Selection & Flipbooks",
    href: "/studio/albums",
    icon: BookOpen,
  },
  {
    title: "Background Removal",
    href: "/studio/background-removal",
    icon: Scissors,
  },
]

export default function PhotographerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh w-full">
      <Sidebar items={sidebarItems} />
      <SidebarTrigger className="sticky top-0 left-0" />
      <main className="flex-grow relative h-full p-4 sm:p-8 pl-1 overflow-hidden">
        {children}
      </main>
    </div>
  )
}
