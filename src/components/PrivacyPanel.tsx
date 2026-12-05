import { Icon } from './Icon'
export function PrivacyPanel() {
  return (
    <details className="privacy-panel">
      <summary><Icon name="shield" /> Privacy and connection details</summary>
      <ul className="mt-4 space-y-3 text-(--color-mut) leading-relaxed list-disc pl-5">
        <li><strong className="text-white">Encrypted transfers.</strong> Files and text use fresh encryption keys. TURN can forward encrypted traffic but does not receive those keys.</li>
        <li><strong className="text-white">Approval and verification.</strong> A room code only lets someone request access. The sender approves, then both devices must confirm matching verification codes before sharing.</li>
        <li><strong className="text-white">Connection metadata.</strong> Public discovery relays can see IP addresses and timing. Their log retention is outside our control.</li>
        <li><strong className="text-white">Browser storage.</strong> Pairings and your device name stay in local storage. ProShare uses no analytics, cookies, ads, or third-party scripts.</li>
        <li><strong className="text-white">Limits.</strong> Files are held in memory. Keep both tabs open. Restrictive networks need a working TURN relay. This implementation has not been independently audited.</li>
      </ul>
    </details>
  )
}
