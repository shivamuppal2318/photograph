"use client"

import { createContext, useContext } from "react"
import { useQuery } from "@tanstack/react-query"
import { useSupabase } from "./supabase-provider"
import { jwtDecode } from "jwt-decode"
import { JwtPayloadWithUserRole, SessionWithUserRole } from "@/app/types/auth"

interface SessionContextType {
  session: SessionWithUserRole | null
  isLoading: boolean
  error: Error | null
}
const SessionContext = createContext<SessionContextType>({
  session: null,
  isLoading: true,
  error: null,
})

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = useSupabase()
  // Query for session data
  const {
    data: session,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()
      if (error) throw error
      if (!session) return null
      const jwt = jwtDecode<JwtPayloadWithUserRole>(session.access_token)
      return {
        ...session,
        user: {
          ...session.user,
          user_role: jwt.user_role,
        },
      }
    },
  })

  return (
    <SessionContext.Provider
      value={{
        session: session || null,
        isLoading,
        error: error as Error | null,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}

export const useSession = () => {
  const context = useContext(SessionContext)
  if (context === undefined) {
    throw new Error("useSession must be used within a SessionProvider")
  }
  return context
}
