import { apiData } from '../../api/client'
import type { RatingSnapshot } from './auth'

export type { RatingSnapshot }

export interface OjAccount {
  id: number
  platform: string
  handle: string
  currentRating?: number
  maxRating?: number
  rank?: string
  lastSyncAt?: string
  hasCredential: boolean
}

export async function bindCfHandle(handle: string, credential?: string): Promise<OjAccount> {
  return apiData<OjAccount>('/api/oj/accounts/cf', {
    method: 'POST',
    body: JSON.stringify({ handle, credential }),
  })
}

export async function listOjAccounts(): Promise<OjAccount[]> {
  return apiData<OjAccount[]>('/api/oj/accounts', { method: 'GET' })
}
