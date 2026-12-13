// Port-Wächter (Lead #034): Ein Test darf nie gegen einen fremden, veralteten Server laufen.
// Befund: tests/audio-ingame.mjs nutzte festen Port 18230; dort lief noch ein vergessener Vite-Server aus einem
// Spezialisten-Worktree → der Test prüfte unbemerkt einen alten Build (ohne chapel.mp3).
// Nutzung:  import { assertPortFree } from './tools/port-guard.mjs'; await assertPortFree(port);
import { createServer } from 'node:net';

export function assertPortFree(port, host = '127.0.0.1') {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', (err) => reject(new Error(
      `Port ${port} ist belegt (${err.code}). Ein fremder Server würde einen falschen Build testen. ` +
      `Belegenden Prozess per PID beenden (ss -ltnp | grep :${port}) oder SHIPIT_PORT setzen.`)));
    probe.listen(port, host, () => probe.close(resolve));
  });
}
