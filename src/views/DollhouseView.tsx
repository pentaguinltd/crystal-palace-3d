import type { ReactNode } from 'react';
import {
  ArrowLeftRight, Boxes, Building2, Compass, Eye, LayoutGrid, Layers, RotateCw, ScanEye, SquareStack,
} from 'lucide-react';
import { Viewer } from '../three/Viewer';
import { Plan2D } from '../ui/Plan2D';
import { RoomPicker } from '../ui/RoomPicker';
import { FurnishSegmented, RoomCard, WalkButton } from '../ui/RoomInfo';
import { Toggle } from '../ui/common';
import { useApp, ROOM_MAP, ROOMS, CAM_PRESETS } from '../store';
import { UNIT_META, roomBounds } from '../lib/geo';
import { unitCam } from '../lib/camera';

export function FocusCrumb({ extra }: { extra?: ReactNode }) {
  const focusMode = useApp((s) => s.focusMode);
  const isolateUnit = useApp((s) => s.isolateUnit);
  const room = useApp((s) => ROOM_MAP[s.selectedRoomId] ?? ROOMS[0]);
  return (
    <div className="stage-crumb">
      {focusMode === 'all' && <><Boxes size={14} /> Whole floor · dollhouse cutaway</>}
      {focusMode === 'unit' && <><Layers size={14} /> {UNIT_META[isolateUnit === 'all' ? 'A' : isolateUnit].label} · {UNIT_META[isolateUnit === 'all' ? 'A' : isolateUnit].long}</>}
      {focusMode === 'room' && <><ScanEye size={14} /> Room cutaway · {room.name}</>}
      {extra}
    </div>
  );
}

export function UnitIsolateBar() {
  const focusMode = useApp((s) => s.focusMode);
  const isolateUnit = useApp((s) => s.isolateUnit);
  const focusAll = useApp((s) => s.focusAll);
  const focusUnit = useApp((s) => s.focusUnit);
  const active = isolateUnit;
  return (
    <div className="isolate-bar" role="group" aria-label="Show whole floor or isolate a unit">
      <button type="button" className={`iso-btn ${active === 'all' ? 'active' : ''}`} onClick={() => focusAll()} title="Show the whole floor">
        <span className="iso-dot all" /> All
      </button>
      {(['A', 'B', 'C'] as const).map((u) => (
        <button
          key={u}
          type="button"
          className={`iso-btn ${active === u ? 'active' : ''}`}
          onClick={() => focusUnit(u)}
          title={`Isolate ${UNIT_META[u].label} — ${UNIT_META[u].long}`}
          style={active === u ? { borderColor: UNIT_META[u].color, background: `${UNIT_META[u].color}18` } : undefined}
        >
          <span className="iso-dot" style={{ background: UNIT_META[u].color }} /> {u}
        </button>
      ))}
      {focusMode === 'room' && <span className="iso-note">room cutaway</span>}
    </div>
  );
}

export function DollhouseView() {
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const room = ROOM_MAP[selectedRoomId] ?? ROOMS[0];
  const focusMode = useApp((s) => s.focusMode);
  const isolateUnit = useApp((s) => s.isolateUnit);
  const wallsVisible = useApp((s) => s.wallsVisible);
  const ceilingsVisible = useApp((s) => s.ceilingsVisible);
  const roofVisible = useApp((s) => s.roofVisible);
  const showLabels = useApp((s) => s.showLabels);
  const autoRotate = useApp((s) => s.autoRotate);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const setVisibility = useApp((s) => s.setVisibility);
  const selectRoom = useApp((s) => s.selectRoom);
  const focusRoomCutaway = useApp((s) => s.focusRoomCutaway);
  const focusUnit = useApp((s) => s.focusUnit);
  const focusAll = useApp((s) => s.focusAll);
  const requestCamera = useApp((s) => s.requestCamera);
  const setView = useApp((s) => s.setView);
  const setAllFurnished = useApp((s) => s.setAllFurnished);

  const openRoomCutaway = (r: typeof room) => {
    useApp.setState({ isolateUnit: r.unit === 'common' ? 'all' : r.unit });
    focusRoomCutaway(r.id);
  };

  const openRoomSelect = (r: typeof room) => {
    if (focusMode === 'all') { selectRoom(r.id); return; }
    openRoomCutaway(r);
  };

  const furnishedCount = ROOMS.length - emptyRooms.length;
  const unitForCamera = isolateUnit !== 'all' ? isolateUnit : room.unit !== 'common' ? room.unit : 'A';

  const orbitExterior = () => {
    focusAll();
    setVisibility('roofVisible', true);
    const n = useApp.getState().cameraGoal.nonce + 1;
    useApp.setState({ cameraGoal: { pos: CAM_PRESETS.exterior.pos, target: CAM_PRESETS.exterior.target, nonce: n }, cameraName: 'exterior' });
  };

  return (
    <div className="view-root workspace-root">
      {/* ------------- left panel ------------- */}
      <aside className="side-panel left dollhouse-left">
        <div className="panel-scroll">
          <div className="panel-block">
            <span className="eyebrow">Show or isolate</span>
            <UnitIsolateBar />
            <p className="panel-hint">Pick a unit to strip away the rest of the building while keeping its own walls and balconies.</p>
          </div>

          <div className="panel-block">
            <span className="eyebrow">Cutaway layers</span>
            <div className="toggle-grid">
              <div className="tg-item" title="Walls, windows and doors"><Toggle small checked={wallsVisible} onChange={(v) => setVisibility('wallsVisible', v)} label="Walls" /><span>Walls</span></div>
              <div className="tg-item" title="Ceilings and downlights"><Toggle small checked={ceilingsVisible} onChange={(v) => setVisibility('ceilingsVisible', v)} label="Ceilings" /><span>Ceilings</span></div>
              <div className="tg-item" title="Roof, parapet and rooftop plant"><Toggle small checked={roofVisible} onChange={(v) => setVisibility('roofVisible', v)} label="Roof" /><span>Roof</span></div>
              <div className="tg-item" title="Room name labels"><Toggle small checked={showLabels} onChange={(v) => setVisibility('showLabels', v)} label="Labels" /><span>Labels</span></div>
            </div>
            <p className="panel-hint">Ceilings and roof appear in the whole-floor view. Turning walls off leaves columns and cores as a structural ghost.</p>
          </div>

          <div className="panel-block flush">
            <RoomPicker
              title="Rooms & units"
              subtitle="Click a room to fly into its cutaway; flip the switch to make it empty or furnished."
              selectedId={selectedRoomId}
              onSelect={openRoomCutaway}
              onFocus={openRoomCutaway}
            />
          </div>
        </div>
      </aside>

      {/* ------------- stage ------------- */}
      <section className="stage">
        <Viewer
          pickRooms
          labels
          autoRotate={autoRotate}
          dpr={[1, 1.6]}
        />

        <div className="stage-toolbar glass-bar">
          <button type="button" className={`tb-btn ${focusMode === 'all' ? 'active' : ''}`} onClick={() => focusAll()} title="Whole floor dollhouse view">
            <Boxes size={15} /> <span>Whole floor</span>
          </button>
          <button type="button" className="tb-btn" onClick={() => { if (focusMode !== 'all') focusAll(); requestCamera(CAM_PRESETS.top, 'top'); }} title="Top-down plan view">
            <LayoutGrid size={15} /> <span>Top-down</span>
          </button>
          <button type="button" className={`tb-btn ${focusMode === 'room' ? 'active' : ''}`} onClick={() => openRoomCutaway(room)} title="Open the selected room as a cutaway">
            <ScanEye size={15} /> <span>Room cutaway</span>
          </button>
          <button type="button" className={`tb-btn ${focusMode === 'unit' ? 'active' : ''}`} onClick={() => focusUnit(unitForCamera as 'A' | 'B' | 'C')} title="Isolate the selected room's unit">
            <SquareStack size={15} /> <span>Unit view</span>
          </button>
          <button type="button" className="tb-btn" onClick={orbitExterior} title="Orbit the exterior with roof on">
            <Building2 size={15} /> <span>Exterior orbit</span>
          </button>
          <button type="button" className="tb-btn" onClick={() => { focusAll(); requestCamera(CAM_PRESETS.dollhouse, 'dollhouse'); }} title="Reset to classic dollhouse angle">
            <Compass size={15} /> <span>Reset</span>
          </button>
          <span className="tb-sep" />
          <button type="button" className={`tb-btn icon ${autoRotate ? 'active' : ''}`} onClick={() => setVisibility('autoRotate', !autoRotate)} title="Toggle auto-rotate">
            <RotateCw size={15} />
          </button>
        </div>

        <FocusCrumb />

        {focusMode === 'all' && (
          <div className="stage-chip bottom-left">
            Click any room to select it · pick a room on the left to fly into its cutaway
          </div>
        )}
      </section>

      {/* ------------- right panel ------------- */}
      <aside className="side-panel right dollhouse-right">
        <div className="panel-scroll">
          <RoomCard room={room}>
            <FurnishSegmented roomId={room.id} size="md" />
            <div className="btn-row">
              <button type="button" className="btn sm accent" onClick={() => openRoomCutaway(room)}><ScanEye size={15} /> Cutaway</button>
              <WalkButton roomId={room.id} />
              <button type="button" className="btn sm" onClick={() => { useApp.setState({ isolateUnit: room.unit === 'common' ? 'A' : room.unit }); setView('explorer'); }} title="Open this room in the Room Explorer">
                <ArrowLeftRight size={15} /> Explorer
              </button>
            </div>
          </RoomCard>

          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow">Synchronised plan</span>
              <span className="mini-legend"><i className="lg-plan" /> selected room</span>
            </div>
            <Plan2D
              compact
              selectedRoomId={selectedRoomId}
              emptyRooms={emptyRooms}
              focusUnit={focusMode === 'unit' ? isolateUnit : 'all'}
              onRoomClick={(id) => { const r = ROOM_MAP[id]; if (r) openRoomCutaway(r); }}
              accent={useApp.getState().custom.accentColor}
            />
            <p className="panel-hint">Click a room on the plan to fly to its cutaway. Hatched rooms are currently empty.</p>
          </div>

          <div className="panel-block">
            <span className="eyebrow">Furnishing status</span>
            <div className="furnish-summary">
              <div className="fs-row">
                <span><Eye size={14} /> Furnished</span>
                <strong>{furnishedCount} / {ROOMS.length}</strong>
              </div>
              <div className="fs-bar"><i style={{ width: `${(furnishedCount / ROOMS.length) * 100}%` }} /></div>
              <div className="btn-row two">
                <button type="button" className="btn sm" onClick={() => setAllFurnished(true)}>Furnish all rooms</button>
                <button type="button" className="btn sm" onClick={() => setAllFurnished(false)}>Empty all rooms</button>
              </div>
              <p className="panel-hint">Empty mode keeps architecture and built-ins — kitchens, wardrobes, baths and glass — and removes loose furniture and decor per room.</p>
            </div>
          </div>

          <div className="panel-block">
            <div className="viewer-keys">
              <span><kbd>Drag</kbd> orbit</span>
              <span><kbd>Right-drag</kbd> pan</span>
              <span><kbd>Wheel</kbd> zoom</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
