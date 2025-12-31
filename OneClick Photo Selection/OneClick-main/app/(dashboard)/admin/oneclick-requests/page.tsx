"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CheckCircle, XCircle } from "lucide-react"

import { fetchOneClickRequests } from "@/lib/supabase/actions/oneClickActions"
import { useQuery } from "@tanstack/react-query"
import { ApproveDialog } from "@/components/oneclick-requests/approve-dialog"
import { RejectDialog } from "@/components/oneclick-requests/reject-dialog"
import { StatusBadge } from "@/components/status-badge"
import { OneClickLinkRequest } from "@/app/types/oneClickLick"
import { Loading } from "@/components/ui/loading"

export default function OneClickRequestsPage() {
  const [selectedRequest, setSelectedRequest] =
    useState<OneClickLinkRequest | null>(null)
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)

  const {
    data: requestsData,
    isLoading: isLoadingRequests,
    refetch: refetchRequests,
  } = useQuery({
    queryKey: ["oneClickRequests"],
    queryFn: fetchOneClickRequests,
  })

  const requests = requestsData?.data || []

  if (isLoadingRequests) {
    return <Loading />
  }

  const handleSuccess = () => {
    setIsRejectDialogOpen(false)
    setSelectedRequest(null)
    refetchRequests()
  }
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>OneClick Link Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="rounded-full bg-muted p-3">
                <CheckCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">No requests found</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                There are currently no OneClick link requests to review. New
                requests will appear here when users submit them.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>OneClick ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Updated At</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request: OneClickLinkRequest) => (
                  <TableRow key={request.id}>
                    <TableCell>{request.userName}</TableCell>
                    <TableCell>{request.userEmail}</TableCell>
                    <TableCell>{request.userPhone}</TableCell>
                    <TableCell>{request.oneClickId}</TableCell>
                    <TableCell>
                      <StatusBadge status={request.status} />
                    </TableCell>
                    <TableCell>
                      {format(new Date(request.createdAt), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell>
                      {format(new Date(request.updatedAt), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell>
                      {request.status === "pending" && (
                        <TooltipProvider>
                          <div className="flex space-x-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-100"
                                  onClick={() => {
                                    setSelectedRequest(request)
                                    setIsApproveDialogOpen(true)
                                  }}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                  <span className="sr-only">
                                    Approve request
                                  </span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Approve</p>
                              </TooltipContent>
                            </Tooltip>

                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() => {
                                    setSelectedRequest(request)
                                    setIsRejectDialogOpen(true)
                                  }}
                                >
                                  <XCircle className="h-4 w-4" />
                                  <span className="sr-only">
                                    Reject request
                                  </span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Reject</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TooltipProvider>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selectedRequest && (
        <>
          <ApproveDialog
            request={selectedRequest}
            open={isApproveDialogOpen}
            onOpenChange={setIsApproveDialogOpen}
            onApprove={handleSuccess}
          />

          <RejectDialog
            request={selectedRequest}
            open={isRejectDialogOpen}
            onOpenChange={setIsRejectDialogOpen}
            onReject={handleSuccess}
          />
        </>
      )}
    </>
  )
}
