"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import useMutation from "@/hooks/useMutation"
import {
  updateSubscriptionPlan,
  fetchSubscription,
  verifySubscriptionPayment,
} from "@/app/actions/subscriptionActions"
import { SubscriptionPlans } from "@/components/subscription/subscription-plans"
import Script from "next/script"
import { useQuery } from "@tanstack/react-query"
import { fetchUserProfile } from "@/lib/supabase/actions/profileActions"
import { Loading } from "@/components/ui/loading"
import { PricingOption } from "@/app/types/plans"
import { RazorpayPaymentResponse } from "@/app/types/razorpay"
// Import toast from your UI library or create a simple notification function
// import { toast } from "@/components/ui/use-toast";

interface ChangePlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function ChangePlanDialog({
  open,
  onOpenChange,
  onSuccess,
}: ChangePlanDialogProps) {
  const { data: profileResponse, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
  })

  const { data: subscriptionResponse, isLoading: isSubscriptionLoading } =
    useQuery({
      queryKey: ["subscription"],
      queryFn: fetchSubscription,
    })

  const [selectedPricingOption, setSelectedPricingOption] =
    useState<PricingOption>()
  const updatePlanMutation = useMutation(updateSubscriptionPlan)
  const verifyPaymentMutation = useMutation(verifySubscriptionPayment)

  const isLoading = isProfileLoading || isSubscriptionLoading

  if (isLoading || !profileResponse?.data || !subscriptionResponse?.data) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="sr-only" />
          </DialogHeader>
          <Loading />
        </DialogContent>
      </Dialog>
    )
  }

  if (verifyPaymentMutation.isPending) {
    return (
      <div className="absolute inset-0 flex items-center justify-center w-full h-full bg-background/70">
        <Loading />
      </div>
    )
  }

  const profile = profileResponse.data
  const subscription = subscriptionResponse.data

  const handlePaymentVerification = (response: RazorpayPaymentResponse) => {
    onOpenChange(true)
    verifyPaymentMutation.mutate(
      {
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
        razorpaySubscriptionId: response.razorpay_subscription_id,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          onSuccess()
        },
      }
    )
  }

  const handleUpdatePlan = async () => {
    if (
      !selectedPricingOption ||
      selectedPricingOption.id === subscription.pricingOptionId
    )
      return

    updatePlanMutation.mutate(selectedPricingOption.id, {
      onSuccess: (response) => {
        if (response?.data?.newRazorpaySubscriptionCreated) {
          const rzp = new window.Razorpay({
            key: process.env.NEXT_PUBLIC_RZP_KEY_ID!,
            subscription_id: response.data.razorpaySubscriptionId,
            prefill: {
              name: profile?.displayName,
              email: profile?.email,
              contact: profile?.phone,
            },
            handler: handlePaymentVerification,
          })
          onOpenChange(false)
          rzp.open()
        } else {
          // For downgrades or free plans, no payment is needed
          onOpenChange(false)
          onSuccess()
        }
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />
      <DialogContent className="md:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Change Subscription Plan</DialogTitle>
          <DialogDescription>
            Choose a plan that best suits your needs. Plan upgrades will take
            effect immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="max-w-full overflow-auto py-4">
          <SubscriptionPlans
            selectedPricingOption={selectedPricingOption}
            onSelectPricingOption={setSelectedPricingOption}
          />
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleUpdatePlan}
            disabled={
              selectedPricingOption?.planId === subscription.planId ||
              updatePlanMutation.isPending ||
              verifyPaymentMutation.isPending
            }
          >
            {updatePlanMutation.isPending || verifyPaymentMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Updating Plan...
              </>
            ) : (
              "Change Plan"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
