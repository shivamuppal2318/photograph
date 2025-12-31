"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Loader2 } from "lucide-react"

interface OtpVerificationProps {
  onVerify: (otp: string) => void
  otp: string
  onOtpChange: (otp: string) => void
  isLoading?: boolean
  title?: string
  description?: string
  maxLength?: number
  buttonText?: string
  loadingText?: string
  disabled?: boolean
}

export function OtpVerification({
  onVerify,
  otp,
  onOtpChange,
  isLoading = false,
  title = "Enter Verification Code",
  description = "Please enter the verification code",
  maxLength = 6,
  buttonText = "Verify",
  loadingText = "Verifying...",
  disabled = false,
}: OtpVerificationProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onVerify(otp)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-center">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col space-y-4 items-center">
            <p className="text-sm text-muted-foreground text-center">
              {description}
            </p>
            <InputOTP value={otp} onChange={onOtpChange} maxLength={maxLength}>
              <InputOTPGroup>
                {[...Array(maxLength)].map((_, i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <Button type="submit" className="w-full" disabled={disabled}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {loadingText}
                </>
              ) : (
                buttonText
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
