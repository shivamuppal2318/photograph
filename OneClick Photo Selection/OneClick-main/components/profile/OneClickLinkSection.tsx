"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Link2, Loader2 } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { format } from "date-fns"
import {
  fetchUserOneClickRequest,
  createOneClickRequest,
} from "@/lib/supabase/actions/oneClickActions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import useMutation from "@/hooks/useMutation"
import { Loading } from "@/components/ui/loading"

export function OneClickLinkSection() {
  const [oneClickId, setOneClickId] = useState("")

  const {
    data: oneClickRequest,
    isLoading,
    isError,
    refetch: refetchOneClickRequest,
  } = useQuery({
    queryKey: ["oneClickRequest"],
    queryFn: () => fetchUserOneClickRequest(),
  })

  const createRequestMutation = useMutation(createOneClickRequest)

  const handleSubmitRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!oneClickId) return

    createRequestMutation.mutate(
      {
        oneClickId,
      },
      {
        onSuccess: () => {
          setOneClickId("")
          refetchOneClickRequest()
        },
      }
    )
  }

  if (isLoading || isError) {
    return <Loading />
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Link2 className="h-5 w-5" />
            OneClick Photo Album ID
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {oneClickRequest?.data ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">OneClick ID</h3>
                <p className="text-sm text-muted-foreground">
                  {oneClickRequest.data.oneClickId}
                </p>
              </div>
              <div>
                <h3 className="font-medium">Status</h3>
                <div className="mt-1">
                  {oneClickRequest.data.status && (
                    <StatusBadge status={oneClickRequest.data.status} />
                  )}
                </div>
              </div>
            </div>

            <div className="text-sm">
              <div>
                <span className="text-muted-foreground">Requested: </span>
                <span>
                  {format(new Date(oneClickRequest.data.createdAt), "PPP")}
                </span>
              </div>

              {oneClickRequest.data.updatedAt && (
                <div>
                  <span className="text-muted-foreground">
                    {oneClickRequest.data.status === "approved"
                      ? "Approved: "
                      : "Rejected: "}
                  </span>
                  <span>
                    {format(new Date(oneClickRequest.data.updatedAt), "PPP")}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitRequest} className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={oneClickId}
                onChange={(e) => setOneClickId(e.target.value)}
                placeholder="Enter your OneClick ID"
              />
              <Button
                type="submit"
                disabled={createRequestMutation.isPending || !oneClickId}
              >
                {createRequestMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Requesting...
                  </>
                ) : (
                  "Request Link"
                )}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
