"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CalendarDays,
  Users,
  BookOpen,
  CreditCard,
  HardDrive,
  Layers,
  Briefcase,
  ClipboardCheck,
  FileText,
  Ban,
  UserPlus,
  IndianRupee,
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { fetchDashboardStats } from "@/lib/supabase/actions/dashboardActions"
import { Loading } from "@/components/ui/loading"
import { formatBytes } from "@/lib/utils"

export default function SuperAdminDashboard() {
  const {
    data: statsResult,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      return await fetchDashboardStats()
    },
  })

  const stats = statsResult?.data

  if (isLoading || !stats) {
    return <Loading />
  }
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Super Admin Dashboard</h1>

      {!isLoading && !error && (
        <>
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Platform Overview</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card className="border-slate-200 bg-slate-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Users
                  </CardTitle>
                  <Users className="h-4 w-4 text-slate-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalUsers.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 bg-slate-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Paid Subscriptions
                  </CardTitle>
                  <CalendarDays className="h-4 w-4 text-slate-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.paidSubscriptions.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 bg-slate-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Albums
                  </CardTitle>
                  <BookOpen className="h-4 w-4 text-slate-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalAlbums.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 bg-slate-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <IndianRupee className="h-4 w-4 text-slate-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ₹{stats.revenue.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Sum of subscription amounts
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Content & Storage</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card className="border-gray-200 bg-gray-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Storage Used
                  </CardTitle>
                  <HardDrive className="h-4 w-4 text-gray-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatBytes(stats.totalStorage)}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-gray-200 bg-gray-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Photos
                  </CardTitle>
                  <Layers className="h-4 w-4 text-gray-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalPhotos.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-gray-200 bg-gray-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Selected Photos
                  </CardTitle>
                  <ClipboardCheck className="h-4 w-4 text-gray-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalSelectedPhotos.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalPhotos
                      ? (
                          (stats.totalSelectedPhotos / stats.totalPhotos) *
                          100
                        ).toFixed(1)
                      : 0}
                    % selection rate
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 bg-gray-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Flipbooks
                  </CardTitle>
                  <FileText className="h-4 w-4 text-gray-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalFlipbooks.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Users & Engagement</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
              <Card className="border-stone-200 bg-stone-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Customers
                  </CardTitle>
                  <Briefcase className="h-4 w-4 text-stone-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalCustomers.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-stone-200 bg-stone-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    User Types
                  </CardTitle>
                  <Users className="h-4 w-4 text-stone-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col text-sm">
                    <div className="flex justify-between mb-1">
                      <span>Photographers:</span>
                      <span className="font-medium">
                        {stats.usersByRole.photographers}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Labs:</span>
                      <span className="font-medium">
                        {stats.usersByRole.labs}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-stone-200 bg-stone-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Pending Requests
                  </CardTitle>
                  <UserPlus className="h-4 w-4 text-stone-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.pendingOneClickRequests}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    OneClick integration requests
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Subscription Plans</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-zinc-200 bg-zinc-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Free</CardTitle>
                  <Ban className="h-4 w-4 text-zinc-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.subscriptionsByTier.free}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalUsers
                      ? (
                          (stats.subscriptionsByTier.free / stats.totalUsers) *
                          100
                        ).toFixed(1)
                      : 0}
                    % of users
                  </p>
                </CardContent>
              </Card>
              <Card className="border-zinc-200 bg-zinc-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pro</CardTitle>
                  <CreditCard className="h-4 w-4 text-zinc-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.subscriptionsByTier.pro}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalUsers
                      ? (
                          (stats.subscriptionsByTier.pro / stats.totalUsers) *
                          100
                        ).toFixed(1)
                      : 0}
                    % of users
                  </p>
                </CardContent>
              </Card>
              <Card className="border-zinc-200 bg-zinc-50 transition-all hover:scale-[1.02] hover:shadow-md hover:bg-primary/5 hover:border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pro+</CardTitle>
                  <CreditCard className="h-4 w-4 text-zinc-500 group-hover:text-primary-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.subscriptionsByTier.proPlus}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalUsers
                      ? (
                          (stats.subscriptionsByTier.proPlus /
                            stats.totalUsers) *
                          100
                        ).toFixed(1)
                      : 0}
                    % of users
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
