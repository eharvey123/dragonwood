import { io, type Socket } from 'socket.io-client';

const SESSION_KEY = 'dragonwood_session_id';
const ROOM_KEY = 'dragonwood_room_code';
const NAME_KEY = 'dragonwood_player_name';
const AVATAR_KEY = 'dragonwood_player_avatar';

export function getOrCreateSessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `dw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return `dw-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getSavedRoomCode(): string | null {
  try {
    return localStorage.getItem(ROOM_KEY);
  } catch {
    return null;
  }
}

export function saveRoomCode(code: string | null): void {
  try {
    if (code) localStorage.setItem(ROOM_KEY, code.toUpperCase());
    else localStorage.removeItem(ROOM_KEY);
  } catch {
    // ignore
  }
}

export function getSavedProfile(): { name: string; avatar: string } {
  try {
    return {
      name: localStorage.getItem(NAME_KEY) || '',
      avatar: localStorage.getItem(AVATAR_KEY) || 'ranger',
    };
  } catch {
    return { name: '', avatar: 'ranger' };
  }
}

export function saveProfile(name: string, avatar: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
    localStorage.setItem(AVATAR_KEY, avatar);
  } catch {
    // ignore
  }
}

export function getRoomCodeFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    return code ? code.trim().toUpperCase().slice(0, 6) : null;
  } catch {
    return null;
  }
}

export function clearRoomCodeFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
  } catch {
    // ignore
  }
}

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  return socketInstance;
}
