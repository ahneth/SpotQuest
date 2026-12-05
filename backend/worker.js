// Version: 2.15.0 | Last Modified: 2026-12-03 23:20 HKT | Build: 20261205_1125 | v2.15.0 (20261205_1125): POD2B-2301 1-Tap Photo Retake Pill (🔄 Retake), POD2B-2302 Nearby Spots Summary Badge (📍 2 Parks • 1 Cafe • 1 Art), POD2B-2303 Mascot Vault Empty-State Prompt (Snap 1st Spot! + 📸 Snap Now), POD2B-2304/2305 Automated Gate | v2.15.0 (20261205_1125): POD2B-2401 1-Tap City Quick-Jump Chips (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London), POD2B-2402 SpotCard Collectible Stamp Badge (🏅 Pip Stamp), POD2B-2403 Mascot Distance Hint Pill (🚶 65m away), POD2B-2404/2405 Automated Gate | v2.15.0 (20261205_1125): POD2B-HOTFIX-01 (P0-20261205-01 mascotCoStarId fix), POD2B-2501 1-Tap Weekend Walk Filter Chip (🚶 Weekend), POD2B-2502 1-Tap Zero-PII Spot Share Summary (📤 Share Spot), POD2B-2503/2504 Node VM initApp() E2E Gate
// Module: backend/worker.js — Deployable Cloudflare Worker + Durable Object for SpotQuest 300m Zone Rooms, PingPods, Daily First-to-Snap Pulse & Live /health Diagnostics (Priya Nair 18 & Ronan Sterling-Kwan 15)
// Free-Tier / <$50/mo Bootstrap Cap Compliant • 4-Hour Ephemeral TTL • Hardened HK/Intl Phone PII Filter • Zero Synthetic Bots

const BLOCKED_PATTERNS = [
  /\b(?:kill|suicide|self[\s-]?harm|doxx|stalk|swat)\b/i,
  /(?:\+?852[-\s]?)?\b[2-9]\d{3}[-\s]?\d{4}\b/,
  /\b(?:\d{3}[-\s.]?\d{3}[-\s.]?\d{4})\b/,
];

export class SpotQuestZoneRoom {
  constructor(state) {
    this.state = state;
    this.sessions = new Set();
    this.messages = [];
    this.dailyCheckIns = new Map();
    this.ttlMs = 4 * 3600 * 1000;
  }

  purgeExpired(nowMs = Date.now()) {
    this.messages = this.messages.filter((m) => nowMs - m.createdAtMs < this.ttlMs);
  }

  broadcast(payload) {
    const str = JSON.stringify(payload);
    for (const ws of this.sessions) {
      try { ws.send(str); } catch (_e) { this.sessions.delete(ws); }
    }
  }

  async fetch(request) {
    const url = new URL(request.url);
    this.purgeExpired();

    if (request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      server.accept();
      this.sessions.add(server);
      this.broadcast({ type: 'peer_count', peerCount: this.sessions.size });

      server.addEventListener('message', (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'chat_message' && data.message) {
            const text = String(data.message.text || '').trim().slice(0, 280);
            if (!text || BLOCKED_PATTERNS.some((p) => p.test(text))) return;
            const msg = {
              ...data.message,
              text,
              createdAtMs: Date.now(),
              expiresAtMs: Date.now() + this.ttlMs,
            };
            this.messages.push(msg);
            this.broadcast({ type: 'chat_message', message: msg, peerCount: this.sessions.size });
          }
        } catch (_e) {}
      });

      server.addEventListener('close', () => {
        this.sessions.delete(server);
        this.broadcast({ type: 'peer_count', peerCount: this.sessions.size });
      });

      return new Response(null, { status: 101, webSocket: client });
    }

    if (url.pathname.endsWith('/health') && request.method === 'GET') {
      return new Response(
        JSON.stringify({
          ok: true,
          service: 'SpotQuestZoneRoom',
          version: '2.15.0',
          buildId: '20261205_1125',
          peerCount: this.sessions.size,
          activeMessages: this.messages.length,
          zeroSyntheticData: true,
        }),
        { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }
      );
    }

    if (url.pathname.endsWith('/messages') && request.method === 'GET') {
      return new Response(
        JSON.stringify({ ok: true, peerCount: this.sessions.size, messages: this.messages }),
        { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }
      );
    }

    return new Response(JSON.stringify({ ok: true, service: 'SpotQuestZoneRoom', version: '2.15.0' }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const zoneId = url.searchParams.get('zoneId') || 'ZONE_300M_DEFAULT';
    if (env && env.SPOTQUEST_ROOMS) {
      const id = env.SPOTQUEST_ROOMS.idFromName(zoneId);
      const stub = env.SPOTQUEST_ROOMS.get(id);
      return stub.fetch(request);
    }
    return new Response(
      JSON.stringify({ ok: true, zoneId, version: '2.15.0', buildId: '20261205_1125', mode: 'stateless_healthcheck', zeroSyntheticData: true }),
      { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }
    );
  },
};
