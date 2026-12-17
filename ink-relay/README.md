# Draw & Pass

Serve this folder as static files. Open the game on a shared screen and select **Host on shared screen**. Each of 3–8 players scans the QR code on a phone, enters a name and taps **Join on phone**. **Copy invite** shares the same prefilled link. Players can also open the displayed address and enter the room code manually. Use a host address the phones can reach, since localhost points back to each device. Keep the host tab open throughout.

Start when everyone has joined. Everyone draws simultaneously, then describes the previous player's picture. Each turn passes just the newest contribution to the next phone. After everyone contributes once per chain, advance through the stories on the shared screen. A player leaving during play returns the room to the lobby.

The host keeps the round in memory. The bundled PeerJS client uses its default public signaling and ICE services. Internet access is required and restrictive networks may prevent connections. Share the code only with your group.

## Local verification

With Playwright resolvable by Node and Google Chrome with QR BarcodeDetector support installed, run `node ink-relay/test.cjs` from the parent folder. It serves the files on loopback, uses four isolated browser contexts and real PeerJS connections, and decodes the QR, checks prefilled and manual joins, and verifies three complete chains and return to lobby. Set `TEST_LEVI_URL=1` to test the Levi69 invite URL using locally intercepted game requests.

The browser generates the QR locally using the bundled encoder from qrcode-terminal 0.12.0 (see `qr.LICENSE`).
