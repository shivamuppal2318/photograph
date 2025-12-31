"use client"

import { useRouter } from "next/navigation"
import { ExitIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import useMutation from "@/hooks/useMutation"
import { logoutUser } from "@/lib/supabase/actions/authActions"

export function LogoutButton() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const logoutMutation = useMutation(logoutUser)

  const handleLogout = () => {
    logoutMutation.mutate(
      {},
      {
        onSuccess: async () => {
          // Clear cache completely
          queryClient.clear()
          // Remove specific queries
          queryClient.removeQueries({ queryKey: ["userProfile"] })
          // Navigate to login
          router.push("/login")
        },
      }
    )
  }

  return (
    <Button
      className="w-full"
      onClick={handleLogout}
      disabled={logoutMutation.isPending || logoutMutation.isSuccess}
    >
      {logoutMutation.isPending || logoutMutation.isSuccess ? (
        <>
          Logging out...
          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
        </>
      ) : (
        <>
          Logout
          <ExitIcon className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  )
}
