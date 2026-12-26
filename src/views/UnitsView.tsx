import {
  ArrowLeftRight, Boxes, Building2, Footprints, LayoutGrid, Layers, ScanEye,
} from 'lucide-react';
import { Viewer } from '../three/Viewer';
import { Plan2D } from '../ui/Plan2D';
import { RoomPicker } from '../ui/RoomPicker';
import { FurnishSegmented, UnitSummaryCard } from '../ui/RoomInfo';
import { FocusCrumb } from './DollhouseView';
import { useApp, ROOM_MAP, ROOMS } from '../store';
import { UNIT_META, roomBounds } from '../lib/geo';
import { goWalk } from '../ui/common';

const UNITS: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
const ENTRY_ROOM: Record<'A' | 'B' | 'C', string> = { A: 'a-hall', B: 'b-hall', C: 'c-living' };

export function UnitsView() {
  const isolateUnit = useApp((s) => s.isolateUnit);
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const focusMode = useApp((s) => s.focusMode);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const accent = useApp((s) => s.custom.accentColor);
  const selectRoom = useApp((s) => s.selectRoom);
  const focusRoomCutaway = useApp((s) => s.focusRoomCutaway);
  const focusUnit = useApp((s) => s.focusUnit);
  const requestCamera = useApp((s) => s.requestCamera);
  const setView = useApp((s) => s.setView);

  const active: 'A' | 'B' | 'C' = isolateUnit !== 'all' ? isolateUnit : 'A';
  const meta = UNIT_META[active];
  const unitRooms = ROOMS.filter((r) => r.unit === active);
  const room = ROOM_MAP[selectedRoomId] ?? unitRooms[0];

  const pickUnit = (u: 'A' | 'B' | 'C') => {
    useApp.setState({ isolateUnit: u, selectedPlacementId: null });
    const st = useApp.getState();
    if (ROOM_MAP[st.selectedRoomId]?.unit !== u) st.selectRoom(ROOMS.find((r) => r.unit === u)!.id);
    st.setView('residential');
  };

  const openRoom = (r: typeof room) => {
    if (r.unit !== 'common') useApp.setState({ isolateUnit: r.unit });
    focusRoomCutaway(r.id);
  };

  const topDown = () => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const r of unitRooms) {
      const b = roomBounds(r);
      x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1);
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const span = Math.max(x1 - x0, z1 - z0);
    requestCamera({ pos: [cx, span * 2.05 + 20, cz + 0.02], target: [cx, 0, cz] }, `unit-top-${active}`);
  };

  const firstRoom = ROOM_MAP[ENTRY_ROOM[active]];

  return (
    <div className="view-root workspace-root">
      {/* left */}
      <aside className="side-panel left units-left">
        <div className="panel-scroll">
          <div className="panel-block">
            <span className="eyebrow">Residential units</span>
            <h3 className="panel-title">Three residences, one floor</h3>
            <p className="panel-hint">Each unit is annotated at 1,060 sft saleable on the plan and opens off the shared lift lobby.</p>
            <div className="unit-switch">
              {UNITS.map((u) => {
                const m = UNIT_META[u];
                const rs = ROOMS.filter((r) => r.unit === u);
                const beds = rs.filter((r) => r.type === 'bedroom').length;
                const baths = rs.filter((r) => r.type === 'bath').length;
                const bals = rs.filter((r) => r.outdoor).length;
                const on = u === active;
                return (
                  <button
                    key={u}
                    type="button"
                    className={`unit-choice ${on ? 'active' : ''}`}
                    style={on ? { borderColor: m.color, boxShadow: `inset 4px 0 0 ${m.color}` } : undefined}
                    onClick={() => pickUnit(u)}
                    aria-pressed={on}
                  >
                    <span className="uc-letter" style={{ background: on ? m.color : `${m.color}1c`, color: on ? '#fff' : m.color }}>{u}</span>
                    <span className="uc-txt">
                      <strong>{m.label} · {m.long}</strong>
                      <small>{beds} bed · {baths} bath · {bals} balcon{bals === 1 ? 'y' : 'ies'} · 1,060 sft</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <UnitSummaryCard unit={active} />

          <div className="panel-block">
            <div className="btn-row">
              <button type="button" className="btn sm accent" onClick={() => goWalk(firstRoom ? firstRoom.id : null)}>
                <Footprints size={15} /> Walk inside {meta.label}
              </button>
              <button type="button" className="btn sm" onClick={() => { useApp.setState({ isolateUnit: active }); setView('dollhouse'); }}>
                <Boxes size={15} /> Open in Dollhouse
              </button>
            </div>
            <p className="panel-hint">
              Saleable areas are as annotated on the PDF. Measured areas sum the traced room polygons inside the wall faces,
              so they sit lower — wall thickness, ducts and the share of the core are excluded.
            </p>
          </div>

          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow">Unit plan</span>
              <span className="mini-legend"><i className="lg-plan" /> {meta.label} in focus</span>
            </div>
            <Plan2D
              compact
              selectedRoomId={selectedRoomId}
              emptyRooms={emptyRooms}
              focusUnit={active}
              accent={accent}
              onRoomClick={(id) => { const r = ROOM_MAP[id]; if (r) openRoom(r); }}
            />
          </div>
        </div>
      </aside>

      {/* stage */}
      <section className="stage">
        <Viewer pickRooms labels dpr={[1, 1.6]} />
        <div className="stage-toolbar glass-bar">
          <button type="button" className={`tb-btn ${focusMode === 'unit' ? 'active' : ''}`} onClick={() => focusUnit(active)} title="Show the whole unit">
            <Layers size={15} /> <span>Unit cutaway</span>
          </button>
          <button type="button" className={`tb-btn ${focusMode === 'room' ? 'active' : ''}`} onClick={() => focusRoomCutaway(room.id)} title="Open the selected room as a cutaway">
            <ScanEye size={15} /> <span>Room cutaway</span>
          </button>
          <button type="button" className="tb-btn" onClick={topDown} title="Look straight down on this unit">
            <LayoutGrid size={15} /> <span>Top-down</span>
          </button>
          <button type="button" className="tb-btn" onClick={() => focusUnit(active)} title="Reset camera to this unit">
            <Boxes size={15} /> <span>Reset</span>
          </button>
          <button type="button" className="tb-btn" onClick={() => setView('exterior')} title="See the building from outside">
            <Building2 size={15} /> <span>Exterior</span>
          </button>
        </div>
        <div className="unit-hero-tag" style={{ borderColor: meta.color }}>
          <span className="uht-letter" style={{ background: meta.color }}>{active}</span>
          <div>
            <strong>{meta.label} · {meta.long}</strong>
            <span>1,060 sft saleable · {unitRooms.length} rooms traced</span>
          </div>
        </div>
        <FocusCrumb />
        {focusMode !== 'room' && (
          <div className="stage-chip bottom-left">Click a room in the model or on the plan to open its cutaway</div>
        )}
      </section>

      {/* right */}
      <aside className="side-panel right units-right">
        <div className="panel-scroll">
          <div className="panel-block flush">
            <RoomPicker
              fixedUnit={active}
              showTabs={false}
              title={`Rooms in ${meta.label}`}
              subtitle={`${unitRooms.length} spaces traced · click to open each cutaway`}
              selectedId={selectedRoomId}
              onSelect={openRoom}
              onFocus={openRoom}
            />
          </div>
          <div className="panel-block">
            <span className="eyebrow">Currently selected</span>
            <div className="sel-room-line">
              <span className="srl-unit" style={{ background: `${meta.color}1c`, color: meta.color }}>{active === room.unit ? active : room.unit === 'common' ? 'C' : room.unit}</span>
              <div>
                <strong>{room.name}</strong>
                <span>{room.dims} · {Math.round(room.area)} sft{room.outdoor ? ' · outdoor' : ''}</span>
              </div>
            </div>
            <FurnishSegmented roomId={room.id} size="md" />
            <div className="btn-row">
              <button type="button" className="btn sm" onClick={() => openRoom(room)}><ScanEye size={15} /> Cutaway</button>
              <button type="button" className="btn sm" onClick={() => { useApp.setState({ isolateUnit: room.unit === 'common' ? active : room.unit }); setView('explorer'); }}>
                <ArrowLeftRight size={15} /> Explorer
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
