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
        <p className="eyebrow">Browser to browser</p>
        <h1 id="home-title"><span className="hero-first">File sharing</span><span className="hero-second">between devices</span></h1>
        <p className="intro-copy">Share a 6-digit room code. Approve the receiver, then send.</p>
      </section>
      <section className="device-shortcut" aria-labelledby="devices-title">
        <Icon name="devices" />
        <h2 id="devices-title">{pairMode ? 'Pair a new device' : 'Your other devices'}</h2>
        <p>{pairMode
          ? 'Create a room, join on the other device, then verify and choose “Remember this device”.'
          : 'Find devices on your Wi-Fi, or pair them for another network.'}</p>
        {!pairMode && <a className="btn btn-ghost" href="#/devices">Find my devices <Icon name="arrow" /></a>}
      </section>
      <section className="transfer-section" aria-labelledby="transfer-title">
        <div className="section-heading"><h2 id="transfer-title">{pairMode ? 'Connect your two devices' : 'Start a transfer'}</h2><p>Keep both tabs open while sharing</p></div>
        <div className="transfer-grid">
          <div className="transfer-panel">
            <div className="transfer-title"><Icon name="send" /><h3>Send files</h3></div>
            <p className="panel-copy">Create a room. Share the code.</p>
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
            <p className="panel-copy">Enter the sender’s room code.</p>
            <form onSubmit={join}>
              <label htmlFor="join-code" className="field-label">6-digit room code</label>
              <div className="code-entry">
                <input id="join-code" className="field code-input" placeholder="000 000" value={joinCode} maxLength={8} inputMode="numeric" autoComplete="off" spellCheck={false}
                  aria-invalid={!!joinError} aria-describedby={joinError ? 'join-error' : 'receive-help'}
                  onChange={e => { setJoinCode(e.target.value); setJoinError('') }} />
                <button className="btn btn-ghost" disabled={!joinCode.trim()}>Join room <Icon name="arrow" /></button>
              </div>
              {joinError && <p id="join-error" className="form-error" role="alert">{joinError}</p>}
            </form>
            <p id="receive-help" className="helper">The sender approves you first</p>
          </div>
        </div>
      </section>
      <section className="principles" aria-label="How sharing works">
        <div className="principle-featured">
          <div className="verification-example" aria-label="Example: the verification code matches on both devices">
            <span>Sender <b className="mono">482 916</b></span><span className="code-match" aria-hidden="true">=</span><span>Receiver <b className="mono">482 916</b></span>
          </div>
          <h3>Check both screens</h3><p>Confirm your verification codes match before sharing.</p>
        </div>
        <div className="principle-note"><Icon name="connection" /><div><h3>Across networks</h3><p>Direct when possible. Encrypted relay when needed.</p></div></div>
        <div className="principle-note"><Icon name="receive" /><div><h3>Accept each file</h3><p>Check its name and size before receiving.</p></div></div>
      </section>
      <PrivacyPanel />
    </div>
  )
}
