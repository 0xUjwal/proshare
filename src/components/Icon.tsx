import type { ReactNode } from 'react'
const paths = {
  send: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
  receive: <><path d="M12 4v12m-5-5 5 5 5-5" /><path d="M4 16v4h16v-4" /></>,
  devices: <><rect x="3" y="4" width="14" height="11" rx="2" /><path d="M7 20h6m-3-5v5" /><rect x="16" y="10" width="5" height="10" rx="1" /></>,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
  disconnected: <><path d="m3 3 18 18M9 9l-3 3a4 4 0 0 0 6 6l3-3m0-6 3-3m-6 0 3-3m3 9 3-3" /></>,
} satisfies Record<string, ReactNode>
export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
