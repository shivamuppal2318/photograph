"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Users, BookOpen, HardDrive, ImageIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useQuery } from "@tanstack/react-query"
import { Loading } from "@/components/ui/loading"
import { formatBytes } from "@/lib/utils"
import { fetchUserProfile } from "@/lib/supabase/actions/profileActions"
import { fetchSubscription } from "@/app/actions/subscriptionActions"

export default function PhotographerDashboard() {
  const {
    data: userProfileResponse,
    isLoading: isLoadingUserProfile,
    isError: isErrorUserProfile,
  } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
  })

  const {
    data: subscriptionResponse,
    isLoading: isLoadingSubscription,
    isError: isErrorSubscription,
  } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => fetchSubscription(),
  })

  if (isLoadingUserProfile || isLoadingSubscription) return <Loading />

  if (
    isErrorUserProfile ||
    !userProfileResponse?.data ||
    isErrorSubscription ||
    !subscriptionResponse?.data
  )
    return <div>Error loading data</div>

  const userProfile = userProfileResponse.data
  const subscription = subscriptionResponse.data

  const totalCustomers = userProfile.customersCount ?? 0
  const totalAlbums = userProfile.albumsCount ?? 0
  const totalPhotos = userProfile.photosCount ?? 0
  const totalFlipbooks = userProfile.flipbooksCount ?? 0
  const totalStorage = userProfile.storageUsed ?? 0

  // Get plan limits from subscription
  const planLimits = {
    albums: subscription.maxAlbums,
    photos: subscription.maxPhotosPerAlbum * subscription.maxAlbums,
    flipbooks: subscription.maxFlipbooksPerAlbum * subscription.maxAlbums,
    storage: subscription.maxStorage * 1024 * 1024 * 1024, // Convert GB to bytes
  }

  const planName = subscription.planName

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Albums</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAlbums}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Photos</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPhotos}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatBytes(totalStorage)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between">
            <CardTitle>Plan Information</CardTitle>
            <Badge variant="outline" className="px-4 py-2 bg-transparent">
              {planName}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span>Albums</span>
                <span>
                  {totalAlbums} / {planLimits.albums}
                </span>
              </div>
              <Progress value={(totalAlbums / planLimits.albums) * 100} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>Photos</span>
                <span>
                  {totalPhotos} / {planLimits.photos}
                </span>
              </div>
              <Progress value={(totalPhotos / planLimits.photos) * 100} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>Flipbooks</span>
                <span>
                  {totalFlipbooks} / {planLimits.flipbooks}
                </span>
              </div>
              <Progress value={(totalFlipbooks / planLimits.flipbooks) * 100} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>Storage</span>
                <span>
                  {formatBytes(totalStorage)} /{" "}
                  {formatBytes(planLimits.storage)}
                </span>
              </div>
              <Progress value={(totalStorage / planLimits.storage) * 100} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
