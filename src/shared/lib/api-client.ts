export class ApiError extends Error {
  status: number
  code: string

  constructor(message: string, status: number, code: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  hostToken?: string
}

export const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (options.hostToken) headers['x-host-token'] = options.hostToken

  const response = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  }).catch(() => {
    throw new ApiError('Network error', 0, 'NETWORK')
  })
  const data = await response.json().catch(() => null)

  if (!response.ok || !data) {
    const message = data?.error?.message ?? `Server error (${response.status})`
    throw new ApiError(message, response.status, data?.error?.code ?? 'SERVER_ERROR')
  }

  return data as T
}
