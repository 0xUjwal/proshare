export const STUN_URLS = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478']

export interface IceOptions { app?: string; key?: string; endpoint?: string }
export interface IceResult { servers: RTCIceServer[]; warning: string | null }

// Accept Metered's subdomain or a copied dashboard URL, never arbitrary hosts.
export function meteredHost(value: string): string | null {
  const app = value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').replace(/\.metered\.live$/i, '')
  return /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(app) ? `${app}.metered.live` : null
}

export function validIceServers(value: unknown): RTCIceServer[] {
  if (!Array.isArray(value)) return []
  return value.flatMap(item => {
    if (!item || typeof item !== 'object') return []
    const urls = (Array.isArray(item.urls) ? item.urls : [item.urls]).filter((url: unknown): url is string =>
      typeof url === 'string' && /^(stun|stuns|turn|turns):[^\s]+$/i.test(url))
    if (!urls.length) return []
    if (urls.some((url: string) => /^turns?:/i.test(url)) &&
      (typeof item.username !== 'string' || !item.username || typeof item.credential !== 'string' || !item.credential)) return []
    return [{ urls, ...(typeof item.username === 'string' ? { username: item.username } : {}),
      ...(typeof item.credential === 'string' ? { credential: item.credential } : {}) }]
  })
}

export async function fetchIceServers(options: IceOptions, request: typeof fetch = fetch): Promise<IceResult> {
  const servers: RTCIceServer[] = [{ urls: STUN_URLS }]
  const app = options.app?.trim()
  const key = options.key?.trim()
  const endpoint = options.endpoint?.trim()
  const fallback = (reason: string): IceResult => ({ servers, warning: `${reason} Trying a direct connection; devices on different networks may not connect.` })
  if (!endpoint && !app && !key) return fallback('Cross-network relay is not configured on this site.')
  const host = app ? meteredHost(app) : null
  if (!endpoint && (!host || !key)) return fallback('Cross-network relay configuration is incomplete or invalid.')
  // Prefer a same-origin endpoint that returns short-lived ICE credentials.
  if (endpoint && !/^\/(?!\/)/.test(endpoint) && !/^https:\/\//i.test(endpoint)) return fallback('The relay credentials URL must use HTTPS or a same-origin path.')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await request(endpoint || `https://${host}/api/v1/turn/credentials?apiKey=${encodeURIComponent(key!)}`, {
      signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    })
    if (!response.ok) return fallback(`Relay credentials could not be loaded (HTTP ${response.status}).`)
    const list = validIceServers(await response.json())
    if (!list.some(server => (Array.isArray(server.urls) ? server.urls : [server.urls]).some(url => /^turns?:/i.test(url)))) {
      return fallback('The relay service returned no usable TURN credentials.')
    }
    return { servers: [...servers, ...list], warning: null }
  } catch {
    return fallback('The relay credentials service is unreachable or timed out.')
  } finally { clearTimeout(timer) }
}
