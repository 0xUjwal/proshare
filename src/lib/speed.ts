// Transfer speed and time-remaining, from bytes moved since the transfer started.
export interface RateInfo { bytesPerSec: number; etaSec: number | null }

export function rateInfo(size: number, progress: number, startedAt: number | undefined, now = Date.now()): RateInfo | null {
  if (startedAt === undefined || progress <= 0) return null
  const elapsed = (now - startedAt) / 1000
  if (elapsed < 0.4) return null
  const done = Math.min(1, progress) * size
  const bytesPerSec = done / elapsed
  if (!isFinite(bytesPerSec) || bytesPerSec <= 0) return null
  const etaSec = progress >= 1 ? 0 : Math.ceil((size - done) / bytesPerSec)
  return { bytesPerSec, etaSec }
}

export function formatEta(sec: number): string {
  if (sec < 60) return `${Math.max(1, sec)}s left`
  if (sec < 3600) return `${Math.floor(sec / 60)}m ${sec % 60}s left`
  return `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m left`
}

export function formatRate(bps: number): string {
  const mb = bps / (1024 * 1024)
  return mb >= 1 ? `${mb.toFixed(1)} MB/s` : `${Math.max(1, Math.round(bps / 1024))} KB/s`
}
