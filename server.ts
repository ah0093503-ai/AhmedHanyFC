import crypto from 'crypto';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { ServerMatchRoomSim } from './serverMatchSim.ts';
import type {
  ClientWsMessage,
  OnlinePlayerPayload,
  ServerWsMessage,
} from './src/game/onlineProtocol.ts';
import type { OnlineGameMode } from './src/game/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ClientSlot {
  ws: WebSocket | null;
  playerToken: string;
  profile: OnlinePlayerPayload;
  side: 'home' | 'away';
  ready: boolean;
  disconnectedAt: number | null;
}

interface ActiveRoom {
  code: string;
  mode: OnlineGameMode;
  home: ClientSlot;
  away: ClientSlot | null;
  sim: ServerMatchRoomSim | null;
  interval: ReturnType<typeof setInterval> | null;
  broadcastCounter: number;
}

interface QueueEntry {
  ws: WebSocket;
  playerToken: string;
  mode: OnlineGameMode;
  profile: OnlinePlayerPayload;
}

const rooms = new Map<string, ActiveRoom>();
const socketToRoom = new Map<WebSocket, { roomCode: string; side: 'home' | 'away' }>();
const quickQueues: Record<OnlineGameMode, QueueEntry[]> = {
  squad_5v5: [],
  '2v2': [],
  '1v1': [],
  penalties: [],
};

const ALLOWED_EMOTES = new Set(['😭', '😂', '🔥', '👏', '🏆', '😤', '🤯', '❤️']);

function sendMsg(ws: WebSocket | null | undefined, msg: ServerWsMessage): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(msg));
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 5; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms.has(code));
  return code;
}

function removeFromQueues(ws: WebSocket): void {
  (['squad_5v5', '2v2', '1v1', 'penalties'] as OnlineGameMode[]).forEach((m) => {
    const idx = quickQueues[m].findIndex((e) => e.ws === ws);
    if (idx >= 0) quickQueues[m].splice(idx, 1);
  });
}

function cleanupRoom(code: string): void {
  const room = rooms.get(code);
  if (!room) return;
  if (room.interval) clearInterval(room.interval);
  if (room.home.ws) socketToRoom.delete(room.home.ws);
  if (room.away?.ws) socketToRoom.delete(room.away.ws);
  rooms.delete(code);
}

function startRoomSimulation(room: ActiveRoom): void {
  if (!room.away || room.sim) return;
  room.sim = new ServerMatchRoomSim(room.mode, room.home.profile, room.away.profile);

  const startBase = {
    type: 'match:start' as const,
    roomCode: room.code,
    mode: room.mode,
    homeProfile: room.home.profile,
    awayProfile: room.away.profile,
  };
  sendMsg(room.home.ws, { ...startBase, side: 'home' });
  sendMsg(room.away.ws, { ...startBase, side: 'away' });

  let lastTime = Date.now();
  room.interval = setInterval(() => {
    const now = Date.now();
    const dt = Math.min(0.05, Math.max(0.005, (now - lastTime) / 1000));
    lastTime = now;
    if (!room.sim) return;

    // Check reconnect timeout (15s)
    if (
      room.home.disconnectedAt &&
      now - room.home.disconnectedAt > 15000
    ) {
      sendMsg(room.away?.ws, {
        type: 'room:opponent_left',
        reason: 'disconnected',
        awardedWin: true,
      });
      cleanupRoom(room.code);
      return;
    }
    if (
      room.away?.disconnectedAt &&
      now - room.away.disconnectedAt > 15000
    ) {
      sendMsg(room.home.ws, {
        type: 'room:opponent_left',
        reason: 'disconnected',
        awardedWin: true,
      });
      cleanupRoom(room.code);
      return;
    }

    room.sim.step(dt);
    room.broadcastCounter += 1;
    // Broadcast at ~20 Hz (2 out of 3 ticks at 30 Hz, or every tick for snappy updates)
    const snap = room.sim.getSnapshot();
    const pkt: ServerWsMessage = { type: 'match:snapshot', snapshot: snap };
    sendMsg(room.home.ws, pkt);
    sendMsg(room.away?.ws, pkt);

    if (snap.phase === 'fulltime') {
      if (room.interval) clearInterval(room.interval);
      room.interval = null;
      setTimeout(() => cleanupRoom(room.code), 8000);
    }
  }, 33);
}

function pairTwoEntries(a: QueueEntry, b: QueueEntry, mode: OnlineGameMode): void {
  const code = generateRoomCode();
  const room: ActiveRoom = {
    code,
    mode,
    home: {
      ws: a.ws,
      playerToken: a.playerToken,
      profile: a.profile,
      side: 'home',
      ready: true,
      disconnectedAt: null,
    },
    away: {
      ws: b.ws,
      playerToken: b.playerToken,
      profile: b.profile,
      side: 'away',
      ready: true,
      disconnectedAt: null,
    },
    sim: null,
    interval: null,
    broadcastCounter: 0,
  };
  rooms.set(code, room);
  socketToRoom.set(a.ws, { roomCode: code, side: 'home' });
  socketToRoom.set(b.ws, { roomCode: code, side: 'away' });

  sendMsg(a.ws, {
    type: 'room:matched',
    roomCode: code,
    mode,
    side: 'home',
    homeProfile: a.profile,
    awayProfile: b.profile,
  });
  sendMsg(b.ws, {
    type: 'room:matched',
    roomCode: code,
    mode,
    side: 'away',
    homeProfile: a.profile,
    awayProfile: b.profile,
  });

  startRoomSimulation(room);
}

async function bootstrapServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      activeRooms: rooms.size,
      queues: {
        squad_5v5: quickQueues.squad_5v5.length,
        '2v2': quickQueues['2v2'].length,
        '1v1': quickQueues['1v1'].length,
        penalties: quickQueues.penalties.length,
      },
    });
  });

  // Real Egyptian Mobile Wallet Gateway (Paymob Accept) server routes
  const verifiedPaymobOrders = new Map<
    string,
    {
      merchantOrderId: string;
      paymobTxId: string;
      amountCents: number;
      success: boolean;
      verifiedAtMs: number;
    }
  >();

  const isPaymobConfigured = () =>
    Boolean(
      process.env.PAYMOB_API_KEY &&
        process.env.PAYMOB_API_KEY !== 'YOUR_PAYMOB_API_KEY' &&
        process.env.PAYMOB_WALLET_INTEGRATION_ID &&
        process.env.PAYMOB_WALLET_INTEGRATION_ID !== 'YOUR_PAYMOB_WALLET_INTEGRATION_ID',
    );

  app.get('/api/payments/status', (_req, res) => {
    res.json({
      paymobConfigured: isPaymobConfigured(),
      hmacConfigured: Boolean(
        process.env.PAYMOB_HMAC_SECRET &&
          process.env.PAYMOB_HMAC_SECRET !== 'YOUR_PAYMOB_HMAC_SECRET',
      ),
    });
  });

  app.post('/api/payments/paymob/wallet-init', async (req, res) => {
    if (!isPaymobConfigured()) {
      res.status(503).json({
        error: 'PAYMOB_NOT_CONFIGURED',
        message:
          'Automated Paymob mobile wallet charging is not configured yet on the server.',
      });
      return;
    }

    try {
      const body = req.body as {
        amountEgp?: unknown;
        walletPhone?: unknown;
        merchantOrderId?: unknown;
        customerName?: unknown;
        customerEmail?: unknown;
      };
      const amountEgp = Math.round(Number(body.amountEgp));
      const walletPhone = String(body.walletPhone ?? '').replace(/\s+/g, '');
      const merchantOrderId = String(body.merchantOrderId ?? '')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 60);

      if (!Number.isFinite(amountEgp) || amountEgp < 1 || amountEgp > 50000) {
        res.status(400).json({ error: 'INVALID_AMOUNT' });
        return;
      }
      if (!/^01[0125]\d{8}$/.test(walletPhone)) {
        res.status(400).json({ error: 'INVALID_EGYPTIAN_WALLET_PHONE' });
        return;
      }
      if (merchantOrderId.length < 4) {
        res.status(400).json({ error: 'INVALID_ORDER_ID' });
        return;
      }

      const amountCents = amountEgp * 100;
      const apiKey = process.env.PAYMOB_API_KEY!;
      const integrationId = Number(process.env.PAYMOB_WALLET_INTEGRATION_ID);

      // 1) Authenticate with Paymob
      const authRes = await fetch('https://accept.paymob.com/api/auth/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: apiKey }),
      });
      if (!authRes.ok) {
        res.status(502).json({ error: 'PAYMOB_AUTH_FAILED' });
        return;
      }
      const authData = (await authRes.json()) as { token?: string };
      if (!authData.token) {
        res.status(502).json({ error: 'PAYMOB_NO_TOKEN' });
        return;
      }

      // 2) Register order
      const orderRes = await fetch('https://accept.paymob.com/api/ecommerce/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth_token: authData.token,
          delivery_needed: false,
          amount_cents: amountCents,
          currency: 'EGP',
          merchant_order_id: merchantOrderId,
          items: [],
        }),
      });
      if (!orderRes.ok) {
        res.status(502).json({ error: 'PAYMOB_ORDER_FAILED' });
        return;
      }
      const orderData = (await orderRes.json()) as { id?: number };
      if (!orderData.id) {
        res.status(502).json({ error: 'PAYMOB_NO_ORDER_ID' });
        return;
      }

      // 3) Request payment key
      const fullName = String(body.customerName ?? 'AhmedHanyFC Player').trim().slice(0, 60);
      const [firstName, ...restName] = fullName.split(/\s+/);
      const lastName = restName.join(' ') || 'Player';
      const email = String(body.customerEmail ?? 'player@ahmedhanyfc.local').slice(0, 100);

      const pkRes = await fetch('https://accept.paymob.com/api/acceptance/payment_keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth_token: authData.token,
          amount_cents: amountCents,
          expiration: 3600,
          order_id: orderData.id,
          currency: 'EGP',
          integration_id: integrationId,
          billing_data: {
            apartment: 'NA',
            email,
            floor: 'NA',
            first_name: firstName || 'Player',
            street: 'NA',
            building: 'NA',
            phone_number: walletPhone,
            shipping_method: 'NA',
            postal_code: 'NA',
            city: 'Cairo',
            country: 'EG',
            last_name: lastName,
            state: 'NA',
          },
        }),
      });
      if (!pkRes.ok) {
        res.status(502).json({ error: 'PAYMOB_PAYMENT_KEY_FAILED' });
        return;
      }
      const pkData = (await pkRes.json()) as { token?: string };
      if (!pkData.token) {
        res.status(502).json({ error: 'PAYMOB_NO_PAYMENT_KEY' });
        return;
      }

      // 4) Initiate mobile wallet debit request
      const payRes = await fetch('https://accept.paymob.com/api/acceptance/payments/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: {
            identifier: walletPhone,
            subtype: 'WALLET',
          },
          payment_token: pkData.token,
        }),
      });
      const payData = (await payRes.json()) as {
        id?: number;
        redirect_url?: string;
        iframe_redirection_url?: string;
        pending?: boolean;
        success?: boolean;
        data?: { message?: string };
      };
      if (!payRes.ok) {
        res.status(502).json({
          error: 'PAYMOB_WALLET_CHARGE_FAILED',
          message: payData.data?.message || 'Wallet initiation failed',
        });
        return;
      }

      res.json({
        merchantOrderId,
        paymobOrderId: String(orderData.id),
        transactionId: payData.id ? String(payData.id) : '',
        redirectUrl: payData.redirect_url || payData.iframe_redirection_url || null,
        pending: Boolean(payData.pending),
        success: Boolean(payData.success),
      });
    } catch (err) {
      console.error('Paymob wallet-init error:', err);
      res.status(500).json({ error: 'PAYMENT_SERVER_ERROR' });
    }
  });

  app.post('/api/payments/paymob/webhook', (req, res) => {
    const hmacSecret = process.env.PAYMOB_HMAC_SECRET;
    if (!hmacSecret || hmacSecret === 'YOUR_PAYMOB_HMAC_SECRET') {
      res.status(503).json({ error: 'HMAC_NOT_CONFIGURED' });
      return;
    }

    const receivedHmac = String(req.query.hmac ?? '').toLowerCase();
    const obj = (req.body as { obj?: Record<string, unknown> })?.obj;
    if (!obj || !receivedHmac) {
      res.status(400).json({ error: 'INVALID_WEBHOOK_PAYLOAD' });
      return;
    }

    const orderObj = (obj.order as Record<string, unknown> | undefined) ?? {};
    const sourceData = (obj.source_data as Record<string, unknown> | undefined) ?? {};

    const hmacSource = [
      obj.amount_cents,
      obj.created_at,
      obj.currency,
      obj.error_occured,
      obj.has_parent_transaction,
      obj.id,
      obj.integration_id,
      obj.is_3d_secure,
      obj.is_auth,
      obj.is_capture,
      obj.is_refunded,
      obj.is_standalone_payment,
      obj.is_voided,
      orderObj.id,
      obj.owner,
      obj.pending,
      sourceData.pan,
      sourceData.sub_type,
      sourceData.type,
      obj.success,
    ]
      .map((v) => (v === undefined || v === null ? '' : String(v)))
      .join('');

    const expectedHmac = crypto
      .createHmac('sha512', hmacSecret)
      .update(hmacSource)
      .digest('hex')
      .toLowerCase();

    const receivedBuf = Buffer.from(receivedHmac, 'utf8');
    const expectedBuf = Buffer.from(expectedHmac, 'utf8');
    if (
      receivedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(receivedBuf, expectedBuf)
    ) {
      res.status(401).json({ error: 'INVALID_HMAC_SIGNATURE' });
      return;
    }

    const merchantOrderId = String(orderObj.merchant_order_id ?? '');
    if (merchantOrderId) {
      verifiedPaymobOrders.set(merchantOrderId, {
        merchantOrderId,
        paymobTxId: String(obj.id ?? ''),
        amountCents: Number(obj.amount_cents) || 0,
        success: obj.success === true && obj.pending !== true,
        verifiedAtMs: Date.now(),
      });
    }

    res.json({ received: true });
  });

  app.get('/api/payments/paymob/order-status/:orderId', (req, res) => {
    const cleanId = String(req.params.orderId ?? '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 60);
    const rec = verifiedPaymobOrders.get(cleanId);
    if (!rec) {
      res.json({ verified: false, success: false });
      return;
    }
    res.json({
      verified: true,
      success: rec.success,
      paymobTxId: rec.paymobTxId,
      amountCents: rec.amountCents,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      let msg: ClientWsMessage;
      try {
        msg = JSON.parse(String(raw)) as ClientWsMessage;
      } catch {
        return;
      }

      if (msg.type === 'ping') {
        sendMsg(ws, { type: 'pong', t: msg.t });
        return;
      }

      if (msg.type === 'match:quick_cancel') {
        removeFromQueues(ws);
        return;
      }

      if (msg.type === 'match:quick_join') {
        removeFromQueues(ws);
        const queue = quickQueues[msg.mode];
        if (!queue) return;

        // Clean any closed sockets from queue
        for (let i = queue.length - 1; i >= 0; i--) {
          if (queue[i].ws.readyState !== WebSocket.OPEN || queue[i].playerToken === msg.playerToken) {
            queue.splice(i, 1);
          }
        }

        if (queue.length > 0) {
          const opponent = queue.shift()!;
          pairTwoEntries(
            opponent,
            { ws, playerToken: msg.playerToken, mode: msg.mode, profile: msg.profile },
            msg.mode,
          );
        } else {
          queue.push({
            ws,
            playerToken: msg.playerToken,
            mode: msg.mode,
            profile: msg.profile,
          });
          sendMsg(ws, {
            type: 'queue:waiting',
            mode: msg.mode,
            queueSize: queue.length,
          });
        }
        return;
      }

      if (msg.type === 'room:create') {
        removeFromQueues(ws);
        const code = generateRoomCode();
        const room: ActiveRoom = {
          code,
          mode: msg.mode,
          home: {
            ws,
            playerToken: msg.playerToken,
            profile: msg.profile,
            side: 'home',
            ready: true,
            disconnectedAt: null,
          },
          away: null,
          sim: null,
          interval: null,
          broadcastCounter: 0,
        };
        rooms.set(code, room);
        socketToRoom.set(ws, { roomCode: code, side: 'home' });
        sendMsg(ws, { type: 'room:created', roomCode: code, mode: msg.mode });
        return;
      }

      if (msg.type === 'room:join') {
        removeFromQueues(ws);
        const cleanCode = (msg.roomCode || '').trim().toUpperCase();
        const room = rooms.get(cleanCode);
        if (!room) {
          sendMsg(ws, {
            type: 'room:error',
            code: 'ROOM_NOT_FOUND',
            message: 'Room code not found or expired.',
          });
          return;
        }

        // Handle reconnection to active room
        if (room.home.playerToken === msg.playerToken) {
          room.home.ws = ws;
          room.home.disconnectedAt = null;
          socketToRoom.set(ws, { roomCode: cleanCode, side: 'home' });
          if (room.away && room.sim) {
            sendMsg(ws, {
              type: 'match:start',
              roomCode: cleanCode,
              mode: room.mode,
              side: 'home',
              homeProfile: room.home.profile,
              awayProfile: room.away.profile,
            });
            sendMsg(ws, { type: 'match:snapshot', snapshot: room.sim.getSnapshot() });
          } else {
            sendMsg(ws, { type: 'room:created', roomCode: cleanCode, mode: room.mode });
          }
          return;
        }
        if (room.away && room.away.playerToken === msg.playerToken) {
          room.away.ws = ws;
          room.away.disconnectedAt = null;
          socketToRoom.set(ws, { roomCode: cleanCode, side: 'away' });
          if (room.sim) {
            sendMsg(ws, {
              type: 'match:start',
              roomCode: cleanCode,
              mode: room.mode,
              side: 'away',
              homeProfile: room.home.profile,
              awayProfile: room.away.profile,
            });
            sendMsg(ws, { type: 'match:snapshot', snapshot: room.sim.getSnapshot() });
          }
          return;
        }

        if (room.away) {
          sendMsg(ws, {
            type: 'room:error',
            code: 'ROOM_FULL',
            message: 'Room already has two players.',
          });
          return;
        }

        room.away = {
          ws,
          playerToken: msg.playerToken,
          profile: msg.profile,
          side: 'away',
          ready: true,
          disconnectedAt: null,
        };
        socketToRoom.set(ws, { roomCode: cleanCode, side: 'away' });
        sendMsg(room.home.ws, {
          type: 'room:matched',
          roomCode: cleanCode,
          mode: room.mode,
          side: 'home',
          homeProfile: room.home.profile,
          awayProfile: room.away.profile,
        });
        sendMsg(room.away.ws, {
          type: 'room:matched',
          roomCode: cleanCode,
          mode: room.mode,
          side: 'away',
          homeProfile: room.home.profile,
          awayProfile: room.away.profile,
        });
        startRoomSimulation(room);
        return;
      }

      if (msg.type === 'room:leave') {
        removeFromQueues(ws);
        const ref = socketToRoom.get(ws);
        if (!ref) return;
        const room = rooms.get(ref.roomCode);
        socketToRoom.delete(ws);
        if (!room) return;
        const otherWs = ref.side === 'home' ? room.away?.ws : room.home.ws;
        sendMsg(otherWs, {
          type: 'room:opponent_left',
          reason: 'left',
          awardedWin: Boolean(room.sim && room.sim.phase !== 'fulltime'),
        });
        cleanupRoom(ref.roomCode);
        return;
      }

      if (msg.type === 'input:frame') {
        const ref = socketToRoom.get(ws);
        if (!ref) return;
        const room = rooms.get(ref.roomCode);
        if (!room?.sim) return;
        room.sim.applyInput(ref.side, msg.frame);
        return;
      }

      if (msg.type === 'sub:swap') {
        const ref = socketToRoom.get(ws);
        if (!ref) return;
        const room = rooms.get(ref.roomCode);
        if (!room?.sim) return;
        room.sim.applySubstitution(ref.side, msg.starterIndex, msg.subIndex);
        return;
      }

      if (msg.type === 'emote:send') {
        if (!ALLOWED_EMOTES.has(msg.emoji)) return;
        const ref = socketToRoom.get(ws);
        if (!ref) return;
        const room = rooms.get(ref.roomCode);
        if (!room) return;
        const sender = ref.side === 'home' ? room.home : room.away;
        const pkt: ServerWsMessage = {
          type: 'match:emote',
          side: ref.side,
          senderName: sender?.profile.displayName || 'Player',
          emoji: msg.emoji,
        };
        sendMsg(room.home.ws, pkt);
        sendMsg(room.away?.ws, pkt);
      }
    });

    ws.on('close', () => {
      removeFromQueues(ws);
      const ref = socketToRoom.get(ws);
      if (!ref) return;
      socketToRoom.delete(ws);
      const room = rooms.get(ref.roomCode);
      if (!room) return;

      if (!room.sim) {
        const otherWs = ref.side === 'home' ? room.away?.ws : room.home.ws;
        sendMsg(otherWs, {
          type: 'room:opponent_left',
          reason: 'disconnected',
          awardedWin: false,
        });
        cleanupRoom(ref.roomCode);
      } else {
        const slot = ref.side === 'home' ? room.home : room.away;
        if (slot) {
          slot.ws = null;
          slot.disconnectedAt = Date.now();
        }
      }
    });
  });

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`AhmedHanyFC Server (HTTP + WS + Vite) listening on port ${port}`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
