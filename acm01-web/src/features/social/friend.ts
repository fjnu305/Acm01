import { apiData } from '../../api/client'

export interface FriendItem {
  userId: number
  username: string
  nickname?: string
  avatar?: string
  school?: string
  cfRating?: number
  friendsSince: string
  official?: boolean
}

export interface FriendRequestItem {
  id: number
  requesterId: number
  requesterName: string
  requesterAvatar?: string
  addresseeId: number
  addresseeName: string
  addresseeAvatar?: string
  message?: string
  status: number
  createdTime: string
}

export async function fetchFriends(): Promise<FriendItem[]> {
  return apiData<FriendItem[]>('/api/friends')
}

export async function fetchIncomingFriendRequests(): Promise<FriendRequestItem[]> {
  return apiData<FriendRequestItem[]>('/api/friends/requests/incoming')
}

export async function fetchOutgoingFriendRequests(): Promise<FriendRequestItem[]> {
  return apiData<FriendRequestItem[]>('/api/friends/requests/outgoing')
}

export async function sendFriendRequest(targetUserId: number, message?: string): Promise<FriendRequestItem> {
  return apiData<FriendRequestItem>('/api/friends/requests', {
    method: 'POST',
    body: JSON.stringify({ targetUserId, message }),
  })
}

export async function acceptFriendRequest(requestId: number): Promise<void> {
  await apiData<void>(`/api/friends/requests/${requestId}/accept`, { method: 'POST' })
}

export async function rejectFriendRequest(requestId: number): Promise<void> {
  await apiData<void>(`/api/friends/requests/${requestId}/reject`, { method: 'POST' })
}

export async function cancelFriendRequest(requestId: number): Promise<void> {
  await apiData<void>(`/api/friends/requests/${requestId}`, { method: 'DELETE' })
}

export async function removeFriend(userId: number): Promise<void> {
  await apiData<void>(`/api/friends/${userId}`, { method: 'DELETE' })
}
