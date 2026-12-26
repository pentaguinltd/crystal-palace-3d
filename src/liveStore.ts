import { create } from 'zustand';
import type { LiveCam } from './types';

export interface WalkPose {
  x: number; z: number; yaw: number; pitch: number;
  roomId: string | null;
  active: boolean;
  locked: boolean;
  moving: boolean;
}

interface LiveState {
  walk: WalkPose;
  liveCam: LiveCam | null;
  dragging: boolean;
  teleport: { roomId: string | null; nonce: number; yaw?: number } | null;
  notice: { id: number; text: string; tone: 'ok' | 'info' | 'warn' } | null;
  setWalk: (p: Partial<WalkPose>) => void;
  pushLiveCam: (cam: LiveCam) => void;
  clearLiveCam: () => void;
  setDragging: (v: boolean) => void;
  requestTeleport: (roomId: string | null, yaw?: number) => void;
  notify: (text: string, tone?: 'ok' | 'info' | 'warn') => void;
  clearNotice: (id?: number) => void;
}

let noticeSeq = 0;
let noticeTimer: ReturnType<typeof setTimeout> | null = null;
let tpSeq = 0;

export const WALK_START = { x: 27.6, z: 23.9, yaw: 1.22, pitch: 0 };
export const EYE_HEIGHT = 5.4;

export const useLiveStore = create<LiveState>((set) => ({
  walk: { ...WALK_START, roomId: 'lobby', active: false, locked: false, moving: false },
  liveCam: null,
  dragging: false,
  teleport: null,
  notice: null,
  setWalk: (p) => set((s) => ({ walk: { ...s.walk, ...p } })),
  pushLiveCam: (cam) => set({ liveCam: cam }),
  clearLiveCam: () => set({ liveCam: null }),
  setDragging: (v) => set({ dragging: v }),
  requestTeleport: (roomId, yaw) => set({ teleport: { roomId, nonce: ++tpSeq, yaw } }),
  notify: (text, tone = 'ok') => {
    const id = ++noticeSeq;
    set({ notice: { id, text, tone } });
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      set((s) => (s.notice && s.notice.id === id ? { notice: null } : s));
    }, 3400);
  },
  clearNotice: (id) => set((s) => (!id || s.notice?.id === id ? { notice: null } : s)),
}));
