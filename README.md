<a href="https://proshare-alpha.vercel.app/"><img src="./public/proshare-mark.svg" width="56" height="56" alt="Open ProShare"></a>

# ProShare

Send files or text between two browser tabs. Open a room on your laptop, join from your phone, and keep both tabs open until the transfer finishes. The devices can be on different networks.

[Open ProShare](https://proshare-alpha.vercel.app/)

## Send a file

1. On the sender's device, select **Create a room**. Share the six-digit room code, send the invite link, or let the receiver scan the QR code.
2. On the other device, open the invite or enter the code and select **Join room**. Request to join, then approve the request on the sender's screen.
3. Compare the **verification code** on both screens. If you're sharing with someone elsewhere, read it back over a trusted call. Confirm the match on both devices.
4. Choose a file and send it. The receiver sees its name and size, accepts the transfer, and can download it once the integrity check passes.

For devices you use regularly, select **Remember this device** after verification. The pairing stays in those browsers and is available under **My devices**. Clearing site data removes the pairing from that browser.

## How the connection works

Public MQTT brokers help the browsers find each other. Files and messages travel over an encrypted WebRTC connection. When a direct connection fails, a TURN relay can forward the encrypted traffic. Discovery and relay services can see connection metadata such as IP addresses and timing.

Anyone with the room code can ask to join. Approval and the separate verification code let you check who is on the other end before sharing. Each session uses fresh encryption keys, and the receiver checks each completed file against the sender's SHA-256 hash. The encryption implementation has not been independently audited.

The per-file limit is **1 GiB**. Received files stay in browser memory until you save them, so the practical limit can be lower on a phone.

## Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create a static site in `dist/`, or `node --import tsx --test tests/*.test.mts` to run the tests.

If you're hosting your own copy, serve it over HTTPS and configure TURN for devices on restrictive networks. Set `VITE_TURN_CREDENTIALS_URL` to an endpoint you provide that returns short-lived credentials as an array of `RTCIceServer` objects. Keep the provider's management key on the server. The existing Metered browser-key option is documented in [.env.example](./.env.example). Rebuild after changing these settings.

[MIT license](./LICENSE)
