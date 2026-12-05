import { formatEta, formatRate, rateInfo } from '../lib/speed'

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress-track w-full" role="progressbar" aria-label="File transfer" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, Math.max(0, value)) * 100)}>
      <div className="progress-fill" style={{ transform: `scaleX(${Math.min(1, Math.max(0, value))})` }} />
    </div>
  )
}

// Live speed and time remaining under a progress bar.
export function Rate({ size, progress, startedAt }: { size: number; progress: number; startedAt?: number }) {
  const r = rateInfo(size, progress, startedAt)
  if (!r) return null
  return <div className="text-xs text-(--color-mut)">{formatRate(r.bytesPerSec)}{r.etaSec !== null && r.etaSec > 0 ? ` \u00b7 ${formatEta(r.etaSec)}` : ''}</div>
}
