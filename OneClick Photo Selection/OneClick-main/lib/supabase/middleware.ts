import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getDashboardPathByRole, getUserRole } from "@/lib/auth-utils"

const publicRoutes = [
  "/api",
  "/login",
  "/signup",
  "/reset-password",
  "/forgot-password",
  "/_next",
  "/favicon",
  "/guest",
  "/tnc",
  "/privacy-policy",
  "/refund-policy",
]

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: DO NOT REMOVE auth.getUser()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  // Get the pathname from the URL for route-based access control
  const path = request.nextUrl.pathname
  const url = request.nextUrl.clone()
  if (
    !user &&
    !publicRoutes.some((route) => path.startsWith(route)) &&
    !(path === "/") &&
    !path.match(/\.(svg|png|jpg|jpeg|gif|webp)$/)
  ) {
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  const userRole = user && (await getUserRole(supabase))

  if (userRole) {
    if (
      path.startsWith("/login") ||
      path.startsWith("/signup") ||
      path.startsWith("/reset-password") ||
      path.startsWith("/forgot-password") ||
      (path.startsWith("/admin") && userRole !== "admin") ||
      (path.startsWith("/studio") &&
        userRole !== "photographer" &&
        userRole !== "lab")
    ) {
      const dashboardUrl = getDashboardPathByRole(userRole)
      url.pathname = dashboardUrl
      return NextResponse.redirect(url)
    }
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse
}
