import { Database } from "./database"

export type RequestStatus = Database["public"]["Enums"]["req_status"]

export interface OneClickLinkRequest {
  id: string
  userId: string
  oneClickId: string
  status: RequestStatus
  createdAt: string
  updatedAt: string
  userName: string
  userEmail: string
  userPhone: string
}

export interface UpdateLinkRequestInput {
  requestId: string
  status: RequestStatus
}
