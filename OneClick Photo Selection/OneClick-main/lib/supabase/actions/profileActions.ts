import { createClient } from "@/lib/supabase/client"
import { updateProfileSchema, updatePhoneSchema } from "@/lib/validations/user"
import type {
  UpdateProfileInput,
  UpdatePhoneInput,
} from "@/lib/validations/user"
import { Profile } from "@/app/types/profiles"

export async function updateProfile(updates: UpdateProfileInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = updateProfileSchema.safeParse(updates)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    // Update user metadata (without phone)
    const { error: updateError } = await client.auth.updateUser({
      data: {
        display_name: validatedData.displayName,
        email: validatedData.email,
      },
    })

    if (updateError) throw updateError

    return {
      success: true,
      message: "Profile updated successfully",
    }
  } catch (error) {
    console.error("Error updating profile:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update profile",
    }
  }
}

export async function updatePhone(updates: UpdatePhoneInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = updatePhoneSchema.safeParse(updates)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    // Request phone change OTP
    const { error: updateError } = await client.auth.updateUser({
      phone: validatedData.phone,
    })

    if (updateError) throw updateError

    return {
      success: true,
      message: "Verification code sent to your new phone number",
    }
  } catch (error) {
    console.error("Error updating phone:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update phone number",
    }
  }
}

export async function fetchUserProfile() {
  try {
    const client = createClient()
    const {
      data: { session },
    } = await client.auth.getSession()
    if (!session) throw new Error("No session found")

    const { data: profile, error: profilesError } = await client
      .from("profiles_view")
      .select("*")
      .eq("user_id", session.user.id)
      .single()

    if (profilesError) throw profilesError
    if (!profile) throw new Error("Profile not found")

    const userProfile: Profile = {
      userId: profile.user_id!,
      role: profile.role!,
      displayName: profile.display_name!,
      email: profile.email!,
      phone: profile.phone!,
      customersCount: profile.customers_count!,
      albumsCount: profile.albums_count!,
      photosCount: profile.photos_count!,
      flipbooksCount: profile.flipbooks_count!,
      storageUsed: profile.storage_used!,
      oneclickId: profile.oneclick_id!,
    }

    return {
      success: true,
      data: userProfile,
    }
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch user profile",
    }
  }
}

export async function fetchProfiles() {
  try {
    const client = createClient()
    const {
      data: { session },
    } = await client.auth.getSession()
    if (!session) throw new Error("No session found")

    const { data: profiles, error: profilesError } = await client
      .from("profiles_view")
      .select("*")
      .order("created_at", { ascending: false })
      .neq("role", "admin")

    if (profilesError) throw profilesError

    const userProfiles: Profile[] = profiles.map((profile) => ({
      userId: profile.user_id!,
      role: profile.role!,
      displayName: profile.display_name!,
      email: profile.email!,
      phone: profile.phone!,
      customersCount: profile.customers_count!,
      albumsCount: profile.albums_count!,
      flipbooksCount: profile.flipbooks_count!,
      photosCount: profile.photos_count!,
      storageUsed: profile.storage_used!,
      oneclickId: profile.oneclick_id!,
    }))

    return {
      success: true,
      data: userProfiles,
    }
  } catch (error) {
    console.error("Error fetching profiles:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch profiles",
    }
  }
}
