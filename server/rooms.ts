import type { AvatarId, GameState, LobbySeat, RoomInfo } from '../shared/types.ts';
import { createInitialGameState } from '../shared/engine.ts';

export const BOT_ROSTER: Array<{ name: string; avatar: AvatarId }> = [
  { name: 'Bramble the Fox', avatar: 'ranger' },
  { name: 'Rowan the Owl', avatar: 'mage' },
  { name: 'Thistle the Badger', avatar: 'knight' },
  { name: 'Fern the Stag', avatar: 'druid' },
];

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface RoomRecord {
  code: string;
  hostId: string;
  seats: LobbySeat[];
  /** Maps playerId (sessionId or bot id) -> active socketId */
  socketsByPlayerId: Map<string, string>;
  game: GameState | null;
  botTimer: ReturnType<typeof setTimeout> | null;
  lastActivity: number;
}

export class RoomManager {
  private rooms = new Map<string, RoomRecord>();
  private socketToRoom = new Map<string, { code: string; playerId: string }>();
  private botCounter = 1;

  generateCode(): string {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      let code = '';
      for (let i = 0; i < 6; i += 1) {
        code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return `DW${Date.now().toString(36).slice(-4).toUpperCase()}`;
  }

  getRoom(code: string): RoomRecord | undefined {
    return this.rooms.get(code.trim().toUpperCase());
  }

  getRoomBySocket(socketId: string): { room: RoomRecord; playerId: string } | undefined {
    const entry = this.socketToRoom.get(socketId);
    if (!entry) return undefined;
    const room = this.rooms.get(entry.code);
    if (!room) {
      this.socketToRoom.delete(socketId);
      return undefined;
    }
    return { room, playerId: entry.playerId };
  }

  toRoomInfo(room: RoomRecord): RoomInfo {
    const phase = room.game ? room.game.phase : 'lobby';
    return {
      code: room.code,
      phase,
      hostId: room.hostId,
      seats: room.seats.map((s) => ({ ...s })),
      maxPlayers: 4,
    };
  }

  createRoom(
    socketId: string,
    sessionId: string,
    playerName: string,
    avatar: AvatarId,
    quickBotCount = 0
  ): RoomRecord {
    this.detachSocket(socketId);
    const code = this.generateCode();
    const cleanName = playerName.trim().slice(0, 20) || 'Adventurer';

    const hostSeat: LobbySeat = {
      id: sessionId,
      name: cleanName,
      avatar,
      isBot: false,
      isHost: true,
      connected: true,
    };

    const room: RoomRecord = {
      code,
      hostId: sessionId,
      seats: [hostSeat],
      socketsByPlayerId: new Map([[sessionId, socketId]]),
      game: null,
      botTimer: null,
      lastActivity: Date.now(),
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { code, playerId: sessionId });

    const botsToAdd = Math.max(0, Math.min(3, quickBotCount));
    for (let i = 0; i < botsToAdd; i += 1) {
      this.addBot(room);
    }

    return room;
  }

  joinRoom(
    code: string,
    socketId: string,
    sessionId: string,
    playerName: string,
    avatar: AvatarId
  ): { room?: RoomRecord; error?: string } {
    const room = this.getRoom(code);
    if (!room) return { error: `No table found for code "${code.toUpperCase()}".` };

    // Reconnect if session is already seated in this room
    const existing = room.seats.find((s) => s.id === sessionId && !s.isBot);
    if (existing) {
      return this.rebindSocket(room, existing, socketId);
    }

    if (room.game && room.game.phase !== 'ended') {
      return { error: 'That game has already begun!' };
    }
    if (room.seats.length >= 4) {
      return { error: 'This table is already full (4/4 players).' };
    }

    this.detachSocket(socketId);
    const cleanName = playerName.trim().slice(0, 20) || 'Adventurer';
    const seat: LobbySeat = {
      id: sessionId,
      name: cleanName,
      avatar,
      isBot: false,
      isHost: false,
      connected: true,
    };
    room.seats.push(seat);
    room.socketsByPlayerId.set(sessionId, socketId);
    this.socketToRoom.set(socketId, { code: room.code, playerId: sessionId });
    room.lastActivity = Date.now();
    return { room };
  }

  rejoinRoom(
    code: string,
    socketId: string,
    sessionId: string
  ): { room?: RoomRecord; error?: string } {
    const room = this.getRoom(code);
    if (!room) return { error: 'Room expired or not found.' };
    const existing = room.seats.find((s) => s.id === sessionId && !s.isBot);
    if (!existing) return { error: 'Your seat is no longer at this table.' };
    return this.rebindSocket(room, existing, socketId);
  }

  private rebindSocket(
    room: RoomRecord,
    seat: LobbySeat,
    socketId: string
  ): { room: RoomRecord } {
    const oldSocket = room.socketsByPlayerId.get(seat.id);
    if (oldSocket && oldSocket !== socketId) {
      this.socketToRoom.delete(oldSocket);
    }
    this.detachSocket(socketId);
    seat.connected = true;
    if (room.game) {
      const gp = room.game.players.find((p) => p.id === seat.id);
      if (gp) gp.connected = true;
    }
    room.socketsByPlayerId.set(seat.id, socketId);
    this.socketToRoom.set(socketId, { code: room.code, playerId: seat.id });
    room.lastActivity = Date.now();
    return { room };
  }

  addBot(room: RoomRecord): LobbySeat | null {
    if (room.seats.length >= 4) return null;
    const usedNames = new Set(room.seats.map((s) => s.name));
    const template =
      BOT_ROSTER.find((b) => !usedNames.has(b.name)) ??
      BOT_ROSTER[room.seats.length % BOT_ROSTER.length];
    const seat: LobbySeat = {
      id: `bot-${this.botCounter++}`,
      name: usedNames.has(template.name) ? `${template.name} II` : template.name,
      avatar: template.avatar,
      isBot: true,
      isHost: false,
      connected: true,
    };
    room.seats.push(seat);
    room.lastActivity = Date.now();
    return seat;
  }

  removeSeat(room: RoomRecord, seatId: string): boolean {
    if (room.game && room.game.phase === 'playing') return false;
    const idx = room.seats.findIndex((s) => s.id === seatId);
    if (idx === -1) return false;
    const [removed] = room.seats.splice(idx, 1);
    const sock = room.socketsByPlayerId.get(removed.id);
    if (sock) {
      this.socketToRoom.delete(sock);
      room.socketsByPlayerId.delete(removed.id);
    }
    this.ensureHost(room);
    if (!room.seats.some((s) => !s.isBot)) {
      this.deleteRoom(room.code);
    }
    room.lastActivity = Date.now();
    return true;
  }

  startGame(room: RoomRecord): void {
    if (room.seats.length < 2 || room.seats.length > 4) {
      throw new Error('Need 2 to 4 players to start.');
    }
    this.clearBotTimer(room);
    // Sync seat connected state
    for (const s of room.seats) {
      if (s.isBot) s.connected = true;
    }
    room.game = createInitialGameState(room.seats);
    room.lastActivity = Date.now();
  }

  leaveRoom(socketId: string): RoomRecord | null {
    const entry = this.getRoomBySocket(socketId);
    if (!entry) return null;
    const { room, playerId } = entry;
    this.socketToRoom.delete(socketId);
    room.socketsByPlayerId.delete(playerId);

    if (!room.game || room.game.phase === 'ended') {
      room.seats = room.seats.filter((s) => s.id !== playerId);
      this.ensureHost(room);
      if (!room.seats.some((s) => !s.isBot)) {
        this.deleteRoom(room.code);
        return null;
      }
      room.lastActivity = Date.now();
      return room;
    }

    // During active game: mark disconnected so they can rejoin seamlessly
    const seat = room.seats.find((s) => s.id === playerId);
    if (seat) seat.connected = false;
    const gp = room.game.players.find((p) => p.id === playerId);
    if (gp) gp.connected = false;
    this.ensureHost(room);
    room.lastActivity = Date.now();
    return room;
  }

  markDisconnected(socketId: string): RoomRecord | null {
    const entry = this.getRoomBySocket(socketId);
    if (!entry) return null;
    const { room, playerId } = entry;
    this.socketToRoom.delete(socketId);
    if (room.socketsByPlayerId.get(playerId) === socketId) {
      room.socketsByPlayerId.delete(playerId);
    }
    const seat = room.seats.find((s) => s.id === playerId);
    if (seat) seat.connected = false;
    if (room.game) {
      const gp = room.game.players.find((p) => p.id === playerId);
      if (gp) gp.connected = false;
    }
    room.lastActivity = Date.now();
    return room;
  }

  private detachSocket(socketId: string): void {
    const existing = this.socketToRoom.get(socketId);
    if (!existing) return;
    const room = this.rooms.get(existing.code);
    if (room && room.socketsByPlayerId.get(existing.playerId) === socketId) {
      room.socketsByPlayerId.delete(existing.playerId);
      const seat = room.seats.find((s) => s.id === existing.playerId);
      if (seat) seat.connected = false;
    }
    this.socketToRoom.delete(socketId);
  }

  private ensureHost(room: RoomRecord): void {
    const currentHost = room.seats.find((s) => s.id === room.hostId && !s.isBot);
    if (currentHost) {
      for (const s of room.seats) s.isHost = s.id === currentHost.id;
      return;
    }
    const nextHuman =
      room.seats.find((s) => !s.isBot && s.connected) ??
      room.seats.find((s) => !s.isBot);
    if (nextHuman) {
      room.hostId = nextHuman.id;
      for (const s of room.seats) s.isHost = s.id === nextHuman.id;
    }
  }

  clearBotTimer(room: RoomRecord): void {
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
  }

  deleteRoom(code: string): void {
    const room = this.rooms.get(code);
    if (!room) return;
    this.clearBotTimer(room);
    for (const sock of room.socketsByPlayerId.values()) {
      this.socketToRoom.delete(sock);
    }
    this.rooms.delete(code);
  }

  pruneStaleRooms(maxIdleMs = 1000 * 60 * 60 * 3): void {
    const now = Date.now();
    for (const [code, room] of this.rooms.entries()) {
      const anyConnected = room.seats.some((s) => !s.isBot && s.connected);
      if (!anyConnected && now - room.lastActivity > maxIdleMs) {
        this.deleteRoom(code);
      }
    }
  }

  getActiveRoomCount(): number {
    return this.rooms.size;
  }
}
