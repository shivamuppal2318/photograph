export interface LoginInput {
  identifier: string // can be either email or phone
  password: string
}

export interface VerifyPhoneInput {
  phone: string
  otp: string
  type: "sms" | "phone_change"
}

// Flipbook Action Types
export interface CreateFlipbookInput {
  name: string
  albumId: string
}

export interface DeleteUserInput {
  userId: string
}
