import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { PrivacyPanel } from '../components/PrivacyPanel'
import { autoCode, isValidCode, normalizeCode, weakCodeWarning } from '../lib/codes'

export function Home({ pairMode = false }: { pairMode?: boolean }) {
  const [sendCode, setSendCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [sendError, setSendError] = useState('')
  const [joinError, setJoinError] = useState('')
  const startCustom = (event: FormEvent) => {
    event.preventDefault()
    const code = normalizeCode(sendCode)
    if (!isValidCode(code)) { setSendError('Enter exactly 6 digits to create your room'); return }
    location.hash = `#/host/${encodeURIComponent(code)}`
  }
  const join = (event: FormEvent) => {
    event.preventDefault()
    const code = normalizeCode(joinCode)
    if (!isValidCode(code)) { setJoinError('Enter the 6-digit code from the sender'); return }
    location.hash = `#/join/${encodeURIComponent(code)}`
  }
  const customWarning = weakCodeWarning(normalizeCode(sendCode))
  return (
    <div className="home fade-up">
      <section className="home-intro" aria-labelledby="home-title">
        <p className="eyebrow"><Icon name="lock" /> Private, peer-to-peer sharing</p>
        <h1 id="home-title">Your files.<br /><span>Straight to them.</span></h1>
        <p className="intro-copy">Open a room, share the code, and approve who joins. Files travel directly between your devices over an encrypted connection.</p>
      </section>
      <section className="device-shortcut" aria-labelledby="devices-title">
        <Icon name="devices" />
        <h2 id="devices-title">{pairMode ? 'Pair a new device' : 'Between your own devices?'}</h2>
        <p>{pairMode
          ? 'Create a room on one device and join on the other. Compare the verification codes, then choose “Remember this device”.'
          : 'Open ProShare on your laptop and phone. Find devices on the same Wi-Fi, or pair them to connect again later.'}</p>
        {!pairMode && <a className="btn btn-ghost" href="#/devices">Open My devices <Icon name="arrow" /></a>}
      </section>
      <section className="transfer-section" aria-labelledby="transfer-title">
        <div className="section-heading"><h2 id="transfer-title">{pairMode ? 'Connect your two devices' : 'Start a transfer'}</h2><p>Keep both tabs open while sharing</p></div>
        <div className="transfer-grid">
          <div className="transfer-panel">
            <div className="transfer-title"><Icon name="send" /><h3>Send files</h3></div>
            <p className="panel-copy">Create a room and share its code. You decide who gets to join.</p>
            <button className="btn btn-primary send-action" onClick={() => { location.hash = `#/host/${autoCode()}` }}>Create a room <Icon name="arrow" /></button>
            <details className="custom-code">
              <summary>Choose your own code</summary>
              <form onSubmit={startCustom}>
                <label htmlFor="send-code" className="field-label">Your room code</label>
                <div className="code-entry">
                  <input id="send-code" className="field code-input" placeholder="000 000" value={sendCode} maxLength={8} inputMode="numeric" autoComplete="off" spellCheck={false}
                    aria-invalid={!!sendError} aria-describedby={sendError ? 'send-error' : customWarning ? 'code-warning' : undefined}
                    onChange={e => { setSendCode(e.target.value); setSendError('') }} />
                  <button className="btn btn-ghost" disabled={!sendCode.trim()}>Use code</button>
                </div>
                {customWarning && <p id="code-warning" className="mt-3 text-xs text-(--color-warn)">{customWarning}</p>}
                {sendError && <p id="send-error" className="form-error" role="alert">{sendError}</p>}
              </form>
            </details>
          </div>
          <div className="transfer-panel">
            <div className="transfer-title"><Icon name="receive" /><h3>Receive files</h3></div>
            <p className="panel-copy">Have a room code? Enter it here to ask the sender to let you in.</p>
            <form onSubmit={join}>
              <label htmlFor="join-code" className="field-label">6-digit room code</label>
              <div className="code-entry">
                <input id="join-code" className="field code-input" placeholder="000 000" value={joinCode} maxLength={8} inputMode="numeric" autoComplete="off" spellCheck={false}
                  aria-invalid={!!joinError} aria-describedby={joinError ? 'join-error' : 'receive-help'}
                  onChange={e => { setJoinCode(e.target.value); setJoinError('') }} />
                <button className="btn btn-ghost" disabled={!joinCode.trim()}>Connect <Icon name="arrow" /></button>
              </div>
              {joinError && <p id="join-error" className="form-error" role="alert">{joinError}</p>}
            </form>
            <p id="receive-help" className="helper">The sender approves your request before you connect</p>
          </div>
        </div>
      </section>
      <section className="principles" aria-label="How sharing works">
        <div><h3>You approve every connection</h3><p>A room code lets someone ask to join. Compare verification codes on both devices before sharing.</p></div>
        <div><h3>Direct from device to device</h3><p>Files travel browser to browser over WebRTC, without an upload-then-download detour.</p></div>
        <div><h3>Your activity stays yours</h3><p>No analytics, cookies, or third-party scripts. Shared messages are displayed as plain text.</p></div>
      </section>
      <PrivacyPanel />
    </div>
  )
}
