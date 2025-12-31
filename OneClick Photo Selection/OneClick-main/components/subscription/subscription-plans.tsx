"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { BillingPeriod, PricingOption } from "@/app/types/plans"
import { formatMoney } from "@/lib/utils"
import { CircleCheck, InfoIcon, CheckCircle2 } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fetchPlans, fetchPricingOptions } from "@/app/actions/planActions"
import { useQuery } from "@tanstack/react-query"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { fetchSubscription } from "@/app/actions/subscriptionActions"

interface SubscriptionPlansProps {
  selectedPricingOption?: PricingOption
  onSelectPricingOption?: (pricingOption: PricingOption) => void
}

export function SubscriptionPlans({
  selectedPricingOption,
  onSelectPricingOption,
}: SubscriptionPlansProps) {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly")
  // Query for subscription to get current pricing option ID
  const {
    data: subscriptionResponse,
    isLoading: isSubscriptionLoading,
    isError: isSubscriptionError,
  } = useQuery({
    queryKey: ["subscription"],
    queryFn: fetchSubscription,
    enabled: Boolean(onSelectPricingOption),
  })

  // Query for plans
  const {
    data: plansResponse,
    isLoading: isPlansLoading,
    isError: isPlansError,
  } = useQuery({
    queryKey: ["plans"],
    queryFn: fetchPlans,
  })

  // Query for pricing options
  const {
    data: pricingOptionsResponse,
    isLoading: isPricingLoading,
    isError: isPricingError,
  } = useQuery({
    queryKey: ["pricingOptions"],
    queryFn: fetchPricingOptions,
  })

  // Determine if loading or error state
  const isLoading = isPlansLoading || isPricingLoading || isSubscriptionLoading
  const isError = isPlansError || isPricingError || isSubscriptionError

  if (isLoading || isError) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="h-10 bg-muted rounded w-full max-w-xs"></div>
        </div>
        <div className="w-full flex gap-8 overflow-auto pt-2 pb-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 bg-muted rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  const plans = plansResponse?.data || []
  const pricingOptions = pricingOptionsResponse?.data || []
  const subscription = subscriptionResponse?.data

  return (
    <div className="flex flex-col gap-8 items-center">
      <Tabs
        defaultValue="monthly"
        value={billingPeriod}
        onValueChange={(value) => setBillingPeriod(value as BillingPeriod)}
        className="w-full max-w-xs"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly" className="flex items-center gap-2">
            Yearly
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="max-w-full flex gap-8 overflow-x-auto pt-2 pb-6">
        {plans.map((plan) => {
          // Find the current pricing option based on selected billing period
          const currentPricing = pricingOptions.find(
            (option) =>
              (!Boolean(option.period) || option.period === billingPeriod) &&
              option.planId === plan.id
          )

          if (!currentPricing) return null

          const isSelected = currentPricing.id === selectedPricingOption?.id
          const isCurrentPlan = plan.id === subscription?.planId

          return (
            <Card
              key={currentPricing.id}
              className={cn(
                "relative group hover:shadow-md transition-all duration-300 flex flex-col whitespace-nowrap",
                isSelected ? "border-primary shadow-sm" : "",
                isCurrentPlan ? "bg-muted/50" : "",
                onSelectPricingOption ? "cursor-pointer" : ""
              )}
              onClick={() => onSelectPricingOption?.(currentPricing)}
            >
              {isSelected && (
                <div className="absolute -top-2 -right-2">
                  <CheckCircle2 className="h-6 w-6 text-primary fill-background" />
                </div>
              )}
              {isCurrentPlan && (
                <Badge variant="secondary" className="absolute top-2 right-2">
                  Current Plan
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <p className="text-3xl font-bold mt-4">
                  <>
                    {formatMoney(currentPricing.price)}
                    <span className="text-lg text-muted-foreground">
                      {currentPricing.period}
                    </span>
                  </>
                </p>
              </CardHeader>
              <CardContent className="mt-auto">
                <TooltipProvider>
                  <ul className="space-y-3">
                    {[
                      {
                        text: `${plan.maxAlbums} albums`,
                      },
                      {
                        text: `${plan.maxPhotosPerAlbum} photos per album`,
                      },
                      {
                        text: `${plan.maxStorage} GB storage`,
                      },
                      {
                        text: `${plan.maxFlipbooksPerAlbum} flipbooks per album`,
                      },
                      {
                        text: `${plan.albumValidity} days album validity`,
                        tooltip:
                          "How long each album remains accessible after creation, separate from the plan validity",
                      },
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CircleCheck className="w-4 h-4 text-primary shrink-0" />
                        <span>{feature.text}</span>
                        {feature.tooltip && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="w-3.5 h-3.5 text-muted-foreground cursor-help ml-1" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs whitespace-normal">
                              <p>{feature.tooltip}</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </li>
                    ))}
                  </ul>
                </TooltipProvider>
              </CardContent>
              {!Boolean(onSelectPricingOption) && (
                <CardFooter>
                  <Button
                    asChild
                    className="w-full mt-6 bg-primary hover:bg-primary"
                  >
                    <Link href={`/signup`}>Get Started</Link>
                  </Button>
                </CardFooter>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
