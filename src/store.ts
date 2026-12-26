import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  CameraGoal, CameraGoal as Goal, CustomSettings, FocusMode, Placement, RoomVariation, ViewId,
} from './types';
import { CATALOG_MAP } from './data/catalog';
import { buildOriginalPlacements, ORIGINAL_LAYOUTS } from './data/layouts';
import { PLAN, ROOMS, ROOM_MAP, clampInsideRoom, clampToRoom, findFreeSpot, nearestRoom, roomAt, roomBounds } from './lib/geo';
import { CAM_PRESETS, camForView, roomCam, unitCam } from './lib/camera';
import { useLiveStore } from './liveStore';

export const DEFAULT_CUSTOM: CustomSettings = {
  wallColor: '#ece4d6',
  ceilingColor: '#f6f1e7',
  accentColor: '#c0744d',
  floorStyle: 'oak',
  doorFinish: 'oak',
  windowFrame: 'black',
  kitchenFinish: 'sage',
  bathFinish: 'ivory',
  timeOfDay: 'day',
  lightIntensity: 1,
  lampsOn: false,
};

let seq = 0;
const nid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export const MAX_VARIATIONS = 8;

interface AppState {
  // navigation / selection
  view: ViewId;
  selectedRoomId: string;
  selectedPlacementId: string | null;
  focusMode: FocusMode;
  isolateUnit: 'all' | 'A' | 'B' | 'C';
  // rooms
  emptyRooms: string[];
  // furniture
  placements: Placement[];
  variations: Record<string, RoomVariation[]>;
  // design
  custom: CustomSettings;
  // visibility / scene
  wallsVisible: boolean;
  ceilingsVisible: boolean;
  roofVisible: boolean;
  showLabels: boolean;
  autoRotate: boolean;
  // camera
  cameraGoal: CameraGoal;
  cameraName: string;

  // actions
  setView: (v: ViewId) => void;
  selectRoom: (id: string) => void;
  selectPlacement: (id: string | null) => void;
  focusAll: () => void;
  focusUnit: (u: 'all' | 'A' | 'B' | 'C') => void;
  focusRoomCutaway: (roomId?: string) => void;
  requestCamera: (spec: { pos: [number, number, number]; target: [number, number, number]; zoom?: number }, name?: string) => void;
  setRoomFurnished: (roomId: string, on: boolean) => void;
  toggleRoomFurnished: (roomId: string) => void;
  setAllFurnished: (on: boolean) => void;
  isFurnished: (roomId: string) => boolean;
  addPlacement: (type: string, opts?: { roomId?: string; x?: number; z?: number; rot?: number }) => string | null;
  updatePlacement: (id: string, patch: Partial<Placement>) => void;
  removePlacement: (id: string) => void;
  duplicatePlacement: (id: string) => void;
  restoreOriginal: (roomId?: string) => void;
  saveVariation: (roomId: string, name: string) => boolean;
  applyVariation: (roomId: string, varId: string) => void;
  deleteVariation: (roomId: string, varId: string) => void;
  setCustom: (patch: Partial<CustomSettings>) => void;
  resetCustom: () => void;
  setVisibility: (k: 'wallsVisible' | 'ceilingsVisible' | 'roofVisible' | 'showLabels' | 'autoRotate', v: boolean) => void;
  resetScheme: () => void;
  resetWorkspace: () => void;
}

function goalFrom(spec: { pos: [number, number, number]; target: [number, number, number]; zoom?: number }, nonce: number, immediate = false): CameraGoal {
  return { pos: spec.pos, target: spec.target, zoom: spec.zoom, nonce, immediate };
}

const initialRoom = ROOM_MAP['a-living'];

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      view: 'overview',
      selectedRoomId: initialRoom.id,
      selectedPlacementId: null,
      focusMode: 'all',
      isolateUnit: 'all',
      emptyRooms: [],
      placements: buildOriginalPlacements(),
      variations: {},
      custom: { ...DEFAULT_CUSTOM },
      wallsVisible: true,
      ceilingsVisible: false,
      roofVisible: true,
      showLabels: false,
      autoRotate: false,
      cameraGoal: goalFrom(CAM_PRESETS.overview, 1, true),
      cameraName: 'overview',

      setView: (v) => {
        const s = get();
        const room = ROOM_MAP[s.selectedRoomId] ?? initialRoom;
        const prevUnit = s.isolateUnit !== 'all' ? s.isolateUnit : (room.unit !== 'common' ? room.unit : 'A');
        const nonce = s.cameraGoal.nonce + 1;
        let patch: Partial<AppState> = { view: v, selectedPlacementId: null };
        switch (v) {
          case 'overview':
            patch = { ...patch, focusMode: 'all', wallsVisible: true, ceilingsVisible: true, roofVisible: true, showLabels: false, autoRotate: true, cameraName: 'overview', cameraGoal: goalFrom(CAM_PRESETS.overview, nonce, true) };
            break;
          case 'dollhouse':
            patch = { ...patch, focusMode: 'all', isolateUnit: 'all', wallsVisible: true, ceilingsVisible: false, roofVisible: false, showLabels: true, autoRotate: false, cameraName: 'dollhouse', cameraGoal: goalFrom(CAM_PRESETS.dollhouse, nonce, true) };
            break;
          case 'walkthrough':
            patch = { ...patch, wallsVisible: true, ceilingsVisible: true, roofVisible: false, showLabels: false };
            break;
          case 'residential':
            patch = { ...patch, isolateUnit: prevUnit, focusMode: 'unit', wallsVisible: true, ceilingsVisible: false, roofVisible: false, showLabels: true, autoRotate: false, cameraName: `unit-${prevUnit}`, cameraGoal: goalFrom(unitCam(prevUnit), nonce, true) };
            break;
          case 'explorer':
            patch = { ...patch, focusMode: 'room', wallsVisible: true, ceilingsVisible: false, roofVisible: false, showLabels: false, autoRotate: false, cameraName: `room-${room.id}`, cameraGoal: goalFrom(roomCam(room), nonce, true) };
            break;
          case 'compare':
            patch = { ...patch, focusMode: 'all', isolateUnit: 'all', wallsVisible: true, ceilingsVisible: false, roofVisible: false, showLabels: false, autoRotate: false, cameraName: 'dollhouse', cameraGoal: goalFrom(CAM_PRESETS.dollhouse, nonce, true) };
            break;
          case 'furniture':
            patch = { ...patch, focusMode: 'all', isolateUnit: 'all', wallsVisible: true, ceilingsVisible: false, roofVisible: false, showLabels: false, autoRotate: false, cameraName: 'showroom', cameraGoal: goalFrom(CAM_PRESETS.showroom, nonce, true) };
            break;
          case 'exterior':
            patch = { ...patch, focusMode: 'all', isolateUnit: 'all', wallsVisible: true, ceilingsVisible: true, roofVisible: true, showLabels: false, autoRotate: false, cameraName: 'exterior', cameraGoal: goalFrom(CAM_PRESETS.exterior, nonce, true) };
            break;
          case 'customize':
            patch = { ...patch, focusMode: 'all', isolateUnit: 'all', wallsVisible: true, ceilingsVisible: false, roofVisible: false, showLabels: true, autoRotate: false, cameraName: 'dollhouse', cameraGoal: goalFrom(CAM_PRESETS.dollhouse, nonce, true) };
            break;
        }
        set(patch);
      },

      selectRoom: (id) => {
        if (!ROOM_MAP[id]) return;
        set({ selectedRoomId: id });
      },

      selectPlacement: (id) => set({ selectedPlacementId: id }),

      focusAll: () => {
        const s = get();
        set({
          focusMode: 'all', isolateUnit: 'all',
          cameraGoal: goalFrom(CAM_PRESETS.dollhouse, s.cameraGoal.nonce + 1), cameraName: 'dollhouse',
        });
      },

      focusUnit: (u) => {
        const s = get();
        const nonce = s.cameraGoal.nonce + 1;
        if (u === 'all') {
          set({ isolateUnit: 'all', focusMode: 'all', cameraGoal: goalFrom(CAM_PRESETS.dollhouse, nonce), cameraName: 'dollhouse' });
          return;
        }
        const rooms = ROOMS.filter((r) => r.unit === u);
        const cur = ROOM_MAP[s.selectedRoomId];
        const nextRoom = cur && cur.unit === u ? cur : rooms[0];
        set({
          isolateUnit: u, focusMode: 'unit', selectedRoomId: nextRoom.id,
          cameraGoal: goalFrom(unitCam(u), nonce), cameraName: `unit-${u}`,
        });
      },

      focusRoomCutaway: (roomId) => {
        const s = get();
        const id = roomId ?? s.selectedRoomId;
        const room = ROOM_MAP[id];
        if (!room) return;
        set({
          selectedRoomId: id, focusMode: 'room', wallsVisible: true, ceilingsVisible: false, roofVisible: false,
          cameraGoal: goalFrom(roomCam(room), s.cameraGoal.nonce + 1), cameraName: `room-${id}`,
        });
      },

      requestCamera: (spec, name = 'custom') => {
        const s = get();
        set({ cameraGoal: goalFrom(spec, s.cameraGoal.nonce + 1), cameraName: name });
      },

      isFurnished: (roomId) => !get().emptyRooms.includes(roomId),

      setRoomFurnished: (roomId, on) => {
        set((s) => ({
          emptyRooms: on ? s.emptyRooms.filter((id) => id !== roomId) : Array.from(new Set([...s.emptyRooms, roomId])),
        }));
      },

      toggleRoomFurnished: (roomId) => {
        const s = get();
        s.setRoomFurnished(roomId, s.emptyRooms.includes(roomId));
      },

      setAllFurnished: (on) => {
        set({ emptyRooms: on ? [] : ROOMS.map((r) => r.id) });
        useLiveStore.getState().notify(on ? 'All rooms furnished' : 'All rooms emptied — architecture & built-ins remain', 'info');
      },

      addPlacement: (type, opts = {}) => {
        const def = CATALOG_MAP[type];
        if (!def) return null;
        const s = get();
        let roomId = opts.roomId ?? s.selectedRoomId;
        if (!ROOM_MAP[roomId]) roomId = 'a-living';
        const room = ROOM_MAP[roomId];
        let x: number, z: number, rot = opts.rot ?? 0;
        if (opts.x !== undefined && opts.z !== undefined) {
          x = opts.x; z = opts.z;
          [x, z] = clampToRoom(room, x, z, def.w, def.d, rot, 1);
        } else {
          const spot = findFreeSpot(room, type, s.placements);
          x = spot[0]; z = spot[1]; rot = opts.rot ?? spot[2];
        }
        const id = nid('p');
        const item: Placement = {
          id, type, roomId, x, z, rot, scale: 1,
          color: def.colors[0], finish: { fabric: 'Linen', wood: 'Oak', metal: 'Brushed', matte: 'Matte', stone: 'Honed' }[def.finishKind],
        };
        set({
          placements: [...s.placements, item],
          selectedPlacementId: id,
          emptyRooms: s.emptyRooms.filter((r) => r !== roomId),
        });
        return id;
      },

      updatePlacement: (id, patch) => {
        set((s) => ({
          placements: s.placements.map((p) => {
            if (p.id !== id) return p;
            const next = { ...p, ...patch };
            if (patch.x !== undefined || patch.z !== undefined || patch.rot !== undefined || patch.scale !== undefined) {
              const def = CATALOG_MAP[next.type];
              const room = ROOM_MAP[next.roomId];
              if (def && room) {
                const [cx, cz] = clampToRoom(room, next.x, next.z, def.w, def.d, next.rot, next.scale);
                next.x = cx; next.z = cz;
              }
            }
            return next;
          }),
        }));
      },

      removePlacement: (id) => {
        set((s) => ({
          placements: s.placements.filter((p) => p.id !== id),
          selectedPlacementId: s.selectedPlacementId === id ? null : s.selectedPlacementId,
        }));
      },

      duplicatePlacement: (id) => {
        const s = get();
        const src = s.placements.find((p) => p.id === id);
        if (!src) return;
        const def = CATALOG_MAP[src.type];
        const room = ROOM_MAP[src.roomId];
        const spot = findFreeSpot(room, src.type, s.placements);
        const nid2 = nid('p');
        const copy: Placement = { ...src, id: nid2, x: spot[0], z: spot[1], rot: spot[2], scale: src.scale };
        void def;
        set({ placements: [...s.placements, copy], selectedPlacementId: nid2, emptyRooms: s.emptyRooms.filter((r) => r !== src.roomId) });
        useLiveStore.getState().notify(`Duplicated ${def?.name ?? 'piece'}`, 'ok');
      },

      restoreOriginal: (roomId) => {
        const s = get();
        if (roomId) {
          const orig = (ORIGINAL_LAYOUTS[roomId] ?? []).map((p) => ({ ...p }));
          set({
            placements: [...s.placements.filter((p) => p.roomId !== roomId), ...orig],
            emptyRooms: s.emptyRooms.filter((r) => r !== roomId),
            selectedPlacementId: null,
          });
          useLiveStore.getState().notify(`Restored original ${ROOM_MAP[roomId]?.name ?? 'room'} layout`, 'ok');
        } else {
          set({
            placements: buildOriginalPlacements(),
            emptyRooms: [],
            selectedPlacementId: null,
            variations: {},
          });
          useLiveStore.getState().notify('All rooms restored to the original furniture layout', 'ok');
        }
      },

      saveVariation: (roomId, name) => {
        const s = get();
        const list = s.variations[roomId] ?? [];
        if (list.length >= MAX_VARIATIONS) {
          useLiveStore.getState().notify(`Up to ${MAX_VARIATIONS} saved variations per room — delete one first`, 'warn');
          return false;
        }
        const items = s.placements.filter((p) => p.roomId === roomId).map((p) => ({ ...p }));
        const v: RoomVariation = {
          id: nid('v'),
          name: name.trim() || `Scheme ${list.length + 1}`,
          savedAt: Date.now(),
          items,
        };
        set({ variations: { ...s.variations, [roomId]: [v, ...list] } });
        useLiveStore.getState().notify(`Saved “${v.name}” for ${ROOM_MAP[roomId]?.name ?? 'room'}`, 'ok');
        return true;
      },

      applyVariation: (roomId, varId) => {
        const s = get();
        const v = (s.variations[roomId] ?? []).find((x) => x.id === varId);
        if (!v) return;
        const restored: Placement[] = v.items.map((p) => ({ ...p, id: nid('v'), roomId }));
        set({
          placements: [...s.placements.filter((p) => p.roomId !== roomId), ...restored],
          emptyRooms: s.emptyRooms.filter((r) => r !== roomId),
          selectedPlacementId: null,
        });
        useLiveStore.getState().notify(`Applied “${v.name}” to ${ROOM_MAP[roomId]?.name ?? 'room'}`, 'ok');
      },

      deleteVariation: (roomId, varId) => {
        set((s) => ({ variations: { ...s.variations, [roomId]: (s.variations[roomId] ?? []).filter((v) => v.id !== varId) } }));
      },

      setCustom: (patch) => set((s) => ({ custom: { ...s.custom, ...patch } })),
      resetCustom: () => {
        set({ custom: { ...DEFAULT_CUSTOM } });
        useLiveStore.getState().notify('Design settings restored to defaults', 'info');
      },

      setVisibility: (k, v) => set({ [k]: v } as Partial<AppState>),

      resetScheme: () => {
        set({ custom: { ...DEFAULT_CUSTOM } });
        useLiveStore.getState().notify('Colours, materials & lighting reset', 'info');
      },

      resetWorkspace: () => {
        const s = get();
        set({
          placements: buildOriginalPlacements(),
          variations: {},
          emptyRooms: [],
          custom: { ...DEFAULT_CUSTOM },
          wallsVisible: true,
          ceilingsVisible: s.ceilingsVisible,
          roofVisible: s.roofVisible,
          showLabels: s.showLabels,
          selectedPlacementId: null,
        });
        useLiveStore.getState().notify('Workspace reset — layouts, variations & finishes cleared', 'info');
      },
    }),
    {
      name: 'crystal-palace-studio-v2',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        emptyRooms: s.emptyRooms,
        placements: s.placements,
        variations: s.variations,
        custom: s.custom,
        autoRotate: s.autoRotate,
        isolateUnit: s.isolateUnit,
        selectedRoomId: s.selectedRoomId,
      }),
    },
  ),
);

// convenience selectors
export const useFurnished = (roomId: string) => useApp((s) => !s.emptyRooms.includes(roomId));
export const useSelectedRoom = () => useApp((s) => ROOM_MAP[s.selectedRoomId] ?? initialRoom);
export const getPlacementsForRoom = (roomId: string): Placement[] => useApp.getState().placements.filter((p) => p.roomId === roomId);

// Re-export helpers useful for views
export { PLAN, ROOMS, ROOM_MAP, roomAt, nearestRoom, roomBounds, clampInsideRoom, CAM_PRESETS };
export type { Goal };
