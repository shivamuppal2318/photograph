"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  fetchPlans,
  updatePlanFeatures,
  linkRazorpayPlan,
  fetchPricingOptions,
} from "@/app/actions/planActions"
import {
  Loader2,
  Album,
  Calendar,
  HardDrive,
  BookOpen,
  Pencil,
  ImageIcon,
  Clock,
  CreditCard,
  Link,
  InfoIcon,
} from "lucide-react"
import { useState } from "react"
import useMutation from "@/hooks/useMutation"
import { Label } from "@/components/ui/label"
import { formatMoney } from "@/lib/utils"
import { Loading } from "@/components/ui/loading"
import { Plan, PricingOption } from "@/app/types/plans"

export default function SubscriptionManagement() {
  const [isEditFeaturesDialogOpen, setIsEditFeaturesDialogOpen] =
    useState(false)
  const [isEditRazorpayDialogOpen, setIsEditRazorpayDialogOpen] =
    useState(false)
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null)
  const [currentPricingOption, setCurrentPricingOption] =
    useState<PricingOption | null>(null)

  const queryClient = useQueryClient()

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

  const updatePlanFeaturesMutation = useMutation(updatePlanFeatures)
  const linkRazorpayPlanMutation = useMutation(linkRazorpayPlan)

  const handleUpdateFeatures = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPlan) return

    updatePlanFeaturesMutation.mutate(
      {
        id: currentPlan.id,
        name: currentPlan.name,
        maxAlbums: currentPlan.maxAlbums,
        maxPhotosPerAlbum: currentPlan.maxPhotosPerAlbum,
        albumValidity: currentPlan.albumValidity,
        maxStorage: currentPlan.maxStorage,
        maxFlipbooksPerAlbum: currentPlan.maxFlipbooksPerAlbum,
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["plans"] })
          setIsEditFeaturesDialogOpen(false)
          setCurrentPlan(null)
        },
      }
    )
  }

  const handleUpdateRazorpay = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPricingOption) return

    linkRazorpayPlanMutation.mutate(
      {
        priceOptionId: currentPricingOption.id,
        razorpayPlanId: currentPricingOption.razorpayPlanId || "",
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["pricingOptions"] })
          setIsEditRazorpayDialogOpen(false)
          setCurrentPricingOption(null)
        },
      }
    )
  }

  const plans = plansResponse?.data || []
  const pricingOptions = pricingOptionsResponse?.data || []

  const isLoading = isPlansLoading || isPricingLoading
  const isError = isPlansError || isPricingError

  if (isLoading || isError) return <Loading />

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Subscription Packages</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Features</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.map((plan) => (
              <TableRow key={plan.id}>
                <TableCell>{plan.name}</TableCell>
                <TableCell>
                  <div className="space-y-2">
                    {pricingOptions
                      .filter((option) => option.planId === plan.id)
                      .map((pricingOption) => (
                        <div key={pricingOption.id} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              {pricingOption.period && (
                                <>
                                  <Clock className="h-4 w-4 text-primary mr-2" />
                                  <span className="font-medium capitalize">
                                    {pricingOption.period}:
                                  </span>{" "}
                                </>
                              )}
                              {formatMoney(pricingOption.price)}
                            </div>
                            {pricingOption.period && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setCurrentPricingOption(pricingOption)
                                  setIsEditRazorpayDialogOpen(true)
                                }}
                                className="h-8"
                                title="Edit Razorpay Integration"
                              >
                                <Link className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          {pricingOption.razorpayPlanId && (
                            <div className="flex items-center ml-6 text-xs text-muted-foreground">
                              <CreditCard className="h-3 w-3 mr-1" />
                              <span>
                                Razorpay ID: {pricingOption.razorpayPlanId}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </TableCell>
                <TableCell>
                  <ul className="space-y-2">
                    <li className="flex items-center whitespace-nowrap">
                      <Album className="h-4 w-4 text-primary mr-2 shrink-0" />
                      <span>Total Albums: {plan.maxAlbums}</span>
                    </li>
                    <li className="flex items-center whitespace-nowrap">
                      <ImageIcon
                        className="h-4 w-4 text-primary mr-2 shrink-0"
                        aria-label="Photos icon"
                      />
                      <span>Photos per Album: {plan.maxPhotosPerAlbum}</span>
                    </li>
                    <li className="flex items-center whitespace-nowrap">
                      <Calendar className="h-4 w-4 text-primary mr-2 shrink-0" />
                      <span>Album Validity: {plan.albumValidity} days</span>
                    </li>
                    <li className="flex items-center whitespace-nowrap">
                      <HardDrive className="h-4 w-4 text-primary mr-2 shrink-0" />
                      <span>Storage: {plan.maxStorage} GB</span>
                    </li>
                    <li className="flex items-center whitespace-nowrap">
                      <BookOpen className="h-4 w-4 text-primary mr-2 shrink-0" />
                      <span>
                        Flipbooks per Album: {plan.maxFlipbooksPerAlbum}
                      </span>
                    </li>
                  </ul>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setCurrentPlan(plan)
                      setIsEditFeaturesDialogOpen(true)
                    }}
                    className="h-8 w-8"
                    title="Edit Features"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Plan Features Dialog */}
        {currentPlan && (
          <Dialog
            open={isEditFeaturesDialogOpen}
            onOpenChange={setIsEditFeaturesDialogOpen}
          >
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Plan Features</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUpdateFeatures}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Plan Name
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      value={currentPlan?.name || ""}
                      onChange={(e) =>
                        setCurrentPlan({
                          ...currentPlan,
                          name: e.target.value,
                        })
                      }
                      className="col-span-3"
                    />
                  </div>

                  {/* Plan Features Section */}

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="totalAlbums" className="text-right">
                      Total Albums
                    </Label>
                    <Input
                      id="totalAlbums"
                      type="number"
                      value={currentPlan?.maxAlbums || 0}
                      onChange={(e) =>
                        setCurrentPlan({
                          ...currentPlan,
                          maxAlbums: parseInt(e.target.value),
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4 mt-2">
                    <Label htmlFor="totalPhotos" className="text-right">
                      Photos per Album
                    </Label>
                    <Input
                      id="totalPhotos"
                      type="number"
                      value={currentPlan?.maxPhotosPerAlbum || 0}
                      onChange={(e) =>
                        setCurrentPlan({
                          ...currentPlan,
                          maxPhotosPerAlbum: parseInt(e.target.value),
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4 mt-2">
                    <Label htmlFor="albumValidity" className="text-right">
                      Album Validity (days)
                    </Label>
                    <Input
                      id="albumValidity"
                      type="number"
                      value={currentPlan?.albumValidity || 0}
                      onChange={(e) =>
                        setCurrentPlan({
                          ...currentPlan,
                          albumValidity: parseInt(e.target.value),
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4 mt-2">
                    <Label htmlFor="storage" className="text-right">
                      Storage (GB)
                    </Label>
                    <Input
                      id="storage"
                      type="number"
                      value={currentPlan?.maxStorage || 0}
                      onChange={(e) =>
                        setCurrentPlan({
                          ...currentPlan,
                          maxStorage: parseInt(e.target.value),
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4 mt-2">
                    <Label htmlFor="flipbooksPerAlbum" className="text-right">
                      Flipbooks per Album
                    </Label>
                    <Input
                      id="flipbooksPerAlbum"
                      type="number"
                      value={currentPlan?.maxFlipbooksPerAlbum || 0}
                      onChange={(e) =>
                        setCurrentPlan({
                          ...currentPlan,
                          maxFlipbooksPerAlbum: parseInt(e.target.value),
                        })
                      }
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter className="gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditFeaturesDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={updatePlanFeaturesMutation.isPending}
                  >
                    {updatePlanFeaturesMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Features"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        {/* Razorpay Plan ID Dialog */}
        {currentPricingOption && (
          <Dialog
            open={isEditRazorpayDialogOpen}
            onOpenChange={setIsEditRazorpayDialogOpen}
          >
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="capitalize">
                  Link Razorpay Plan for {currentPricingOption.period} Payment
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUpdateRazorpay}>
                <div className="py-4 space-y-4">
                  <Input
                    id="razorpayPlanId"
                    type="text"
                    value={currentPricingOption?.razorpayPlanId || ""}
                    onChange={(e) =>
                      setCurrentPricingOption({
                        ...currentPricingOption,
                        razorpayPlanId: e.target.value || null,
                      })
                    }
                    className="col-span-3"
                    placeholder="Enter Razorpay Plan ID"
                  />
                  <div className="text-sm text-muted-foreground p-3 bg-blue-50 rounded-md border border-blue-100 flex items-start">
                    <InfoIcon className="h-4 w-4 mr-2 mt-0.5 shrink-0 text-blue-500" />
                    <span>
                      Create the plan in Razorpay dashboard first with the
                      desired price, then link it here using the plan ID. Prices
                      will be automatically synced.
                    </span>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditRazorpayDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={linkRazorpayPlanMutation.isPending}
                  >
                    {linkRazorpayPlanMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Linking...
                      </>
                    ) : (
                      "Link Razorpay Plan"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  )
}
