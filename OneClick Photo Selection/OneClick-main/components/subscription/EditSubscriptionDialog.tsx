"use client"

import { Button } from "@/components/ui/button"
import { Loader2, CalendarIcon } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import useMutation from "@/hooks/useMutation"
import { adminUpdateSubscription } from "@/app/actions/subscriptionActions"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchPlans, fetchPricingOptions } from "@/app/actions/planActions"
import { Loading } from "@/components/ui/loading"
import { useState } from "react"
import { toast } from "@/hooks/use-toast"
import { Subscription } from "@/app/types/subscription"
import { formatMoney } from "@/lib/utils"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

// Define the props interface for this component
interface EditSubscriptionDialogProps {
  subscription: Subscription
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditSubscriptionDialog({
  subscription,
  open,
  onOpenChange,
}: EditSubscriptionDialogProps) {
  const queryClient = useQueryClient()
  const updateSubscriptionMutation = useMutation(adminUpdateSubscription)

  const [pricingOptionId, setPricingOptionId] = useState<string>()
  const [endDate, setEndDate] = useState<Date>(() => {
    // Default to 1 year from today
    const date = new Date()
    date.setFullYear(date.getFullYear() + 1)
    return date
  })

  const { data: pricingOptionsResponse, isLoading: isPricingOptionsLoading } =
    useQuery({
      queryKey: ["pricingOptions"],
      queryFn: fetchPricingOptions,
    })

  const { data: plansResponse, isLoading: isPlansLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: fetchPlans,
  })

  const isLoading = isPricingOptionsLoading || isPlansLoading

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!pricingOptionId) {
      toast({
        title: "Error",
        description: "Please select a pricing option",
        variant: "destructive",
      })
      return
    }

    // Ensure end date is after today
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (endDate <= today) {
      toast({
        title: "Error",
        description: "End date must be in the future",
        variant: "destructive",
      })
      return
    }

    updateSubscriptionMutation.mutate(
      {
        subscriptionId: subscription.id,
        pricingOptionId,
        endDate: endDate.toISOString(),
      },
      {
        onSuccess: async (response) => {
          if (response.success) {
            onOpenChange(false)
            setPricingOptionId(undefined)
            await queryClient.invalidateQueries({
              queryKey: ["subscriptions"],
            })
          }
        },
      }
    )
  }

  if (isLoading) {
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

  const pricingOptions = pricingOptionsResponse?.data || []
  const plans = plansResponse?.data || []
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Edit Subscription</DialogTitle>
          <DialogDescription>
            Update the subscription plan for{" "}
            {subscription.userDisplayName || "this user"}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <p className="font-medium">Current Plan</p>
              <p className="text-sm space-x-2">
                <span className="font-bold">{subscription.planName}</span>
                <span className="text-muted-foreground">
                  {subscription.price > 0 && subscription.period
                    ? `${formatMoney(subscription.price)} ${
                        subscription.period
                      }`
                    : ""}
                </span>
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="plan" className="text-sm font-medium">
                New Plan
              </label>
              <Select
                value={pricingOptionId || ""}
                onValueChange={setPricingOptionId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a new plan" />
                </SelectTrigger>
                <SelectContent>
                  {pricingOptions
                    .filter((option) => option.price && option.period)
                    .map((option) => {
                      const plan = plans.find((p) => p.id === option.planId)
                      if (!plan) return null
                      return (
                        <SelectItem key={option.id} value={option.id}>
                          <div className="space-x-2">
                            <span className="font-bold">{plan.name}</span>
                            <span>
                              {formatMoney(option.price)} {option.period}
                            </span>
                          </div>
                        </SelectItem>
                      )
                    })}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Choose the new plan for this user.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="endDate" className="text-sm font-medium">
                End Date
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? (
                      format(endDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => date && setEndDate(date)}
                    initialFocus
                    disabled={(date) => {
                      // Disable dates in the past
                      const today = new Date()
                      today.setHours(0, 0, 0, 0)
                      return date < today
                    }}
                  />
                </PopoverContent>
              </Popover>
              <p className="text-sm text-muted-foreground">
                When should this subscription expire?
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={updateSubscriptionMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateSubscriptionMutation.isPending}
            >
              {updateSubscriptionMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                "Update Subscription"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
