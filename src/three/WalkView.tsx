import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Building } from './Building';
import { useApp } from '../store';
import { EYE_HEIGHT, WALK_START, useLiveStore } from '../liveStore';
import {
  PLAN, ROOM_MAP, ROOMS, UNIT_META, circleHitsBoxes, findStandPoint, insideAnyRoom, nearestRoom, placementBlockers, roomAt, roomBounds, wallBlockers,
  type Blocker,
} from '../lib/geo';
import { TIME_MOODS } from '../lib/finishes';
import { CATALOG_MAP } from '../data/catalog';
import { Plan2D } from '../ui/Plan2D';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function Walker({ joyRef }: { joyRef: React.MutableRefObject<{ x: number; y: number; active: boolean }> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const pose = useRef({ x: WALK_START.x, z: WALK_START.z, yaw: WALK_START.yaw, pitch: WALK_START.pitch });
  const keys = useRef<Record<string, boolean>>({});
  const locked = useRef(false);
  const bob = useRef(0);
  const pushAcc = useRef(0);
  const lastPush = useRef({ x: 0, z: 0, yaw: 0, pitch: 0, roomId: '' as string | null, moving: false });
  const teleport = useLiveStore((s) => s.teleport);

  // colliders (walls + blocking furniture in furnished rooms, built-ins always)
  const placements = useApp((s) => s.placements);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const blockers = useMemo(() => {
    const wallBoxes: Blocker[] = wallBlockers(PLAN.walls);
    const active = placements.filter((p) => {
      const def = CATALOG_MAP[p.type];
      if (!def) return false;
      return def.builtin || !emptyRooms.includes(p.roomId);
    });
    const furn = placementBlockers(active);
    return { wallBoxes, furn };
  }, [placements, emptyRooms]);
  const blockersRef = useRef(blockers);
  blockersRef.current = blockers;

  // camera-attached fill light for evening / night
  const timeOfDay = useApp((s) => s.custom.timeOfDay);
  useEffect(() => {
    const l = new THREE.PointLight('#ffe3c0', 0, 16, 1.4);
    camera.add(l);
    return () => { camera.remove(l); };
  }, [camera]);
  useEffect(() => {
    const l = camera.children.find((c) => c instanceof THREE.PointLight) as THREE.PointLight | undefined;
    if (l) l.intensity = timeOfDay === 'night' ? 26 : timeOfDay === 'evening' ? 9 : 0;
  }, [timeOfDay, camera]);

  // sequential teleports
  useEffect(() => {
    if (!teleport) return;
    const st = useApp.getState();
    let x = WALK_START.x, z = WALK_START.z, yaw = WALK_START.yaw, pitch = 0;
    if (teleport.roomId) {
      const room = ROOM_MAP[teleport.roomId];
      if (room) {
        const [sx, sz] = findStandPoint(room, st.placements, 0.72);
        x = sx; z = sz;
        const dx = room.label[0] - x, dz = room.label[1] - z;
        if (Math.hypot(dx, dz) > 1.1) yaw = Math.atan2(dx, -dz);
      }
    }
    if (teleport.yaw !== undefined) yaw = teleport.yaw;
    pose.current = { x, z, yaw, pitch };
    useLiveStore.getState().setWalk({ x, z, yaw, pitch, roomId: teleport.roomId ?? 'lobby', active: true, moving: false });
    useLiveStore.setState({ teleport: null });
  }, [teleport]);

  // input: keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
      if (codes.includes(e.code)) {
        keys.current[e.code] = true;
        if (e.code.startsWith('Arrow')) e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    const blur = () => { keys.current = {}; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  }, []);

  // input: look (pointer lock on click + drag fallback + touch drag)
  useEffect(() => {
    const dom = gl.domElement;
    dom.style.cursor = 'grab';
    let dragging = false, dragId = -1, lastX = 0, lastY = 0, moved = 0, downT = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; dragId = e.pointerId;
      lastX = e.clientX; lastY = e.clientY; moved = 0; downT = performance.now();
      dom.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (document.pointerLockElement === dom) {
        const mx = e.movementX || 0, my = e.movementY || 0;
        pose.current.yaw += mx * 0.0023;
        pose.current.pitch = clamp(pose.current.pitch - my * 0.0023, -1.25, 1.25);
        return;
      }
      if (!dragging || e.pointerId !== dragId) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      const sens = e.pointerType === 'touch' ? 0.0052 : 0.0036;
      pose.current.yaw += dx * sens;
      pose.current.pitch = clamp(pose.current.pitch - dy * sens, -1.25, 1.25);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return;
      dragging = false; dragId = -1;
      dom.style.cursor = document.pointerLockElement === dom ? 'none' : 'grab';
      const dt = performance.now() - downT;
      if (e.pointerType === 'mouse' && moved < 6 && dt < 450 && document.pointerLockElement !== dom) {
        try {
          const req = dom.requestPointerLock() as unknown as Promise<void> | undefined;
          if (req && typeof req.catch === 'function') req.catch(() => undefined);
        } catch { /* ignore */ }
      }
    };
    const onLock = () => {
      const l = document.pointerLockElement === dom;
      locked.current = l;
      dom.style.cursor = l ? 'none' : 'grab';
      useLiveStore.getState().setWalk({ locked: l });
    };
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.addEventListener('pointerlockchange', onLock);
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('pointerlockchange', onLock);
      if (document.pointerLockElement === dom) document.exitPointerLock();
      dom.style.cursor = '';
    };
  }, [gl]);

  useEffect(() => {
    useLiveStore.getState().setWalk({ active: true, locked: false });
    return () => {
      useLiveStore.getState().setWalk({ active: false, locked: false, moving: false });
    };
  }, []);

  const canStand = useCallback((px: number, pz: number) => {
    const b = blockersRef.current;
    if (!insideAnyRoom(px, pz, 0.2)) return false;
    if (circleHitsBoxes(px, pz, 0.46, b.wallBoxes)) return false;
    if (circleHitsBoxes(px, pz, 0.3, b.furn)) return false;
    return true;
  }, []);

  useFrame((_, delta) => {
    // Sub-step long frames so walking speed stays frame-rate independent
    // (under slow software WebGL a single frame can span several tenths of a second).
    const dt = Math.min(delta, 0.3);
    const p = pose.current;
    const k = keys.current;
    let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    let s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    const j = joyRef.current;
    if (j.active) { f -= j.y; s += j.x; }
    const mag = Math.hypot(f, s);
    if (mag > 1) { f /= mag; s /= mag; }
    const run = Boolean(k.ShiftLeft || k.ShiftRight);
    const speed = run ? 11.5 : 7.0;
    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
    const vx = (sin * f + cos * s) * speed;
    const vz = (-cos * f + sin * s) * speed;
    const moving = Math.hypot(vx, vz) > 0.05;
    if (moving) {
      const steps = Math.max(1, Math.ceil(dt / 0.033));
      const sdt = dt / steps;
      for (let i = 0; i < steps; i++) {
        const nx = p.x + vx * sdt, nz = p.z + vz * sdt;
        if (canStand(nx, nz)) { p.x = nx; p.z = nz; }
        else if (canStand(nx, p.z)) { p.x = nx; }
        else if (canStand(p.x, nz)) { p.z = nz; }
        else break;
      }
    }
    bob.current += dt * (moving ? (run ? 13 : 9.5) : 0);
    const bobY = moving ? Math.sin(bob.current) * 0.055 : 0;
    camera.position.set(p.x, EYE_HEIGHT + bobY, p.z);
    camera.rotation.set(p.pitch, -p.yaw, 0, 'YXZ');
    camera.updateMatrixWorld();

    pushAcc.current += dt;
    const room = roomAt(p.x, p.z) ?? nearestRoom(p.x, p.z, (r) => r.type === 'balcony');
    const lp = lastPush.current;
    const changed = Math.abs(lp.x - p.x) > 0.02 || Math.abs(lp.z - p.z) > 0.02 || Math.abs(lp.yaw - p.yaw) > 0.004 || Math.abs(lp.pitch - p.pitch) > 0.004 || lp.roomId !== room.id || lp.moving !== moving;
    if (pushAcc.current >= 0.08 && changed) {
      pushAcc.current = 0;
      lastPush.current = { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch, roomId: room.id, moving };
      useLiveStore.getState().setWalk({ x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch, roomId: room.id, moving });
    }
  });

  return null;
}

function Joystick({ joyRef }: { joyRef: React.MutableRefObject<{ x: number; y: number; active: boolean }> }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const base = useRef<HTMLDivElement | null>(null);

  const update = (clientX: number, clientY: number) => {
    const el = base.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = clientX - cx, dy = clientY - cy;
    const max = r.width / 2 - 12;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
    setPos({ x: dx, y: dy });
    joyRef.current = { x: dx / max, y: dy / max, active: true };
  };
  const end = () => {
    active.current = null;
    setPos({ x: 0, y: 0 });
    joyRef.current = { x: 0, y: 0, active: false };
  };
  return (
    <div
      ref={base}
      className="joystick"
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        active.current = e.pointerId;
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => { if (active.current === e.pointerId) { e.stopPropagation(); update(e.clientX, e.clientY); } }}
      onPointerUp={(e) => { if (active.current === e.pointerId) { e.stopPropagation(); end(); } }}
      onPointerCancel={() => end()}
    >
      <div className="joystick-ring" />
      <div className="joystick-knob" style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }} />
      <span className="joystick-hint">MOVE</span>
    </div>
  );
}

export function WalkView() {
  const timeOfDay = useApp((s) => s.custom.timeOfDay);
  const mood = TIME_MOODS[timeOfDay];
  const joyRef = useRef({ x: 0, y: 0, active: false });
  const [panelOpen, setPanelOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const walk = useLiveStore((s) => s.walk);
  const requestTeleport = useLiveStore((s) => s.requestTeleport);
  const room = walk.roomId ? ROOM_MAP[walk.roomId] : null;
  const emptyRooms = useApp((s) => s.emptyRooms);
  const toggleFurnished = useApp((s) => s.toggleRoomFurnished);
  const furnished = room ? !emptyRooms.includes(room.id) : true;

  const units = ['lobby', 'A', 'B', 'C'] as const;

  return (
    <div className={`viewer walk-viewer ${panelOpen ? 'is-panel-open' : ''} ${mapOpen ? 'is-map-open' : ''}`} style={{ background: mood.bg }}>
      <Canvas
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 72, near: 0.08, far: 900, position: [WALK_START.x, EYE_HEIGHT, WALK_START.z] }}
      >
        <Building walkMode labels={false} castFurniture={false} />
        <Walker joyRef={joyRef} />
      </Canvas>

      <div className="walk-crosshair" aria-hidden />
      <div className="walk-topbar">
        <div className="walk-here">
          <span className="dot" />
          <div>
            <strong>{room ? room.name : 'Walkthrough'}</strong>
            <span>{room ? `${UNIT_META[room.unit].label} · ${room.unit === 'common' ? 'Shared core' : UNIT_META[room.unit].long}` : 'Crystal Palace'}</span>
          </div>
        </div>
        <div className="walk-actions">
          {room && (
            <button className={`btn sm ${furnished ? 'on' : ''}`} onClick={() => toggleFurnished(room.id)} title="Toggle furniture in this room">
              {furnished ? 'Furnished' : 'Empty'}
            </button>
          )}
          <button className="btn sm glass" onClick={() => { setPanelOpen((v) => !v); setMapOpen(false); }}>Rooms</button>
          <button className="btn sm glass" onClick={() => { setMapOpen((v) => !v); setPanelOpen(false); }}>Map</button>
          <button className="btn sm glass" onClick={() => requestTeleport(null, Math.PI)}>Lobby</button>
        </div>
      </div>

      {!walk.locked && (
        <div className="walk-lock-hint">
          <strong>Click to look around</strong>
          <span>W A S D or arrows to walk · drag to look · Shift to hurry · Esc frees the cursor</span>
        </div>
      )}

      <div className={`walk-panel ${panelOpen ? 'open' : ''}`}>
        <div className="walk-panel-head">
          <div>
            <span className="eyebrow">Teleport</span>
            <h4>Go to a room</h4>
          </div>
          <button className="icon-btn" onClick={() => setPanelOpen(false)} aria-label="Close">×</button>
        </div>
        <div className="walk-panel-body">
          {units.map((u) => {
            const rs = u === 'lobby' ? [ROOM_MAP['lobby']] : ROOMS.filter((r) => r.unit === u);
            const meta = u === 'lobby' ? { label: 'Arrival', color: '#5c6d7e' } : UNIT_META[u];
            return (
              <div className="walk-group" key={u}>
                <div className="walk-group-title"><i style={{ background: meta.color }} />{u === 'lobby' ? 'Start · Lift lobby' : meta.label}</div>
                <div className="walk-room-grid">
                  {rs.map((r) => (
                    <button
                      key={r.id}
                      className={`walk-room-btn ${walk.roomId === r.id ? 'active' : ''}`}
                      onClick={() => requestTeleport(r.id)}
                    >
                      <span>{r.name}</span>
                      <small>{r.dims}</small>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {mapOpen && (
        <div className="walk-map">
          <div className="walk-map-head">
            <span>Live plan</span>
            <button className="icon-btn" onClick={() => setMapOpen(false)} aria-label="Close map">×</button>
          </div>
          <Plan2D compact markerPose={{ x: walk.x, z: walk.z, yaw: walk.yaw }} onRoomClick={(id) => requestTeleport(id)} />
        </div>
      )}

      <Joystick joyRef={joyRef} />
      <div className="walk-hint">
        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span>
        <span><kbd>Shift</kbd> hurry</span>
        <span>Click or drag to look</span>
        <span className="touch-only">Left stick moves · drag anywhere to look</span>
      </div>
    </div>
  );
}

export { roomBounds };
