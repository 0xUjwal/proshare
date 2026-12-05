import type { ReactNode } from 'react'
export function Logo({ size = 32 }: { size?: number }) {
  return <div className="brand"><svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#6d5cff" /><path d="M10 22V10h6a4 4 0 0 1 0 8h-3v4z" fill="white" /></svg><span>ProShare</span></div>
}
export function Shell({ children }: { children: ReactNode }) {
  const devices = location.hash.startsWith('#/devices') || location.hash.startsWith('#/pair')
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus() }}>Skip to content</a>
      <header className="shell-width app-header">
        <a href="#/" aria-label="ProShare home"><Logo /></a>
        <nav className="app-nav" aria-label="Main navigation"><a href="#/" aria-current={!devices ? 'page' : undefined}>Share files</a><a href="#/devices" aria-current={devices ? 'page' : undefined}>My devices</a></nav>
      </header>
      <main id="main-content" tabIndex={-1} className="shell-width app-main">{children}</main>
      <footer className="shell-width app-footer">
        <p className="footer-heading">Browser to browser. No accounts. No tracking.</p>
        <p>Files and text move directly between browsers. Nothing you send is stored on a server.</p>
        <p className="mt-2">Discovery relays can see connection metadata, including IP addresses and timing; their log retention is outside our control. Compare verification codes over a trusted channel before sharing. This experimental implementation has not been independently audited.</p>
      </footer>
    </div>
  )
}
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-5 sm:p-6 ${className}`}>{children}</div>
}
