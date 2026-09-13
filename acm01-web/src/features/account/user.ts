import { ApiError, apiData, getToken } from '../../api/client'
import type { CfRatingChange } from './auth'

export interface PublicProfile {
  userId: number
  username: string
  nickname?: string
  avatar?: string
  school?: string
  bio?: string
  cfHandle?: string
  cfRating?: number
  solvedCount?: number
  isSelf?: boolean
  friendStatus?: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'FRIENDS' | null
  official?: boolean
  following?: boolean
  cfRatingHistory?: CfRatingChange[]
}

export async function fetchPublicProfile(userId: number): Promise<PublicProfile> {
  return apiData<PublicProfile>(`/api/users/${userId}/profile`)
}

export interface UserSearchItem {
  userId: number
  username: string
  nickname?: string
  avatar?: string
  school?: string
  friendStatus: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'FRIENDS' | string
  official?: boolean
}

export async function searchUsers(keyword: string, limit = 20): Promise<UserSearchItem[]> {
  if (!getToken()) {
    throw new ApiError(401, 'Unauthorized')
  }
  const query = new URLSearchParams({ q: keyword, limit: String(limit) })
  return apiData<UserSearchItem[]>(`/api/users/search?${query.toString()}`)
}

export function friendRelationLabel(
  status: string | undefined,
  official?: boolean,
): string {
  if (official) return '官方'
  switch (status) {
    case 'FRIENDS':
      return '好友'
    case 'PENDING_SENT':
      return '已申请'
    case 'PENDING_RECEIVED':
      return '待通过'
    default:
      return '非好友'
  }
}
