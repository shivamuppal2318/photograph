"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { OtpVerification } from "@/components/auth/OtpVerification"
import {
  verifyAlbumAccess,
  checkAlbumAccess,
} from "@/lib/supabase/actions/albumAccessActions"
import { signInAnonymously } from "@/lib/supabase/actions/authActions"
import useMutation from "@/hooks/useMutation"
import { useSession } from "@/providers/session-provider"
import { Loading } from "@/components/ui/loading"
import { useQuery, useQueryClient } from "@tanstack/react-query"

export default function EndUserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const queryClient = useQueryClient()
  const [otp, setOtp] = useState("")
  const params = useParams()
  const albumId = params?.id as string
  const { session, isLoading: sessionLoading } = useSession()

  const verifyAccessMutation = useMutation(verifyAlbumAccess)
  const anonymousSignInMutation = useMutation(signInAnonymously)

  useEffect(() => {
    if (
      !sessionLoading &&
      !session &&
      !anonymousSignInMutation.isPending &&
      !anonymousSignInMutation.isSuccess &&
      !anonymousSignInMutation.isError
    ) {
      anonymousSignInMutation.mutate(undefined, {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["session"] })
        },
        onError: (error) => {
          console.error("Error during anonymous sign in:", error)
        },
      })
    }
  }, [sessionLoading, session, anonymousSignInMutation, queryClient])

  const { data: accessResponse, isLoading: isAccessLoading } = useQuery({
    queryKey: ["album-access", albumId],
    queryFn: async () => checkAlbumAccess(albumId),
    enabled: !!session && !!albumId,
  })

  const hasAccess = Boolean(accessResponse?.data?.hasAccess)

  const handleVerify = (enteredOtp: string) => {
    verifyAccessMutation.mutate(
      {
        albumId,
        accessCode: enteredOtp,
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: ["album-access", albumId],
          })
        },
      }
    )
  }

  if (sessionLoading || anonymousSignInMutation.isPending || isAccessLoading) {
    return (
      <div className="min-h-svh w-full flex items-center justify-center">
        <Loading />
      </div>
    )
  }

  return (
    <div className="min-h-svh w-full">
      {!hasAccess ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="max-w-md w-full">
            <OtpVerification
              onVerify={handleVerify}
              otp={otp}
              onOtpChange={setOtp}
              isLoading={verifyAccessMutation.isPending}
              title="Enter Access Code"
              description="Please enter the access code provided to you"
              maxLength={4}
              buttonText="Access Album"
              loadingText="Verifying..."
              disabled={verifyAccessMutation.isPending}
            />
          </div>
        </div>
      ) : (
        <main className="relative h-full p-4 sm:p-8">{children}</main>
      )}
    </div>
  )
}
