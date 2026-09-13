/** Shared HTTP client for Java `/api/*` (Result envelope). */

export interface Result<T> {
  code: number
  message: string
  data: T
}

export class ApiError extends Error {
  code: number

  constructor(code: number, message: string) {
    super(message)
    this.code = code
  }
}

const TOKEN_KEY = 'acm_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string, remember = true): void {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
  if (remember) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    sessionStorage.setItem(TOKEN_KEY, token)
  }
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

function buildHeaders(options: RequestInit, jsonBody: boolean): Headers {
  const headers = new Headers(options.headers)
  if (jsonBody && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  return headers
}

/** Full Result envelope (code/message/data). */
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<Result<T>> {
  const headers = buildHeaders(options, true)
  const response = await fetch(path, { ...options, headers })

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new ApiError(response.status, `非 JSON 响应 (${response.status})`)
  }

  const result = (await response.json()) as Result<T>
  if (result.code !== 200) {
    throw new ApiError(result.code, result.message)
  }
  return result
}

/** Convenience: return `data` only. */
export async function apiData<T>(path: string, options: RequestInit = {}): Promise<T> {
  const result = await apiRequest<T>(path, options)
  return result.data
}

/** Multipart upload that still expects Result JSON. */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const headers = buildHeaders({ body: formData }, false)
  // Let browser set multipart boundary
  headers.delete('Content-Type')

  const response = await fetch(path, {
    method: 'POST',
    headers,
    body: formData,
  })

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new ApiError(response.status, `上传失败 (${response.status})`)
  }

  const result = (await response.json()) as Result<T>
  if (result.code !== 200) {
    throw new ApiError(result.code, result.message)
  }
  return result.data
}
