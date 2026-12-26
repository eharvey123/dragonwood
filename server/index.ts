import express from 'express';
import { createServer } from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import {
  actionAttemptCapture,
  actionReload,
  actionRerollDecision,
  actionResolvePendingCard,
  chooseBotAction,
  getWaitingPlayerIds,
  sanitizeGameStateForPlayer,
} from '../shared/engine.ts';
import type { AvatarId, CapturePayload } from '../shared/types.ts';
import { RoomManager, type RoomRecord } from './rooms.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT || 3100);

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: true,
    credentials: true,
  },
});

const rooms = new RoomManager();

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    rooms: rooms.getActiveRoomCount(),
    uptimeSec: Math.round(process.uptime()),
  });
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

function emitRoomState(room: RoomRecord): void {
  const roomInfo = rooms.toRoomInfo(room);
  for (const [playerId, sockId] of room.socketsByPlayerId.entries()) {
    const sock = io.sockets.sockets.get(sockId);
    if (!sock) continue;
    sock.emit('room:update', roomInfo);
    if (room.game) {
      sock.emit('game:update', sanitizeGameStateForPlayer(room.game, playerId));
    } else {
      sock.emit('game:update', null);
    }
  }
}

function emitError(socketId: string, message: string): void {
  io.to(socketId).emit('toast:error', { message });
}

function scheduleBotsIfNeeded(room: RoomRecord): void {
  if (!room.game || room.game.phase !== 'playing') {
    rooms.clearBotTimer(room);
    return;
  }
  if (room.botTimer) return;

  const waitingIds = getWaitingPlayerIds(room.game);
  const nextBotId = waitingIds.find((id) => {
    const p = room.game!.players.find((pl) => pl.id === id);
    return Boolean(p?.isBot);
  });

  if (!nextBotId) return;

  // Give slightly quicker rhythm for simultaneous discards, theatrical pace for turns
  const delay = room.game.pendingAction ? 700 : 1050;
  room.botTimer = setTimeout(() => {
    room.botTimer = null;
    if (!room.game || room.game.phase !== 'playing') return;
    try {
      const action = chooseBotAction(room.game, nextBotId);
      if (action.type === 'reload') {
        actionReload(room.game, nextBotId);
      } else if (action.type === 'capture') {
        actionAttemptCapture(room.game, nextBotId, action.payload);
      } else if (action.type === 'reroll') {
        actionRerollDecision(room.game, nextBotId, action.dieIndex);
      } else if (action.type === 'pending_card') {
        actionResolvePendingCard(room.game, nextBotId, action.cardId);
      }
      room.lastActivity = Date.now();
      emitRoomState(room);
      scheduleBotsIfNeeded(room);
    } catch (err) {
      console.error(`[bot error room=${room.code}]`, err);
    }
  }, delay);
}

io.on('connection', (socket) => {
  socket.on(
    'room:create',
    (
      payload: {
        playerName?: string;
        avatar?: AvatarId;
        sessionId?: string;
        quickBotCount?: number;
        autoStart?: boolean;
      },
      ack?: (res: { ok: boolean; code?: string; error?: string }) => void
    ) => {
      try {
        const sessionId = payload.sessionId?.trim() || socket.id;
        const avatar: AvatarId = payload.avatar || 'ranger';
        const room = rooms.createRoom(
          socket.id,
          sessionId,
          payload.playerName || 'Adventurer',
          avatar,
          payload.quickBotCount ?? 0
        );
        if (payload.autoStart && room.seats.length >= 2) {
          rooms.startGame(room);
        }
        emitRoomState(room);
        scheduleBotsIfNeeded(room);
        ack?.({ ok: true, code: room.code });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create room.';
        emitError(socket.id, message);
        ack?.({ ok: false, error: message });
      }
    }
  );

  socket.on(
    'room:join',
    (
      payload: {
        code?: string;
        playerName?: string;
        avatar?: AvatarId;
        sessionId?: string;
      },
      ack?: (res: { ok: boolean; code?: string; error?: string }) => void
    ) => {
      const code = (payload.code || '').trim().toUpperCase();
      if (!code) {
        ack?.({ ok: false, error: 'Please enter a room code.' });
        return;
      }
      const sessionId = payload.sessionId?.trim() || socket.id;
      const result = rooms.joinRoom(
        code,
        socket.id,
        sessionId,
        payload.playerName || 'Adventurer',
        payload.avatar || 'knight'
      );
      if (result.error || !result.room) {
        const msg = result.error || 'Could not join table.';
        emitError(socket.id, msg);
        ack?.({ ok: false, error: msg });
        return;
      }
      emitRoomState(result.room);
      scheduleBotsIfNeeded(result.room);
      ack?.({ ok: true, code: result.room.code });
    }
  );

  socket.on(
    'room:rejoin',
    (
      payload: { code?: string; sessionId?: string },
      ack?: (res: { ok: boolean; code?: string; error?: string }) => void
    ) => {
      const code = (payload.code || '').trim().toUpperCase();
      const sessionId = (payload.sessionId || '').trim();
      if (!code || !sessionId) {
        ack?.({ ok: false, error: 'Missing session.' });
        return;
      }
      const result = rooms.rejoinRoom(code, socket.id, sessionId);
      if (result.error || !result.room) {
        ack?.({ ok: false, error: result.error || 'Could not rejoin.' });
        return;
      }
      emitRoomState(result.room);
      scheduleBotsIfNeeded(result.room);
      ack?.({ ok: true, code: result.room.code });
    }
  );

  socket.on('room:add_bot', () => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry) return;
    const { room, playerId } = entry;
    if (room.hostId !== playerId) {
      emitError(socket.id, 'Only the host can add bots.');
      return;
    }
    if (room.game && room.game.phase === 'playing') return;
    const bot = rooms.addBot(room);
    if (!bot) {
      emitError(socket.id, 'Table is already full (4/4).');
      return;
    }
    emitRoomState(room);
  });

  socket.on('room:remove_seat', (payload: { seatId?: string }) => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry || !payload.seatId) return;
    const { room, playerId } = entry;
    if (room.hostId !== playerId && payload.seatId !== playerId) {
      emitError(socket.id, 'Only the host can remove other players.');
      return;
    }
    const removedSock = room.socketsByPlayerId.get(payload.seatId);
    if (rooms.removeSeat(room, payload.seatId)) {
      if (removedSock) {
        io.to(removedSock).emit('room:kicked');
      }
      emitRoomState(room);
    }
  });

  socket.on('room:start', () => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry) return;
    const { room, playerId } = entry;
    if (room.hostId !== playerId) {
      emitError(socket.id, 'Only the host can start the quest.');
      return;
    }
    try {
      rooms.startGame(room);
      emitRoomState(room);
      scheduleBotsIfNeeded(room);
    } catch (err) {
      emitError(socket.id, err instanceof Error ? err.message : 'Cannot start game.');
    }
  });

  socket.on('room:play_again', () => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry) return;
    const { room, playerId } = entry;
    if (room.hostId !== playerId) {
      emitError(socket.id, 'Only the host can start a new quest.');
      return;
    }
    try {
      // Rotate seat order slightly so a new adventurer goes first
      if (room.seats.length > 1) {
        const first = room.seats.shift()!;
        room.seats.push(first);
      }
      rooms.startGame(room);
      emitRoomState(room);
      scheduleBotsIfNeeded(room);
    } catch (err) {
      emitError(socket.id, err instanceof Error ? err.message : 'Cannot restart.');
    }
  });

  socket.on('room:return_lobby', () => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry) return;
    const { room, playerId } = entry;
    if (room.hostId !== playerId) return;
    rooms.clearBotTimer(room);
    room.game = null;
    emitRoomState(room);
  });

  socket.on('room:leave', () => {
    const room = rooms.leaveRoom(socket.id);
    if (room) emitRoomState(room);
  });

  socket.on('game:reload', () => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry || !entry.room.game) return;
    try {
      actionReload(entry.room.game, entry.playerId);
      entry.room.lastActivity = Date.now();
      emitRoomState(entry.room);
      scheduleBotsIfNeeded(entry.room);
    } catch (err) {
      emitError(socket.id, err instanceof Error ? err.message : 'Cannot reload.');
    }
  });

  socket.on('game:capture', (payload: CapturePayload) => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry || !entry.room.game) return;
    try {
      actionAttemptCapture(entry.room.game, entry.playerId, payload);
      entry.room.lastActivity = Date.now();
      emitRoomState(entry.room);
      scheduleBotsIfNeeded(entry.room);
    } catch (err) {
      emitError(socket.id, err instanceof Error ? err.message : 'Invalid capture attempt.');
    }
  });

  socket.on('game:reroll', (payload: { dieIndex: number | null }) => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry || !entry.room.game) return;
    try {
      actionRerollDecision(entry.room.game, entry.playerId, payload.dieIndex);
      entry.room.lastActivity = Date.now();
      emitRoomState(entry.room);
      scheduleBotsIfNeeded(entry.room);
    } catch (err) {
      emitError(socket.id, err instanceof Error ? err.message : 'Cannot reroll.');
    }
  });

  socket.on('game:pending_card', (payload: { cardId: string }) => {
    const entry = rooms.getRoomBySocket(socket.id);
    if (!entry || !entry.room.game) return;
    try {
      actionResolvePendingCard(entry.room.game, entry.playerId, payload.cardId);
      entry.room.lastActivity = Date.now();
      emitRoomState(entry.room);
      scheduleBotsIfNeeded(entry.room);
    } catch (err) {
      emitError(socket.id, err instanceof Error ? err.message : 'Invalid card selection.');
    }
  });

  socket.on('disconnect', () => {
    const room = rooms.markDisconnected(socket.id);
    if (room) emitRoomState(room);
  });
});

setInterval(() => rooms.pruneStaleRooms(), 1000 * 60 * 15).unref();

httpServer.listen(PORT, () => {
  console.log(`Dragonwood server listening on http://localhost:${PORT}`);
});
