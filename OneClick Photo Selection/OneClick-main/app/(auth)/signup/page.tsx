"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { signupUser, verifyPhone } from "@/lib/supabase/actions/authActions"
import useMutation from "@/hooks/useMutation"
import { Eye, EyeClosed, Loader2 } from "lucide-react"
import { PhoneInput } from "@/components/ui/phone-input"
import { OtpVerification } from "@/components/auth/OtpVerification"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export default function SignupPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [studioName, setStudioName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [role, setRole] = useState<"photographer" | "lab" | "">("")
  const [acceptedPolicies, setAcceptedPolicies] = useState(false)
  const [showOtpForm, setShowOtpForm] = useState(false)
  const [otp, setOtp] = useState("")
  const [countdown, setCountdown] = useState(0)
  const [showPassword, setShowPassword] = useState(false)

  const signupMutation = useMutation(signupUser)
  const verifyPhoneMutation = useMutation(verifyPhone)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [countdown])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!role) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a role",
      })
      return
    }

    signupMutation.mutate(
      {
        studioName,
        email,
        password,
        confirmPassword,
        role,
        phone,
        acceptedPolicies,
      },
      {
        onSuccess() {
          setShowOtpForm(true)
          setCountdown(30)
        },
      }
    )
  }

  const handleVerifyPhone = async (otpValue: string) => {
    verifyPhoneMutation.mutate(
      {
        phone,
        otp: otpValue,
        type: "sms",
      },
      {
        onSuccess: async (data) => {
          if (data.dashboardPath) {
            router.push(data.dashboardPath)
          }
        },
      }
    )
  }

  const handleResendOtp = () => {
    if (!role) {
      return
    }
    signupMutation.mutate(
      {
        studioName,
        email,
        password,
        confirmPassword,
        role,
        phone,
        acceptedPolicies,
      },
      {
        onSuccess() {
          setCountdown(30)
        },
      }
    )
  }

  if (showOtpForm) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4">
        <OtpVerification
          otp={otp}
          onOtpChange={setOtp}
          onVerify={handleVerifyPhone}
          isLoading={verifyPhoneMutation.isPending}
          title="Verify Your Phone Number"
          description="Please enter the verification code sent to your phone number"
          maxLength={6}
          buttonText="Verify Phone Number"
          loadingText="Verifying..."
          disabled={
            verifyPhoneMutation.isPending || verifyPhoneMutation.isSuccess
          }
        />
        <div className="flex flex-col items-center space-y-2 text-sm text-muted-foreground">
          <p>Didn&apos;t receive the code? You can:</p>
          <div className="flex items-center gap-2">
            <Button
              variant="link"
              className="h-auto p-0"
              onClick={() => {
                setShowOtpForm(false)
                setOtp("")
              }}
            >
              Edit your number
            </Button>
            <span>or</span>
            <Button
              variant="link"
              className="h-auto p-0"
              disabled={
                signupMutation.isPending ||
                verifyPhoneMutation.isPending ||
                verifyPhoneMutation.isSuccess ||
                countdown > 0
              }
              onClick={handleResendOtp}
            >
              {signupMutation.isPending
                ? "Sending..."
                : countdown > 0
                  ? `Resend (${countdown}s)`
                  : "Resend code"}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          Sign Up
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              id="studioName"
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              placeholder="Studio Name"
              required
            />
          </div>
          <div>
            <Select
              value={role}
              onValueChange={(value: "photographer" | "lab") => setRole(value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your role (Photographer/Lab)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="photographer">Photographer</SelectItem>
                <SelectItem value="lab">Lab</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
          </div>
          <div>
            <PhoneInput
              id="phone"
              value={phone}
              onChange={(value) => setPhone(value)}
              placeholder="Phone (Whatsapp)"
              required
            />
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeClosed className="h-4 w-4" />
              )}
              <span className="sr-only">
                {showPassword ? "Hide password" : "Show password"}
              </span>
            </Button>
          </div>
          <div>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              required
            />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="policies"
              checked={acceptedPolicies}
              onCheckedChange={(checked) =>
                setAcceptedPolicies(checked as boolean)
              }
            />
            <label
              htmlFor="policies"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              I accept the{" "}
              <Link
                href="/tnc"
                className="text-blue-600 hover:underline"
                target="_blank"
              >
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                className="text-blue-600 hover:underline"
                target="_blank"
              >
                Privacy Policy
              </Link>
            </label>
          </div>
          <Button
            className="w-full"
            type="submit"
            disabled={signupMutation.isPending}
          >
            {signupMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Signing up...
              </>
            ) : (
              "Sign Up"
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter>
        <p className="w-full text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            Log in
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
