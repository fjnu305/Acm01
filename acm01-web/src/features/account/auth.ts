import {
  ApiError,
  apiData,
  apiUpload,
  clearToken,
  getToken,
  setToken,
  type Result,
} from '../../api/client'

export type { Result }
export { ApiError, clearToken, getToken, setToken }

export interface CfRatingChange {
  contestId: number
  contestName: string
  rank?: number
  oldRating: number
  newRating: number
  ratedAt: string
}

export interface UserInfo {
  userId: number
  username: string
  nickname: string
  email?: string
  avatar?: string
  school?: string
  bio?: string
  cfHandle?: string
  cfRating?: number
  solvedCount?: number
  acCount?: number
  contestCount?: number
  roles: string[]
  ratingSnapshots?: RatingSnapshot[]
  cfRatingHistory?: CfRatingChange[]
}

export interface RatingSnapshot {
  platform: string
  rating: number
  maxRating?: number
  rank?: string
  snapshotDate: string
}

export interface AuthResponse {
  token: string
  user: UserInfo
}

export interface AdminDashboard {
  totalUsers: number
  pendingReviews: number
  todayRegistrations: number
}

export function isAdmin(user: UserInfo): boolean {
  return user.roles.includes('ADMIN')
}

export async function login(username: string, password: string, remember = true): Promise<AuthResponse> {
  const data = await apiData<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  setToken(data.token, remember)
  return data
}

export async function register(payload: {
  username: string
  password: string
  nickname?: string
  email?: string
}): Promise<AuthResponse> {
  const data = await apiData<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  setToken(data.token, true)
  return data
}

export async function fetchCurrentUser(): Promise<UserInfo> {
  return apiData<UserInfo>('/api/user/me', { method: 'GET' })
}

export async function updateProfile(payload: {
  nickname?: string
  email?: string
  school?: string
  bio?: string
}): Promise<UserInfo> {
  return apiData<UserInfo>('/api/user/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

const AVATAR_MAX_BYTES = 2 * 1024 * 1024
const AVATAR_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export function validateAvatarFile(file: File): string | null {
  if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
    return '仅支持 JPG、PNG、WEBP、GIF 格式'
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return '图片不能超过 2MB'
  }
  return null
}

export async function uploadAvatar(file: File): Promise<UserInfo> {
  const validationError = validateAvatarFile(file)
  if (validationError) {
    throw new ApiError(400, validationError)
  }

  const formData = new FormData()
  formData.append('file', file)
  return apiUpload<UserInfo>('/api/user/avatar', formData)
}

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  return apiData<AdminDashboard>('/api/admin/dashboard', { method: 'GET' })
}
