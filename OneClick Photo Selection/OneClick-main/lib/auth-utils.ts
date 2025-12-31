import { JwtPayloadWithUserRole } from "@/app/types/auth"
import { jwtDecode } from "jwt-decode"
import { SupabaseClient } from "@supabase/supabase-js"
import { UserRole } from "@/app/types/common"

export async function getUserRole(client: SupabaseClient) {
  try {
    const {
      data: { session },
      error: sessionError,
    } = await client.auth.getSession()

    if (sessionError) {
      console.error("Error getting session:", sessionError)
      return null
    }

    const accessToken = session?.access_token
    const jwt = accessToken && jwtDecode<JwtPayloadWithUserRole>(accessToken)

    if (jwt && jwt.user_role) {
      return jwt.user_role.toLowerCase() as UserRole
    }
    return null
  } catch (error) {
    console.error("Error in getUserRole:", error)
    return null
  }
}

/**
 * Gets the prefix path based on user role
 */
export function getPathPrefixByRole(role: UserRole | null): string {
  if (role === "photographer" || role === "lab") {
    return "studio"
  } else if (role === "admin") {
    return "admin"
  } else if (role === "guest") {
    return "guest"
  }
  return ""
}

/**
 * Gets the dashboard path based on user role
 */
export function getDashboardPathByRole(role: UserRole | null): string {
  if (role === "photographer" || role === "lab") {
    return "/studio/dashboard"
  } else if (role === "admin") {
    return "/admin/dashboard"
  }
  return "/"
}
