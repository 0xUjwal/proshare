import type { ReactNode } from 'react'
export function Logo({ size = 32 }: { size?: number }) {
  return <div className="brand"><svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><path d="M2 3h12l6 6v15H2z" fill="#88c5ba" /><path d="M12 9h12l6 6v15H12z" fill="#287f78" /><path d="M17 19h8m-3-3 3 3-3 3" fill="none" stroke="#ededf0" strokeWidth="2" /></svg><span>ProShare</span></div>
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
        <p className="footer-heading">Encrypted between your devices</p>
        <details className="footer-details"><summary>Connection details</summary>
          <p>TURN may forward encrypted traffic when a direct connection is blocked. Discovery relays see IP addresses and timing; their log retention is outside our control. Compare verification codes over a trusted channel. This experimental implementation has not been independently audited.</p>
        </details>
      </footer>
    </div>
  )
}
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-5 sm:p-6 ${className}`}>{children}</div>
}
