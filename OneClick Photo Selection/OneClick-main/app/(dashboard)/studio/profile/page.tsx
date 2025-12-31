"use client"

import { ProfileInformation } from "@/components/profile/ProfileInformation"
import { OneClickLinkSection } from "@/components/profile/OneClickLinkSection"
import { SubscriptionSection } from "@/components/profile/SubscriptionSection"

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <ProfileInformation />

      <SubscriptionSection />

      <OneClickLinkSection />
    </div>
  )
}
