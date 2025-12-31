"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  requestPasswordReset,
  verifyPhone,
  updatePassword,
} from "@/lib/supabase/actions/authActions"
import useMutation from "@/hooks/useMutation"
import { Loader2 } from "lucide-react"
import { PhoneInput } from "@/components/ui/phone-input"
import { OtpVerification } from "@/components/auth/OtpVerification"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [step, setStep] = useState<"phone" | "otp" | "password">("phone")
  const [countdown, setCountdown] = useState(0)

  const resetPasswordMutation = useMutation(requestPasswordReset)
  const verifyPhoneMutation = useMutation(verifyPhone)
  const updatePasswordMutation = useMutation(updatePassword)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [countdown])

  const handlePhoneSubmit = async () => {
    resetPasswordMutation.mutate(
      { phone },
      {
        onSuccess: () => {
          setStep("otp")
          setCountdown(30)
        },
      }
    )
  }

  const handleOtpVerify = (otpValue: string) => {
    verifyPhoneMutation.mutate(
      {
        phone,
        otp: otpValue,
        type: "sms",
      },
      {
        onSuccess: () => setStep("password"),
      }
    )
  }

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    updatePasswordMutation.mutate(
      {
        password,
        confirmPassword,
      },
      {
        onSuccess: () => {
          router.push("/login")
        },
      }
    )
  }

  if (step === "phone") {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Reset Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handlePhoneSubmit} className="space-y-4">
            <div>
              <PhoneInput value={phone} onChange={setPhone} required />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={resetPasswordMutation.isPending}
            >
              {resetPasswordMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Sending OTP...
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <div className="w-full text-center">
            <Button variant="link" asChild>
              <Link href="/login">Back to Login</Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    )
  }

  if (step === "otp") {
    return (
      <div className="w-full">
        <OtpVerification
          otp={otp}
          onOtpChange={setOtp}
          onVerify={handleOtpVerify}
          isLoading={verifyPhoneMutation.isPending}
          title="Verify OTP"
          description="We've sent a verification code to your phone number."
          buttonText="Verify OTP"
          loadingText="Verifying..."
          disabled={verifyPhoneMutation.isPending}
        />
        <div className="mt-4 text-center">
          <p className="text-center text-sm text-muted-foreground">
            {"Didn't receive the code? "}
            <Button
              onClick={handlePhoneSubmit}
              variant="link"
              className="p-0"
              disabled={countdown > 0}
            >
              {countdown > 0 ? `Resend (${countdown}s)` : "Resend"}
            </Button>
          </p>
          <Button variant="link" asChild className="mt-2">
            <Link href="/login">Back to Login</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          Set New Password
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your new password"
              required
              minLength={8}
            />
          </div>
          <div>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your new password"
              required
              minLength={8}
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={updatePasswordMutation.isPending}
          >
            {updatePasswordMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Updating Password...
              </>
            ) : (
              "Update Password"
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter>
        <div className="w-full text-center">
          <Button variant="link" asChild>
            <Link href="/login">Back to Login</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
