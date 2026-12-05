import { CopyButton } from '../components/CopyButton'
import { Icon } from '../components/Icon'
import { formatCode } from '../lib/codes'
import { Diag } from '../components/Diag'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ProShareRoom, loadIceServers, peerMutual, type ChatMsg, type IncomingFile, type PeerInfo } from '../lib/room'
import { MAX_TEXT_CHARS, formatBytes, saveBlob } from '../lib/files'
import { Card } from '../components/Chrome'
import { ProgressBar, Rate } from '../components/ProgressBar'
import { deviceName, savePair } from '../lib/pairs'

type Phase = 'name' | 'connecting' | 'waiting' | 'connected' | 'declined' | 'failed'

export function Join({ roomCode }: { roomCode: string }) {
  const [phase, setPhase] = useState<Phase>('name')
  const [name, setName] = useState('')
  const [peers, setPeers] = useState<PeerInfo[]>([])
  const [files, setFiles] = useState<IncomingFile[]>([])
  const [chat, setChat] = useState<ChatMsg[]>([])
  const [text, setText] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [noHostHint, setNoHostHint] = useState(false)
  const [delivered, setDelivered] = useState(false)
  const [joinErr, setJoinErr] = useState<string | null>(null)
  useEffect(() => {
    const t = setInterval(() => setDelivered(/delivered/.test(roomRef.current?.diagnostics().stage ?? '')), 1000)
    return () => clearInterval(t)
  }, [])
  const roomRef = useRef<ProShareRoom | null>(null)
  const attempt = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const [offer, setOffer] = useState<{ secret: string; name: string; peerId: string } | null>(null)
  const [paired, setPaired] = useState(false)

  const answer = useCallback((f: IncomingFile, accept: boolean) => {
    setFiles(fs => fs.map(x => x.meta.id === f.meta.id ? { ...x, status: accept ? 'receiving' : 'declined' } : x))
    roomRef.current?.respondFile(f.peerId ?? '', f.meta.id, accept).catch(e => {
      setFiles(fs => fs.map(x => x.meta.id === f.meta.id ? { ...x, status: 'failed', error: String(e) } : x))
    })
  }, [])

  const connect = useCallback(async () => {
    const currentAttempt = ++attempt.current
    roomRef.current?.leave()
    roomRef.current = null
    timers.current.forEach(clearTimeout)
    timers.current = []
    setNotice(null)
    setJoinErr(null)
    setNoHostHint(false)
    setDelivered(false)
    const display = name.trim().slice(0, 40) || deviceName()
    setPhase('connecting')
    try {
      const ice = await loadIceServers(message => { if (attempt.current === currentAttempt) setNotice(message) })
      if (attempt.current !== currentAttempt) return
      const room = ProShareRoom.guest(roomCode, {
        onPending: () => {},
        onPeers: p => { setPeers(p); if (p.length) setPhase('connected') },
        onFileStart: f => setFiles(fs => [...fs.filter(x => x.meta.id !== f.meta.id), f]),
        onFileProgress: (id, progress, startedAt) => setFiles(fs => fs.map(x => x.meta.id === id ? { ...x, progress, startedAt } : x)),
        onFileDone: f => {
          setFiles(fs => fs.map(x => x.meta.id === f.meta.id ? f : x))
          // The protocol layer drops all content until both sides confirmed the
          // verification code. Nothing is saved automatically: the file stays in
          // memory until the user presses its download icon.
        },
        onText: m => setChat(c => [...c.slice(-99), m]),
        onPair: (payload, peer) => { if (payload.startsWith('offer:')) setOffer({ secret: payload.slice(6), name: peer.name, peerId: peer.id }) },
        onError: setNotice,
        onJoinError: msg => {
          // Same-role rejections are other guests bumping into us, not a host
          // problem. While connected, relay-level join errors are noise - the
          // host leaving is reported via onLeft instead.
          if (/same-role/i.test(msg)) return
          setJoinErr(String(msg).slice(0, 200))
          setPhase(prev => {
            if (prev === 'connected') return prev
            return /declined|deny|denied|reject/i.test(msg) ? 'declined' : 'failed'
          })
        },
        onLeft: (_id, role) => {
          if (role === 'host') setNotice('The sender closed the room. This session is over and the code no longer works.')
        },
      }, display, ice)
      roomRef.current = room
      // Host approval can take a moment; show a friendly waiting state, and
      // if nobody is hosting the code at all, say so instead of hanging quietly.
      const t = setTimeout(() => setPhase(p => (p === 'connecting' ? 'waiting' : p)), 4000)
      const t2 = setTimeout(() => { if (!/delivered/.test(room.diagnostics().stage)) setNoHostHint(true) }, 12000)
      const discoveryTimeout = setTimeout(() => {
        if (attempt.current !== currentAttempt || room.diagnostics().stage !== 'looking for the other device') return
        room.leave()
        roomRef.current = null
        setJoinErr('No connection to the sender after 60 seconds. Check that the sender still has this room open, then retry.')
        setPhase('failed')
      }, 60_000)
      timers.current = [t, t2, discoveryTimeout]
    } catch {
      if (attempt.current === currentAttempt) { setJoinErr('Could not start the connection. Try again.'); setPhase('failed') }
    }
  }, [name, roomCode])

  useEffect(() => {
    const cleanup = () => { attempt.current++; timers.current.forEach(clearTimeout); roomRef.current?.leave(); roomRef.current = null }
    window.addEventListener('pagehide', cleanup)
    return () => { window.removeEventListener('pagehide', cleanup); cleanup() }
  }, [])

  const sendText = useCallback(async () => {
    const t = text.trim()
    if (!t || !roomRef.current) return
    const msg: ChatMsg = { id: crypto.randomUUID(), from: 'me', name: 'You', text: t, ts: Date.now() }
    try { await roomRef.current.sendText(t); setChat(c => [...c.slice(-99), msg]); setText('') }
    catch { setNotice('Could not send - not connected.') }
  }, [text])

  const host = peers.find(p => p.role === 'host')

  if (phase === 'name') {
    return (
      <div className="fade-up flex flex-col gap-5 max-w-md mx-auto w-full mt-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">Join a room</h1>
          <p className="mono text-3xl text-(--color-brand2) tracking-widest my-6">{formatCode(roomCode)}</p>
          <p className="text-(--color-mut) text-sm mt-2">Let the sender know who you are. They will approve your request before you can share.</p>
        </div>
        <Card className="flex flex-col gap-3">
          <label htmlFor="guest-name" className="text-sm font-medium">Your name (shown to the sender)</label>
          <input id="guest-name" className="field" placeholder="e.g. Ujwal" value={name} maxLength={40} autoFocus
            onChange={e => setName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') connect() }} />
          <button className="btn btn-primary w-full" onClick={connect}>Request to join</button>
          <p className="text-xs text-(--color-mut)">Compare verification codes before sharing. Discovery services see connection metadata; a TURN relay may forward encrypted traffic if a direct connection is blocked.</p>
        </Card>
      </div>
    )
  }

  if (phase === 'declined' || phase === 'failed') {
    return (
      <div className="fade-up flex flex-col items-center justify-center flex-1 text-center gap-4">
        <div className="empty-icon"><Icon name="disconnected" /></div>
        <h2 className="text-2xl font-medium">{phase === 'declined' ? 'Request declined' : 'Could not connect'}</h2>
        <p className="text-(--color-mut) max-w-sm">
          {phase === 'declined'
            ? 'The host did not approve this request. Check you used the exact link they sent, and ask them to approve you.'
            : 'The connection could not be established. The cause is not known from this screen; the technical message below is what the browser library reported. You can try again, try a different network, or ask the sender to start a new room.'}
        </p>
        {phase === 'failed' && joinErr && <p className="text-xs text-(--color-mut) mono max-w-sm break-words">Reported: {joinErr}</p>}
        {notice && <p role="status" className="text-sm text-(--color-warn) max-w-md">{notice}</p>}
        {(phase === 'declined' || phase === 'failed') && <button className="btn btn-ghost" onClick={() => setPhase('name')}>Try again</button>}
      </div>
    )
  }

  if (phase === 'connecting' || phase === 'waiting') {
    return (
      <div className="fade-up flex flex-col items-center justify-center flex-1 text-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-(--color-line) border-t-(--color-brand) animate-spin" />
        <h2 className="text-xl font-medium">{delivered ? 'Waiting for the sender to approve you\u2026' : phase === 'connecting' ? 'Opening a secure channel\u2026' : 'Looking for the sender\u2026'}</h2>
        <p className="text-(--color-mut) max-w-sm text-sm">
          {noHostHint && !delivered
            ? 'Still trying to reach the sender. Check that both devices show the same room code and keep both tabs open.'
            : 'Keep this tab open. If the sender doesn\'t see your request, double-check the code with them.'}
        </p>
        <Diag get={() => roomRef.current?.diagnostics() ?? null} />
        {notice && <p role="status" className="text-sm text-(--color-warn) max-w-md">{notice}</p>}
      </div>
    )
  }

  return (
    <div className="fade-up flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">Connected to {host ? host.name : 'host'}</h1>
        {host && peerMutual(host) && (
        <p className="text-sm text-(--color-mut)">Verification code <span className="mono text-(--color-brand2)">{host.code}</span> confirmed on both sides. You can receive files and reply below.</p>
      )}
        {host && host.localConfirmed && !host.remoteConfirmed && (
        <p className="text-sm text-(--color-warn)">You confirmed the code. Nothing can be shared until the sender confirms it on their side too.</p>
      )}

      {host && !host.localConfirmed && (
        <Card className="attention-panel border-(--color-brand)">
          <div className="font-semibold text-lg mb-1">Before anything is shared</div>
          <p className="text-sm text-(--color-mut) mb-2">Compare this code with the sender's screen over a call or another chat. It is fresh for this connection, and the comparison protects against interception - if the codes differ, do not continue.</p>
          <div className="mono text-3xl font-medium tracking-[0.2em] text-(--color-brand2) mb-3">{host.code}</div>
          <button className="btn btn-ok w-full" onClick={() => {
            roomRef.current?.confirmPeer(host.id).catch(() => setNotice('Could not send confirmation - the connection may have dropped.'))
          }}>The codes match</button>
        </Card>
      )}
      </div>

      {notice && (
        <div className="card p-3 text-sm text-(--color-warn) flex justify-between items-center gap-3">
          <span>{notice}</span>
          <button className="text-(--color-mut) hover:text-white" onClick={() => setNotice(null)} aria-label="dismiss">&#10005;</button>
        </div>
      )}

      {offer && !paired && (
        <Card className="attention-panel border-(--color-brand) flex flex-col gap-2">
          <div className="font-semibold">{offer.name} wants to pair with this device</div>
          <p className="text-sm text-(--color-mut)">Pairing lets you two find each other automatically on any network. Only accept if this is your own device.</p>
          <div className="flex gap-2">
            <button className="btn btn-ok" onClick={() => { savePair(offer.name, offer.secret); roomRef.current?.sendPair(offer.peerId, 'ok').catch(() => {}); setPaired(true) }}>Pair</button>
            <button className="btn btn-ghost" onClick={() => setOffer(null)}>Not now</button>
          </div>
        </Card>
      )}
      {paired && <Card><p className="text-sm text-(--color-ok)">Paired. Open <a className="underline" href="#/devices">My devices</a> any time.</p></Card>}

      <Card>
        <div className="text-xs font-semibold text-(--color-mut)  mb-3">Incoming files</div>
        {files.length === 0 ? (
          <p className="text-sm text-(--color-mut)">Files the host sends appear here. Each one is integrity-checked (SHA-256). Nothing downloads until you press the download icon.</p>
        ) : (
          <div className="space-y-3">
            {files.map(f => (
              <div key={f.meta.id} className="text-sm space-y-1">
                <div className="flex justify-between gap-3">
                  <span className="truncate">{f.meta.name}</span>
                  {f.status === 'done' ? <span className="flex items-center gap-2 shrink-0"><span className="pill pill-ok">received &middot; verified</span>{f.data && <button type="button" className="icon-btn" aria-label={`Download ${f.meta.name}`} title="Download" onClick={() => saveBlob(f.data!, f.meta.name, f.meta.type)}><Icon name="receive" /></button>}</span>
                    : f.status === 'failed' ? <span className="pill pill-bad shrink-0">failed</span>
                    : f.status === 'declined' ? <span className="pill pill-warn shrink-0">declined</span>
                    : f.status === 'offered' ? <span className="pill pill-warn shrink-0">waiting for you</span>
                    : f.status === 'verifying' ? <span className="pill pill-warn shrink-0">verifying</span>
                    : <span className="text-(--color-mut) shrink-0">{Math.round(f.progress * 100)}%</span>}
                </div>
                {(f.status === 'receiving' || f.status === 'verifying') && <ProgressBar value={f.progress} />}
                {f.status === 'receiving' && <Rate size={f.meta.size} progress={f.progress} startedAt={f.startedAt} />}
                {f.status === 'offered' && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs text-(--color-mut) flex-1">Wants to send you this file. Nothing is received until you accept.</span>
                    <button type="button" className="btn btn-ok" onClick={() => answer(f, true)}>Accept</button>
                    <button type="button" className="btn btn-danger" onClick={() => answer(f, false)}>Decline</button>
                  </div>
                )}
                {f.error && <div className="text-xs text-(--color-bad)">{f.error}</div>}
                <div className="text-xs text-(--color-mut)">{formatBytes(f.meta.size)}</div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="text-xs font-semibold text-(--color-mut)  mb-3">Text</div>
        <div className="space-y-2 mb-3 max-h-56 overflow-y-auto">
          {chat.length === 0 && <p className="text-sm text-(--color-mut)">Messages appear as plain text only - nothing clickable or executable.</p>}
          {chat.map(m => (
            <div key={m.id} className={`text-sm rounded-xl px-3 py-2 max-w-[85%] whitespace-pre-wrap break-words ${m.name === 'You' ? 'bg-[rgba(93,166,153,.12)] ml-auto' : 'bg-(--color-panel2)'}`}>
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-xs text-(--color-mut)">{m.name}</span>
                {m.name !== 'You' && <CopyButton text={m.text} />}
              </div>
              {m.text}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="field" aria-label="Message" placeholder="Type a message" value={text} maxLength={MAX_TEXT_CHARS}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') sendText() }} />
          <button className="btn btn-primary" onClick={sendText} disabled={!text.trim() || !host || !peerMutual(host)}>Send</button>
        </div>
      </Card>
    </div>
  )
}
