"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDownIcon } from "@radix-ui/react-icons"
import { Skeleton } from "@/components/ui/skeleton"

import { cn, getInitials } from "@/lib/utils"
import {
  Sidebar as SidebarCN,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  useSidebar,
} from "@/components/ui/sidebar"
import { Separator } from "./ui/separator"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useQuery } from "@tanstack/react-query"
import { Logo } from "./logo"
import { fetchUserProfile } from "@/lib/supabase/actions/profileActions"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogoutButton } from "./logout-button"

interface SidebarItem {
  title: string
  href?: string
  icon: React.ElementType
  items?: {
    title: string
    href: string
    icon: React.ElementType
  }[]
}

interface SidebarProps {
  items: SidebarItem[]
}

export function Sidebar({ items }: SidebarProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()

  const { data: profileResponse, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
  })

  const profile = profileResponse?.data

  const handleLinkClick = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }, [isMobile, setOpenMobile])

  const prefix = profile?.role === "admin" ? "admin" : "studio"

  return (
    <SidebarCN side="left" className="w-64">
      <SidebarHeader className="p-4">
        <Logo />
      </SidebarHeader>
      <Separator />
      <SidebarContent className="p-2">
        <SidebarMenu>
          {items.map((item) => (
            <React.Fragment key={item.title}>
              {item.items ? (
                <SidebarMenuItem>
                  <Collapsible className="group/collapsible">
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton>
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.title}
                        <ChevronDownIcon
                          className={cn(
                            "ml-auto h-4 w-4 shrink-0 duration-200 transition-transform group-data-[state=open]/collapsible:rotate-180"
                          )}
                        />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem) => (
                          <SidebarMenuButton
                            asChild
                            key={subItem.title}
                            isActive={pathname.startsWith(subItem.href)}
                          >
                            <Link href={subItem.href} onClick={handleLinkClick}>
                              <subItem.icon className="mr-2 h-4 w-4" />
                              {subItem.title}
                            </Link>
                          </SidebarMenuButton>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
              ) : (
                item.href && (
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                  >
                    <Link href={item.href} onClick={handleLinkClick}>
                      <item.icon className="mr-2 h-4 w-4" />
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                )
              )}
            </React.Fragment>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <Separator />
      <SidebarFooter className="px-4">
        {isProfileLoading || !profile ? (
          <div className="flex items-center justify-between py-2">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
        ) : (
          <Link href={`/${prefix}/profile`} onClick={handleLinkClick}>
            <div className="flex items-center justify-between py-2">
              <div className="flex flex-col">
                <p className="font-medium">{profile.displayName}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {profile.role}
                </p>
              </div>
              <Avatar>
                <AvatarFallback>
                  {getInitials(profile.displayName)}
                </AvatarFallback>
              </Avatar>
            </div>
          </Link>
        )}
        {!profile ? <Skeleton className="h-10 w-full" /> : <LogoutButton />}
      </SidebarFooter>
    </SidebarCN>
  )
}
