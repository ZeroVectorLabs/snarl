# Draw & Pass

Serve this folder as static files. Open the game on a shared screen and select **Host on shared screen**. Each of 3–8 players opens the same address on a phone and enters the code and a name. Copy invite includes the room code. Keep the host tab open throughout.

Start when everyone has joined. Everyone draws simultaneously, then describes the previous player's picture. Each turn passes just the newest contribution to the next phone. After everyone contributes once per chain, advance through the stories on the shared screen. A player leaving during play returns the room to the lobby.

The host keeps the round in memory. The bundled PeerJS client uses its default public signaling and ICE services. Internet access is required and restrictive networks may prevent connections. Share the code only with your group.

## Local verification

With Playwright resolvable by Node and Google Chrome installed, run `node ink-relay/test.cjs` from the parent folder. It serves the files on loopback, uses four isolated browser contexts and real PeerJS connections, and checks the three complete chains and return to lobby.
