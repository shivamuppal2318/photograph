"use client"

import ThemeProvider from "./theme-provider"
import QueryClientProvider from "./query-client-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SidebarProvider } from "@/components/ui/sidebar"
import SupabaseProvider from "./supabase-provider"

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryClientProvider>
        <TooltipProvider>
          <SidebarProvider>
            <SupabaseProvider>{children}</SupabaseProvider>
          </SidebarProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
