import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CameraGoal, LiveCam } from '../types';
import { useApp } from '../store';
import { useLiveStore } from '../liveStore';
import { TIME_MOODS } from '../lib/finishes';
import { CAM_PRESETS } from '../lib/camera';
import { Building } from './Building';
import { viewport } from './viewport';

export interface ViewerProps {
  className?: string;
  src?: string;
  forceFurnished?: boolean;
  interactive?: boolean;
  pickRooms?: boolean;
  labels?: boolean;
  disabled?: boolean;
  sync?: boolean;
  pushNonce?: number;
  shadows?: boolean;
  autoRotate?: boolean;
  onDropItem?: (type: string, x: number, z: number) => void;
  onCamera?: (pos: [number, number, number], target: [number, number, number]) => void;
  dpr?: number | [number, number];
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function Rig({ src, sync, disabled, autoRotate, pushNonce, onCamera }: {
  src?: string; sync?: boolean; disabled?: boolean; autoRotate?: boolean; pushNonce?: number;
  onCamera?: ViewerProps['onCamera'];
}) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const goal = useApp((s) => s.cameraGoal);
  const lastNonce = useRef<number>(-1);
  const initialized = useRef(false);
  const anim = useRef<{
    t: number; dur: number; fromPos: THREE.Vector3; fromTarget: THREE.Vector3; toPos: THREE.Vector3; toTarget: THREE.Vector3; fromZoom: number; toZoom: number;
  } | null>(null);
  const applyingUntil = useRef(0);
  const lastPush = useRef(0);
  const lastKey = useRef('');

  const pushNow = (force = false) => {
    if (!src) return;
    const c = controls.current;
    if (!c) return;
    const now = performance.now();
    if (!force && now < applyingUntil.current) return;
    if (!force && now - lastPush.current < 45) return;
    const key = `${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)}|${c.target.x.toFixed(2)},${c.target.y.toFixed(2)},${c.target.z.toFixed(2)}|${camera.zoom.toFixed(2)}`;
    if (key === lastKey.current) return;
    lastKey.current = key;
    lastPush.current = now;
    const payload: LiveCam = {
      pos: [camera.position.x, camera.position.y, camera.position.z],
      target: [c.target.x, c.target.y, c.target.z],
      zoom: camera.zoom,
      src,
    };
    useLiveStore.getState().pushLiveCam(payload);
    onCamera?.(payload.pos, payload.target);
  };
  const pushRef = useRef(pushNow);
  pushRef.current = pushNow;

  // bridge camera to the DOM bridge for drag & drop raycasting
  useEffect(() => {
    const dom = gl.domElement;
    viewport.camera = camera;
    viewport.dom = dom;
    return () => {
      if (viewport.camera === camera) {
        viewport.camera = null;
        viewport.dom = null;
      }
    };
  }, [camera, gl]);

  // enable / disable controls based on drag state & props
  useEffect(() => {
    const apply = () => {
      const c = controls.current;
      if (!c) return;
      const en = !disabled && !useLiveStore.getState().dragging;
      if (c.enabled !== en) c.enabled = en;
    };
    apply();
    return useLiveStore.subscribe(apply);
  }, [disabled]);

  // keep latest control props synced
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.autoRotate = Boolean(autoRotate) && !disabled;
  }, [autoRotate, disabled]);

  // apply camera goals (initial + on change)
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    if (goal.nonce === lastNonce.current) return;
    lastNonce.current = goal.nonce;
    const toPos = new THREE.Vector3(...goal.pos);
    const toTarget = new THREE.Vector3(...goal.target);
    const toZoom = goal.zoom ?? 1;
    const first = !initialized.current;
    initialized.current = true;
    if (first || goal.immediate) {
      anim.current = null;
      camera.position.copy(toPos);
      c.target.copy(toTarget);
      camera.zoom = toZoom;
      camera.updateProjectionMatrix();
      applyingUntil.current = performance.now() + 60;
      c.update();
      lastKey.current = '';
      pushNow(true);
    } else {
      anim.current = {
        t: 0, dur: 0.85,
        fromPos: camera.position.clone(), fromTarget: c.target.clone(),
        toPos, toTarget, fromZoom: camera.zoom, toZoom,
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, camera]);

  // push camera changes made through OrbitControls
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const onChange = () => pushRef.current();
    c.addEventListener('change', onChange);
    return () => c.removeEventListener('change', onChange);
  }, [src]);

  // follow the other viewer (compare split mode)
  useEffect(() => {
    if (!sync) return;
    return useLiveStore.subscribe((state, prev) => {
      const cam = state.liveCam;
      if (!cam || cam === prev.liveCam) return;
      if (!src || cam.src === src) return;
      const c = controls.current;
      if (!c) return;
      applyingUntil.current = performance.now() + 140;
      lastKey.current = `${cam.pos[0].toFixed(2)},${cam.pos[1].toFixed(2)},${cam.pos[2].toFixed(2)}|${cam.target[0].toFixed(2)},${cam.target[1].toFixed(2)},${cam.target[2].toFixed(2)}|${cam.zoom.toFixed(2)}`;
      camera.position.set(...cam.pos);
      c.target.set(...cam.target);
      camera.zoom = cam.zoom;
      camera.updateProjectionMatrix();
      c.update();
    });
  }, [sync, src, camera]);

  // an explicit request to broadcast this viewer's current pose (re-sync after re-enabling sync)
  useEffect(() => {
    if (!pushNonce) return;
    lastKey.current = '';
    pushRef.current(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pushNonce]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    if (anim.current) {
      const a = anim.current;
      a.t = Math.min(1, a.t + Math.min(dt, 0.05) / a.dur);
      const e = easeOut(a.t);
      camera.position.lerpVectors(a.fromPos, a.toPos, e);
      c.target.lerpVectors(a.fromTarget, a.toTarget, e);
      camera.zoom = a.fromZoom + (a.toZoom - a.fromZoom) * e;
      camera.updateProjectionMatrix();
      c.update();
      pushRef.current();
      if (a.t >= 1) {
        anim.current = null;
        pushRef.current(true);
      }
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.09}
      rotateSpeed={0.62}
      zoomSpeed={0.85}
      panSpeed={0.8}
      minDistance={3.5}
      maxDistance={190}
      maxPolarAngle={Math.PI * 0.492}
      minPolarAngle={0.03}
      enablePan
      screenSpacePanning={false}
      mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
    />
  );
}

export const Viewer = memo(function Viewer({
  className = '', src, forceFurnished, interactive = false, pickRooms, labels = true, disabled = false, sync = false,
  pushNonce, shadows = true, autoRotate = false, onDropItem, onCamera, dpr = [1, 1.75],
}: ViewerProps) {
  const timeOfDay = useApp((s) => s.custom.timeOfDay);
  const mood = TIME_MOODS[timeOfDay];
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    if (!onDropItem) return;
    if (e.dataTransfer.types.includes('text/plain')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!dragOver) setDragOver(true);
    }
  };
  const handleDrop = (e: React.DragEvent) => {
    if (!onDropItem) return;
    e.preventDefault();
    setDragOver(false);
    const type = e.dataTransfer.getData('text/plain');
    if (!type) return;
    const hit = viewport.raycastFloor(e.clientX, e.clientY);
    if (hit) onDropItem(type, hit[0], hit[1]);
  };

  return (
    <div
      className={`viewer ${className} ${dragOver ? 'drag-over' : ''}`}
      style={{ background: mood.bg }}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <Canvas
        shadows={shadows ? 'percentage' : false}
        dpr={dpr}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 36, near: 0.1, far: 1500, position: CAM_PRESETS.dollhouse.pos }}
        onPointerMissed={() => { if (interactive) useApp.getState().selectPlacement(null); }}
      >
        <Building forceFurnished={forceFurnished} interactive={interactive} pickRooms={pickRooms} labels={labels} />
        <Rig src={src} sync={sync} disabled={disabled} autoRotate={autoRotate} pushNonce={pushNonce} onCamera={onCamera} />
      </Canvas>
      {dragOver && <div className="drop-hint">Drop into a room to place</div>}
    </div>
  );
});

export type { CameraGoal };
