import React, { useEffect, useRef, useState } from 'react';
import type {
  AttackType,
  AvatarId,
  ClientGameView,
  RoomInfo,
} from '../shared/types.ts';
import { ForestBackdropArt } from './art/CardArt.tsx';
import { Lobby } from './components/Lobby.tsx';
import { GameTable } from './components/GameTable.tsx';
import { RulesModal } from './components/RulesModal.tsx';
import {
  clearRoomCodeFromUrl,
  getOrCreateSessionId,
  getRoomCodeFromUrl,
  getSavedProfile,
  getSavedRoomCode,
  getSocket,
  saveProfile,
  saveRoomCode,
} from './utils/socket.ts';
import { sound } from './utils/sound.ts';

export const App: React.FC = () => {
  const sessionIdRef = useRef<string>(getOrCreateSessionId());
  const savedProfile = useRef(getSavedProfile());
  const urlJoinCode = useRef(getRoomCodeFromUrl());

  const [room, setRoom] = useState<RoomInfo | null>(null);
  const [game, setGame] = useState<ClientGameView | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(sound.isMuted());
  const [rulesOpen, setRulesOpen] = useState(false);

  const lastRollIdRef = useRef<number | null>(null);
  const lastEventIdRef = useRef<number | null>(null);
  const lastLadybugLogIdRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3600);
  };

  useEffect(() => {
    const socket = getSocket();

    const onRoomUpdate = (info: RoomInfo) => {
      setRoom(info);
      saveRoomCode(info.code);
    };

    const onGameUpdate = (view: ClientGameView | null) => {
      setGame(view);
      if (!view) return;

      if (view.lastRoll && view.lastRoll.id !== lastRollIdRef.current) {
        const isFirst = lastRollIdRef.current === null;
        lastRollIdRef.current = view.lastRoll.id;
        if (!isFirst && !view.pendingAction?.type?.includes('reroll')) {
          if (view.lastRoll.success) {
            if (view.lastRoll.targetCard.isDragon) sound.playDragonSlain();
            else sound.playCaptureSuccess();
          } else {
            sound.playCaptureFail();
          }
        }
      }

      if (view.activeEvent && view.activeEvent.id !== lastEventIdRef.current) {
        const isFirst = lastEventIdRef.current === null;
        lastEventIdRef.current = view.activeEvent.id;
        if (!isFirst) sound.playEventHorn();
      }

      const newestLadybug = [...view.log]
        .reverse()
        .find((l) => l.tone === 'ladybug');
      if (newestLadybug && newestLadybug.id !== lastLadybugLogIdRef.current) {
        const isFirst = lastLadybugLogIdRef.current === null;
        lastLadybugLogIdRef.current = newestLadybug.id;
        if (!isFirst) sound.playLuckyLadybug();
      }
    };

    const onToastError = (payload: { message: string }) => {
      showToast(payload.message);
    };

    const onKicked = () => {
      setRoom(null);
      setGame(null);
      saveRoomCode(null);
      showToast('You were removed from the table.');
    };

    const attemptAutoRejoin = () => {
      if (urlJoinCode.current) return; // let user join via link explicitly
      const savedCode = getSavedRoomCode();
      if (!savedCode) return;
      socket.emit(
        'room:rejoin',
        { code: savedCode, sessionId: sessionIdRef.current },
        (res: { ok: boolean }) => {
          if (!res?.ok) {
            saveRoomCode(null);
          }
        }
      );
    };

    socket.on('room:update', onRoomUpdate);
    socket.on('game:update', onGameUpdate);
    socket.on('toast:error', onToastError);
    socket.on('room:kicked', onKicked);
    socket.on('connect', attemptAutoRejoin);

    if (socket.connected) {
      attemptAutoRejoin();
    }

    return () => {
      socket.off('room:update', onRoomUpdate);
      socket.off('game:update', onGameUpdate);
      socket.off('toast:error', onToastError);
      socket.off('room:kicked', onKicked);
      socket.off('connect', attemptAutoRejoin);
    };
  }, []);

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  const handleCreateRoom = (
    playerName: string,
    avatar: AvatarId,
    quickBotCount = 0,
    autoStart = false
  ) => {
    saveProfile(playerName, avatar);
    clearRoomCodeFromUrl();
    getSocket().emit('room:create', {
      playerName,
      avatar,
      sessionId: sessionIdRef.current,
      quickBotCount,
      autoStart,
    });
  };

  const handleJoinRoom = (code: string, playerName: string, avatar: AvatarId) => {
    saveProfile(playerName, avatar);
    clearRoomCodeFromUrl();
    getSocket().emit('room:join', {
      code: code.toUpperCase(),
      playerName,
      avatar,
      sessionId: sessionIdRef.current,
    });
  };

  const handleLeaveRoom = () => {
    getSocket().emit('room:leave');
    saveRoomCode(null);
    clearRoomCodeFromUrl();
    setRoom(null);
    setGame(null);
  };

  const handleCapture = (
    targetCardId: string,
    cardIds: string[],
    attackType: AttackType,
    oneTimeIds: string[]
  ) => {
    getSocket().emit('game:capture', {
      targetCardId,
      cardIds,
      attackType,
      oneTimeIds,
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <ForestBackdropArt />

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl bg-[#7d241e] border border-[#ffbf8a] text-[#fff3d6] font-title text-xs font-bold shadow-2xl dw-card-in">
          {toast}
        </div>
      )}

      {room && game ? (
        <GameTable
          game={game}
          roomCode={room.code}
          isHost={room.hostId === sessionIdRef.current}
          muted={muted}
          onToggleMute={handleToggleMute}
          onReload={() => getSocket().emit('game:reload')}
          onCapture={handleCapture}
          onRerollDie={(dieIndex) => getSocket().emit('game:reroll', { dieIndex })}
          onPendingCard={(cardId) => getSocket().emit('game:pending_card', { cardId })}
          onPlayAgain={() => getSocket().emit('room:play_again')}
          onReturnLobby={() => getSocket().emit('room:return_lobby')}
          onLeaveRoom={handleLeaveRoom}
        />
      ) : (
        <Lobby
          room={room}
          playerId={sessionIdRef.current}
          initialName={savedProfile.current.name}
          initialAvatar={(savedProfile.current.avatar as AvatarId) || 'ranger'}
          initialJoinCode={urlJoinCode.current || ''}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenRules={() => setRulesOpen(true)}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onAddBot={() => getSocket().emit('room:add_bot')}
          onRemoveSeat={(seatId) => getSocket().emit('room:remove_seat', { seatId })}
          onStartGame={() => getSocket().emit('room:start')}
          onLeaveRoom={handleLeaveRoom}
        />
      )}

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
};
