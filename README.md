# ProShare

Private, browser-to-browser file and text sharing. The sender opens a room with a
6-digit or custom code; the receiver enters the code, the sender approves, and files
travel over an encrypted WebRTC channel. Direct connections are preferred; TURN can
forward encrypted traffic when a network blocks the direct route.

## How it works

- **Static site.** The app is plain HTML/JS/CSS. Hosting it only serves the page.
- **Room codes.** The sender creates a room with an auto-generated 6-digit code or a
  custom code, and shares it (or the one-tap link / QR). The receiver types the code
  to connect. Both devices stay online until the transfer finishes.
- **The code is an address, never a key.** A 6-digit code would be offline-brute-forceable
  as an encryption secret, so it is never used as one. Every pair of peers runs an
  ephemeral ECDH (P-256) exchange inside the connection handshake. The shared secret
  is bound to both peer IDs via HKDF, encrypts the handshake payloads (names,
  accept/reject) with AES-GCM, and yields the 6-digit verification code shown on
  both screens.
- **The code comparison is mandatory.** The sender cannot send files or text until
  they press "Codes match" for that peer, and the receiver cannot reply until they
  confirm. This comparison is the MITM defense: an attacker relaying between the
  two sides holds different ECDH secrets with each, producing different codes.
  WebRTC's own DTLS fingerprints are not exposed by the rendezvous library, so the
  SAS comparison is the binding check - not the DTLS layer.
- **Application-layer encryption on top of WebRTC.** Files and text move over WebRTC
  DataChannels (DTLS). Because the rendezvous library does not expose the DTLS
  fingerprints, DTLS alone cannot be checked against an active attacker who forwards
  the key exchange honestly but terminates two WebRTC legs. So every content payload -
  file metadata, every 256 KiB file chunk, every text message - is additionally
  AES-GCM sealed under the pair's ECDH session key with direction-separated keys
  (host-to-guest and guest-to-host), strictly increasing per-direction sequence
  numbers for replay/order binding, and all metadata inside the envelope. A relay or
  middlebox without the session key can only drop messages, which breaks the sequence
  and fails the transfer loudly. Standard WebCrypto primitives (ECDH P-256, HKDF-SHA256,
  AES-GCM); the composition is simple but not externally reviewed - treat it as
  unreviewed cryptography. SHA-256 per file remains as the end-to-end integrity check.
  A configured TURN relay can forward ciphertext when direct connectivity fails.
  TURN does not receive the application encryption keys.
- **Nostr relays for discovery only.** Peers find each other through public
  [Nostr](https://nostr.com) relays using [Trystero](https://github.com/dmotz/trystero)
  (MIT). Connection setup passes these relays in readable form: relays - and anyone
  who guesses a live code - can see connection metadata (IP addresses, timing, the
  room tag). File contents are end-to-end encrypted; an active attacker tampering
  with setup is detected by the mandatory code comparison. Relay log retention is
  outside this project's control.
- **Explicit approval.** Every peer that joins is held in a pre-connection handshake
  and is invisible to the session until the sender explicitly approves them. Every
  reconnection is a new handshake - approval is never carried over. Concurrent
  requests are queued, not lost.
- **Plain text only.** Received messages are rendered as text, never as HTML.
- **Integrity.** Every file is SHA-256 hashed by the sender and verified by the
  receiver before it is saved.
- **No tracking.** No analytics, cookies, or third-party scripts.

## Limits (honest ones)

- **A code grants one thing: asking to join.** Anyone who knows or guesses a live
  code can request to join and see that a room exists. The sender approves every
  person individually, and no file or message moves without approval and the
  sender actively sending it.
- **Modified clients.** Peers running a deliberately modified app in the same room
  could bypass client-side role checks - that is inherent to shared rendezvous
  without accounts. The verification code is the out-of-band check that you are
  talking to the person you expect.
- **End session ends your room - it does not retire the code globally.** Closing
  the sender's tab or pressing End session removes the only approving party:
  connecting with that code then fails. A code itself cannot be revoked; treat
  sender-chosen codes as single-session secrets.
- **Code collisions are detected, not prevented.** Two senders opening the same
  code at once cannot be reliably serialized across distributed relays. When it
  happens, the second sender sees "code already in use"; this is best-effort, and
  auto-generated codes make collisions unlikely.
- **Short codes change the attacker model.** A 6-digit code is guessable: expect
  strangers to occasionally request to join busy codes. Approval, the mandatory
  code comparison, and the fact that guessing yields no keys keep the impact at
  "annoyance plus metadata", not content exposure - that is a deliberate usability
  tradeoff, not a proof of safety.
- Received files are held in memory before saving; very large files can strain
  low-memory devices. Per-file limit is 1 GiB.
- Without a TURN relay, connections can fail behind restrictive corporate or
  mobile networks.
- Not independently audited. Do not treat it as a guarantee of complete safety.

## Development

```sh
npm install
npm run dev     # local dev server
npm run build   # static build into dist/
npx tsx --test tests/*.test.mts   # unit tests
```


## Receiver approval and live speed

A file transfer starts with an offer: the receiver sees the file name and size and must press Accept before any data is sent. The sender sees "waiting for them to accept". Decline discards the offer. The accept/decline answer is an authenticated, sequenced control message, and chunks that arrive for an unaccepted file are dropped. While a transfer runs, both sides show progress, speed and time left. Backpressure is handled by the transport (data channel `bufferedAmount`), and every file is SHA-256 checked on arrival.

## My devices (LocalSend / PairDrop style)

Open `#/devices` on both devices.

- **Nearby:** devices behind the same router (same public IPv4) find each other with no code. The room name is a hash of that IP. Each pair must still compare a 6-digit code before anything is sent, because other people on the same network (an office, a cafe) land in the same room.
- **Paired:** pair once through the 6-digit Send/Receive flow, then press "Remember this device". Both browsers keep a random 256-bit secret in localStorage. The relay room and a handshake MAC derive from it, so only the two paired browsers connect, with no code compare, on any network.
- TURN fallback is shared by Send, Receive, and My devices. See configuration below.
- Limits: the pair secret sits in localStorage (clearing site data unpairs; XSS would expose it). Discovery uses a public IP lookup (ipify) and public Nostr relays for signalling. Not independently audited.


## Cross-network relay configuration

STUN discovers an address but cannot relay traffic through restrictive or symmetric NATs. Both browsers need working TURN credentials before the WebRTC room is created. Send, Receive, nearby discovery, and paired rooms all load the same ICE configuration.

Recommended: set `VITE_TURN_CREDENTIALS_URL=/api/turn` to your same-origin credentials service, which should return an `RTCIceServer[]` containing short-lived TURN usernames and credentials. Implement this endpoint on your hosting backend; setting the variable alone does not create it. Keep the provider management key server-side. Include UDP TURN and TCP/TLS TURN on port 443 for networks that block UDP.

The existing Metered setup is also supported: set `VITE_METERED_APP` to your Metered subdomain (a full `https://your-app.metered.live/` URL is accepted), and `VITE_METERED_KEY` to a credential-endpoint key intended for browser use. All `VITE_*` values are publicly embedded in the bundle; never use an unrestricted management key. Redeploy after changing build-time variables. See `.env.example`.

Credential requests time out after eight seconds. Missing configuration, HTTP failures, and invalid responses show a warning and preserve direct connections; they no longer silently claim relay availability. Receiving a valid credential list does not prove the relay is reachable from every network. Validate a transfer with Wi-Fi on one device and mobile data on the other, including sender approval, matching codes, receiver acceptance, and downloading the result.
