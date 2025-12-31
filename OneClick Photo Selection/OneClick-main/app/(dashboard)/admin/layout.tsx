"use client"

import { Sidebar } from "@/components/sidebar"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Users,
  BookOpen,
  CreditCard,
  BarChart,
  Link2,
  Bell,
  IndianRupee,
} from "lucide-react"
import type React from "react"

const sidebarItems = [
  { title: "Dashboard", href: "/admin/dashboard", icon: BarChart },
  { title: "Users", href: "/admin/users", icon: Users },
  { title: "Albums", href: "/admin/albums", icon: BookOpen },
  {
    title: "Plans",
    href: "/admin/plans",
    icon: IndianRupee,
  },
  {
    title: "Subscriptions",
    href: "/admin/subscriptions",
    icon: CreditCard,
  },
  {
    title: "OneClick Requests",
    href: "/admin/oneclick-requests",
    icon: Link2,
  },
  {
    title: "Reminders",
    icon: Bell,
    items: [
      {
        title: "Albums",
        href: "/admin/reminders/albums",
        icon: BookOpen,
      },
      {
        title: "Subscriptions",
        href: "/admin/reminders/subscriptions",
        icon: CreditCard,
      },
    ],
  },
]

export default function SuperAdminLayout({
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
