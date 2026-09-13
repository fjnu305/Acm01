import { apiData } from '../../api/client'
import type { PageResult } from '../../api/types'

export { ApiError } from '../../api/client'

export interface SolutionItem {
  id: number
  userId: number
  authorName: string
  title: string
  problemSource?: string
  problemId?: string
  tags?: string
  favoriteCount: number
  viewCount: number
  createdTime: string
  favorited?: boolean
}

export interface SolutionDetail extends SolutionItem {
  content: string
  status: number
}

export interface SolutionTemplate {
  id: number
  name: string
  category: string
  content: string
}

export interface SolutionCreatePayload {
  title: string
  content: string
  problemSource?: string
  problemId?: string
  tags?: string
  status?: number
}

export interface SolutionTagStat {
  name: string
  count: number
}

export async function fetchHotSolutionTags(limit = 8): Promise<SolutionTagStat[]> {
  return apiData<SolutionTagStat[]>(`/api/solutions/tags/hot?limit=${limit}`)
}

export async function fetchSolutionCategories(): Promise<SolutionTagStat[]> {
  return apiData<SolutionTagStat[]>(`/api/solutions/tags/categories`)
}

export async function fetchFavoriteSolutions(params: {
  pageNum?: number
  pageSize?: number
} = {}): Promise<PageResult<SolutionItem>> {
  const query = new URLSearchParams()
  query.set('pageNum', String(params.pageNum ?? 1))
  query.set('pageSize', String(params.pageSize ?? 20))
  return apiData<PageResult<SolutionItem>>(`/api/solutions/favorites?${query.toString()}`)
}

export async function fetchSolutionList(params: {
  keyword?: string
  tag?: string
  pageNum?: number
  pageSize?: number
} = {}): Promise<PageResult<SolutionItem>> {
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  if (params.tag) query.set('tag', params.tag)
  query.set('pageNum', String(params.pageNum ?? 1))
  query.set('pageSize', String(params.pageSize ?? 20))
  return apiData<PageResult<SolutionItem>>(`/api/solutions?${query.toString()}`)
}

export async function fetchSolutionDetail(id: number): Promise<SolutionDetail> {
  return apiData<SolutionDetail>(`/api/solutions/${id}`)
}

export async function createSolution(payload: SolutionCreatePayload): Promise<SolutionDetail> {
  return apiData<SolutionDetail>('/api/solutions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateSolution(id: number, payload: SolutionCreatePayload): Promise<SolutionDetail> {
  return apiData<SolutionDetail>(`/api/solutions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteSolution(id: number): Promise<void> {
  await apiData<void>(`/api/solutions/${id}`, { method: 'DELETE' })
}

export async function favoriteSolution(id: number): Promise<void> {
  await apiData<void>(`/api/solutions/${id}/favorite`, { method: 'POST' })
}

export async function unfavoriteSolution(id: number): Promise<void> {
  await apiData<void>(`/api/solutions/${id}/favorite`, { method: 'DELETE' })
}

export async function fetchSolutionTemplates(category?: string): Promise<SolutionTemplate[]> {
  const query = category ? `?category=${encodeURIComponent(category)}` : ''
  return apiData<SolutionTemplate[]>(`/api/solutions/templates${query}`)
}

export { formatDateTime, type PageResult } from '../../api/types'
