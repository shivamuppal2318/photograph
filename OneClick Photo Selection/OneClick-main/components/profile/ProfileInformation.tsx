"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { CheckIcon, PencilIcon, XIcon, KeyIcon, Loader2 } from "lucide-react"
import useMutation from "@/hooks/useMutation"
import {
  updateProfile,
  updatePhone,
  fetchUserProfile,
} from "@/lib/supabase/actions/profileActions"
import { verifyPhone } from "@/lib/supabase/actions/authActions"
import { updatePassword } from "@/lib/supabase/actions/authActions"
import { PhoneInput } from "@/components/ui/phone-input"
import { OtpVerification } from "@/components/auth/OtpVerification"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Loading } from "@/components/ui/loading"
import { UpdateProfileInput } from "@/lib/validations/user"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getInitials } from "@/lib/utils"

export function ProfileInformation() {
  const [updatedProfile, setUpdatedProfile] =
    useState<UpdateProfileInput | null>(null)
  const [updatedPhone, setUpdatedPhone] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)
  const [isPhoneVerificationOpen, setIsPhoneVerificationOpen] = useState(false)
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const queryClient = useQueryClient()
  const updateProfileMutation = useMutation(updateProfile)
  const updatePhoneMutation = useMutation(updatePhone)
  const verifyPhoneMutation = useMutation(verifyPhone)
  const updatePasswordMutation = useMutation(updatePassword)

  const { data: profileResponse, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
  })

  const profile = profileResponse?.data

  const handleEditProfile = () => {
    if (!profile) return
    setIsEditing(true)
    setUpdatedProfile({
      displayName: profile.displayName,
      email: profile.email,
    })
    setUpdatedPhone(profile.phone)
  }

  const handleProfileUpdate = () => {
    if (!updatedProfile) return
    console.log(updatedProfile)
    updateProfileMutation.mutate(
      {
        displayName: updatedProfile.displayName,
        email: updatedProfile.email,
      },
      {
        onSuccess: async () => {
          setIsEditing(false)
          setUpdatedProfile(null)
          setUpdatedPhone(null)
          await queryClient.invalidateQueries({ queryKey: ["userProfile"] })
        },
      }
    )
  }

  const handleVerifyPhone = () => {
    if (!updatedPhone) return
    verifyPhoneMutation.mutate(
      {
        phone: updatedPhone,
        otp: otp,
        type: "phone_change",
      },
      {
        onSuccess: async () => {
          setIsPhoneVerificationOpen(false)
          setOtp("")
          await await queryClient.invalidateQueries({
            queryKey: ["userProfile"],
          })
          handleProfileUpdate()
        },
      }
    )
  }

  const handleSave = () => {
    const currentPhone = profile?.phone
    const phoneChanged = updatedPhone !== currentPhone

    if (phoneChanged && updatedPhone) {
      updatePhoneMutation.mutate(
        {
          phone: updatedPhone,
        },
        {
          onSuccess: () => {
            setIsPhoneVerificationOpen(true)
            setOtp("")
          },
        }
      )
      return
    }
    handleProfileUpdate()
  }

  const handleCancel = () => {
    setUpdatedProfile(null)
    setUpdatedPhone(null)
    setIsEditing(false)
  }

  const handlePasswordChange = () => {
    updatePasswordMutation.mutate(
      {
        password: newPassword,
        confirmPassword: confirmPassword,
      },
      {
        onSuccess: () => {
          setIsPasswordDialogOpen(false)
          setNewPassword("")
          setConfirmPassword("")
        },
      }
    )
  }

  if (isProfileLoading || !profile) {
    return <Loading />
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <CardTitle>Profile</CardTitle>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPasswordDialogOpen(true)}
                className="w-full sm:w-auto"
              >
                <KeyIcon className="h-4 w-4 mr-2" />
                Change Password
              </Button>
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                    disabled={updateProfileMutation.isPending}
                    className="w-full sm:w-auto"
                  >
                    <XIcon className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleSave}
                    disabled={
                      updateProfileMutation.isPending ||
                      updatePhoneMutation.isPending
                    }
                    className="w-full sm:w-auto"
                  >
                    {updateProfileMutation.isPending ||
                    updatePhoneMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEditProfile}
                  className="w-full sm:w-auto"
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:space-x-8">
            <div className="relative">
              <Avatar className="size-24">
                <AvatarFallback className="text-2xl">
                  {getInitials(profile.displayName)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={
                      isEditing && updatedProfile
                        ? updatedProfile.displayName
                        : profile.displayName
                    }
                    onChange={(e) =>
                      setUpdatedProfile({
                        ...updatedProfile!,
                        displayName: e.target.value,
                      })
                    }
                    disabled={!isEditing}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={
                      isEditing && updatedProfile
                        ? updatedProfile.email
                        : profile.email
                    }
                    onChange={(e) =>
                      setUpdatedProfile({
                        ...updatedProfile!,
                        email: e.target.value,
                      })
                    }
                    disabled={!isEditing}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <PhoneInput
                    id="phone"
                    value={
                      isEditing && updatedPhone ? updatedPhone : profile.phone
                    }
                    onChange={(value) => setUpdatedPhone(value)}
                    disabled={!isEditing}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Password Change Dialog */}
      <Dialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              placeholder="New Password"
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              placeholder="Confirm New Password"
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setIsPasswordDialogOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePasswordChange}
              disabled={updatePasswordMutation.isPending}
              className="w-full sm:w-auto"
            >
              {updatePasswordMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Changing...
                </>
              ) : (
                "Change Password"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Phone Verification Dialog */}
      <Dialog
        open={isPhoneVerificationOpen}
        onOpenChange={setIsPhoneVerificationOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">
              Verify Your New Phone Number
            </DialogTitle>
          </DialogHeader>
          <div className="p-2">
            <OtpVerification
              otp={otp}
              onOtpChange={setOtp}
              onVerify={handleVerifyPhone}
              isLoading={verifyPhoneMutation.isPending}
              title="Verify Your New Phone Number"
              description={`Please enter the verification code sent to ${updatedPhone}`}
              maxLength={6}
              buttonText="Verify Phone Number"
              loadingText="Verifying..."
              disabled={verifyPhoneMutation.isPending}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
