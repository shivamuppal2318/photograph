"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Package, TriangleAlert } from "lucide-react"
import { fetchSubscription } from "@/app/actions/subscriptionActions"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ChangePlanDialog } from "@/components/subscription/ChangePlanDialog"
import { Loading } from "@/components/ui/loading"
import { format } from "date-fns"

export function SubscriptionSection() {
  const [isChangePlanDialogOpen, setIsChangePlanDialogOpen] = useState(false)

  const {
    data: subscriptionResponse,
    isLoading: isLoadingSubscription,
    isError: isErrorSubscription,
    refetch: refetchSubscription,
  } = useQuery({
    queryKey: ["subscription"],
    queryFn: fetchSubscription,
  })

  if (isLoadingSubscription || isErrorSubscription) {
    return <Loading />
  }

  const subscription = subscriptionResponse?.data
  if (!subscription) {
    return <div>No subscription data available</div>
  }

  const handleChangePlanSuccess = () => {
    refetchSubscription()
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle>Subscription Plan</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="px-4 py-2 bg-transparent">
                {subscription.planName}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {/* Billing Information */}
            {!subscription.hasScheduledDowngrade &&
              subscription.currentPeriodEnd && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-medium">Next Billing</h3>
                  </div>
                  <p className="text-sm text-muted-foreground pl-6">
                    {format(subscription.currentPeriodEnd, "PPP")}
                  </p>
                </div>
              )}

            {subscription.hasScheduledDowngrade &&
              subscription.downgradePlan && (
                <div className="flex items-start gap-4 p-4 rounded-md bg-amber-50 border border-amber-200">
                  <div className="flex-shrink-0">
                    <TriangleAlert className="h-5 w-5 text-amber-800" />
                  </div>
                  <div>
                    <h4 className="font-medium text-amber-800">
                      Plan Downgrade Scheduled
                    </h4>
                    <p className="text-sm text-amber-700 mt-1">
                      Your subscription will downgrade to{" "}
                      <span className="font-medium">
                        {subscription.downgradePlan.planName}
                      </span>{" "}
                      on your next billing date.
                      <span>
                        Some features and limits will change when the downgrade
                        takes effect.
                      </span>
                    </p>
                  </div>
                </div>
              )}

            <Separator />

            {/* Plan Features */}
            <div>
              <h3 className="font-medium mb-4">Current Plan Features</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col p-4 bg-card rounded-lg border">
                  <span className="text-3xl font-bold text-primary">
                    {subscription.maxAlbums}
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Total Albums
                  </span>
                </div>
                <div className="flex flex-col p-4 bg-card rounded-lg border">
                  <span className="text-3xl font-bold text-primary">
                    {subscription.maxPhotosPerAlbum}
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Photos per Album
                  </span>
                </div>
                <div className="flex flex-col p-4 bg-card rounded-lg border">
                  <span className="text-3xl font-bold text-primary">
                    {subscription.albumValidity}
                    <span className="text-lg ml-1">days</span>
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Album Validity
                  </span>
                </div>
                <div className="flex flex-col p-4 bg-card rounded-lg border">
                  <span className="text-3xl font-bold text-primary">
                    {subscription.maxStorage}
                    <span className="text-lg ml-1">GB</span>
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Storage
                  </span>
                </div>
                <div className="flex flex-col p-4 bg-card rounded-lg border">
                  <span className="text-3xl font-bold text-primary">
                    {subscription.maxFlipbooksPerAlbum}
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Flipbooks per Album
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Separator />
          <div className="w-full flex justify-end">
            <Button
              variant="outline"
              onClick={() => setIsChangePlanDialogOpen(true)}
            >
              <Package className="mr-2 h-4 w-4" />
              Change Plan
            </Button>
          </div>
        </CardFooter>
      </Card>

      <ChangePlanDialog
        open={isChangePlanDialogOpen}
        onOpenChange={setIsChangePlanDialogOpen}
        onSuccess={handleChangePlanSuccess}
      />
    </>
  )
}
