import { LoginInput, VerifyPhoneInput } from "@/app/types/actions"
import { createClient } from "@/lib/supabase/client"
import { getUserRole, getDashboardPathByRole } from "@/lib/auth-utils"
import {
  SignupFormData,
  signupSchema,
  passwordUpdateSchema,
  PasswordUpdateInput,
  passwordResetSchema,
  PasswordResetInput,
} from "@/lib/validations/auth"

export async function loginUser(data: LoginInput) {
  try {
    const { identifier, password } = data

    const client = createClient()

    const { error } = await client.auth.signInWithPassword({
      phone: identifier,
      password,
    })

    if (error) {
      throw new Error(error.message)
    }

    const role = await getUserRole(client)
    const dashboardPath = getDashboardPathByRole(role)

    return { success: true, dashboardPath }
  } catch (error) {
    console.error("Error in loginUser:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Login failed",
    }
  }
}

export async function signupUser(data: SignupFormData) {
  try {
    const { error: validationError, data: validatedFields } =
      signupSchema.safeParse(data)

    if (validationError) {
      throw new Error(validationError.errors[0].message)
    }

    const client = createClient()

    const {
      data: { user },
      error,
    } = await client.auth.signUp({
      phone: validatedFields.phone,
      password: validatedFields.password,
      options: {
        data: {
          display_name: validatedFields.studioName,
          email: validatedFields.email,
          user_role: validatedFields.role,
        },
      },
    })

    if (error) {
      throw new Error(error.message)
    }

    if (!user) {
      throw new Error("Error signing up")
    }

    return {
      success: true,
      message: "Verification code sent to your mobile number",
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Signup failed",
    }
  }
}

export async function verifyPhone(verifyPhoneInput: VerifyPhoneInput) {
  try {
    const client = createClient()

    const { error } = await client.auth.verifyOtp({
      phone: verifyPhoneInput.phone,
      token: verifyPhoneInput.otp,
      type: verifyPhoneInput.type,
    })

    if (error) {
      throw new Error(error.message)
    }

    // Get user role and dashboard path
    const role = await getUserRole(client)
    const dashboardPath = getDashboardPathByRole(role)

    return { success: true, dashboardPath }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to verify OTP",
    }
  }
}

export async function requestPasswordReset(data: PasswordResetInput) {
  try {
    // Validate using Zod schema
    const {
      success: validationSuccess,
      error: validationError,
      data: validatedFields,
    } = passwordResetSchema.safeParse(data)

    if (!validationSuccess) {
      throw new Error(validationError.errors[0].message)
    }

    const client = createClient()

    const { error } = await client.auth.signInWithOtp({
      phone: validatedFields.phone,
    })

    if (error) {
      throw new Error("Please enter a valid phone number")
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to send reset instructions",
    }
  }
}

export async function updatePassword(data: PasswordUpdateInput) {
  try {
    const { error: validationError, data: validatedFields } =
      passwordUpdateSchema.safeParse(data)

    if (validationError) {
      throw new Error(validationError.errors[0].message)
    }

    const client = createClient()
    const { error } = await client.auth.updateUser({
      password: validatedFields.password,
    })

    if (error) {
      throw new Error(error.message)
    }

    return { success: true, message: "Password updated successfully" }
  } catch (error) {
    console.error("Error in updatePassword:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update password",
    }
  }
}

/**
 * Logs out the current user and redirects to the login page
 */
export async function logoutUser() {
  try {
    const supabase = createClient()
    await supabase.auth.signOut()
    return { success: true }
  } catch (error) {
    console.error("Error in logoutUser:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Logout failed",
    }
  }
}

/**
 * Signs in a user anonymously
 */
export async function signInAnonymously() {
  try {
    const supabase = createClient()
    const { data, error } = await supabase.auth.signInAnonymously()

    if (error || !data.user) {
      throw new Error("Anonymous sign-in failed")
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error("Error in signInAnonymously:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Anonymous sign-in failed",
    }
  }
}
