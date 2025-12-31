import { JwtPayload } from "jwt-decode"
import { Session } from "@supabase/supabase-js"

export type UserRole = "admin" | "photographer" | "lab" | "guest"

// JWT payload with user role
export interface JwtPayloadWithUserRole extends JwtPayload {
  user_role: UserRole
}

// Extended session with user role
export interface SessionWithUserRole extends Session {
  user: Session["user"] & {
    user_role: UserRole
  }
}
