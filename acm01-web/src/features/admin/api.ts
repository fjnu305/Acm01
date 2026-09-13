import { apiData } from '../../api/client'
import type { PageResult } from '../../api/types'

export interface AdminUserItem {
  id: number
  username: string
  nickname?: string
  email?: string
  status: number
  roles: string[]
  createdTime?: string
  lastLoginTime?: string
}

export async function fetchAdminUsers(params: {
  keyword?: string
  pageNum?: number
  pageSize?: number
} = {}): Promise<PageResult<AdminUserItem>> {
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  query.set('pageNum', String(params.pageNum ?? 1))
  query.set('pageSize', String(params.pageSize ?? 20))
  return apiData<PageResult<AdminUserItem>>(`/api/admin/users?${query.toString()}`)
}

export async function updateUserStatus(userId: number, status: number): Promise<void> {
  await apiData<void>(`/api/admin/users/${userId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

export async function updateUserRoles(userId: number, roles: string[]): Promise<void> {
  await apiData<void>(`/api/admin/users/${userId}/roles`, {
    method: 'PUT',
    body: JSON.stringify({ roles }),
  })
}
