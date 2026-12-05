import { useState } from 'react'
import { Icon } from './Icon'

// Copies received message text to the clipboard on an explicit click only.
export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } catch { /* ignore */ }
      ta.remove()
    }
    setDone(true)
    setTimeout(() => setDone(false), 1500)
  }
  return (
    <button type="button" onClick={copy} className="icon-btn" aria-label="Copy message" title={done ? 'Copied' : 'Copy'}>
      <Icon name={done ? 'check' : 'copy'} />
    </button>
  )
}
