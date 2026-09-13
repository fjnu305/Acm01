import { apiData } from '../../api/client'

export interface SubscriptionItem {
  id: number
  contestId: number
  contestTitle: string
  source: string
  contestStartTime: string
  remindBeforeMinutes: number
  channel: string
  status: number
  createdTime: string
}

export interface SubscribePayload {
  contestId: number
  remindBeforeMinutes: number[]
}

export const REMIND_OPTIONS = [
  { minutes: 1440, label: '赛前 24 小时' },
  { minutes: 60, label: '赛前 1 小时' },
] as const

export async function subscribeContest(payload: SubscribePayload): Promise<SubscriptionItem[]> {
  return apiData<SubscriptionItem[]>('/api/subscriptions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function cancelSubscription(id: number): Promise<void> {
  await apiData<void>(`/api/subscriptions/${id}`, { method: 'DELETE' })
}

export async function fetchMySubscriptions(): Promise<SubscriptionItem[]> {
  return apiData<SubscriptionItem[]>('/api/subscriptions/my')
}

export function remindLabel(minutes: number): string {
  if (minutes >= 1440) return '赛前 24 小时'
  if (minutes >= 60) return '赛前 1 小时'
  return `赛前 ${minutes} 分钟`
}

export function channelLabel(): string {
  return '邮件'
}


export { ApiError } from '../../api/client'

export { formatDateTime } from '../../api/types'
