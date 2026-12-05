import { ArrowRightIcon, CheckIcon, CopyIcon, DevicesIcon, DownloadSimpleIcon, LockKeyIcon, PlugsConnectedIcon, PlugsIcon, ShieldCheckIcon, UploadSimpleIcon } from '@phosphor-icons/react'

const icons = { send: UploadSimpleIcon, receive: DownloadSimpleIcon, devices: DevicesIcon, arrow: ArrowRightIcon, lock: LockKeyIcon, disconnected: PlugsIcon, connection: PlugsConnectedIcon, copy: CopyIcon, check: CheckIcon, shield: ShieldCheckIcon }
export function Icon({ name }: { name: keyof typeof icons }) {
  const Glyph = icons[name]
  return <Glyph className={`icon glyph-${name}`} weight={['devices', 'shield', 'receive'].includes(name) ? 'fill' : 'duotone'} aria-hidden="true" />
}
