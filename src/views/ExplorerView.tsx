import {
  ArrowLeftRight, Boxes, Columns2, Footprints, LayoutGrid, RotateCcw, Ruler, ScanEye, Sofa, Sparkles,
} from 'lucide-react';
import { Viewer } from '../three/Viewer';
import { Plan2D } from '../ui/Plan2D';
import { RoomPicker } from '../ui/RoomPicker';
import { FurnishSegmented, RoomCard, WalkButton } from '../ui/RoomInfo';
import { FocusCrumb } from './DollhouseView';
import { useApp, ROOM_MAP, ROOMS, roomBounds } from '../store';
import { CATALOG_MAP } from '../data/catalog';
import { roomCam } from '../lib/camera';
import { CAT_ICONS } from '../ui/common';

export function ExplorerView() {
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const placements = useApp((s) => s.placements);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const focusMode = useApp((s) => s.focusMode);
  const accent = useApp((s) => s.custom.accentColor);
  const selectRoom = useApp((s) => s.selectRoom);
  const focusRoomCutaway = useApp((s) => s.focusRoomCutaway);
  const focusAll = useApp((s) => s.focusAll);
  const requestCamera = useApp((s) => s.requestCamera);
  const setView = useApp((s) => s.setView);

  const room = ROOM_MAP[selectedRoomId] ?? ROOMS[0];
  const roomItems = placements.filter((p) => p.roomId === room.id);
  const builtins = roomItems.filter((p) => CATALOG_MAP[p.type]?.builtin);
  const loose = roomItems.filter((p) => !CATALOG_MAP[p.type]?.builtin);
  const isEmpty = emptyRooms.includes(room.id);

  const explore = (id: string) => {
    selectRoom(id);
    focusRoomCutaway(id);
  };

  const topView = () => {
    const b = roomBounds(room);
    const span = Math.max(b.w, b.d, 4);
    requestCamera({ pos: [b.cx, span * 2.2 + 12, b.cz + 0.03], target: [b.cx, 0.2, b.cz] }, `room-top-${room.id}`);
  };

  const angleView = () => requestCamera(roomCam(room), `room-${room.id}`);

  const compareRoom = () => {
    setView('compare');
  };

  return (
    <div className="view-root workspace-root">
      {/* left */}
      <aside className="side-panel left explorer-left">
        <div className="panel-scroll">
          <div className="panel-block flush">
            <RoomPicker
              title="Room Explorer"
              subtitle="38 traced spaces. Click a room to open its cutaway; use the switch to empty or furnish it."
              selectedId={selectedRoomId}
              onSelect={(r) => explore(r.id)}
              onFocus={(r) => explore(r.id)}
            />
          </div>
          <div className="panel-block">
            <p className="panel-hint">
              The cutaway keeps the selected room&rsquo;s walls, windows and doors, removes the ceiling and opens the
              south-facing side toward the camera. Structural columns and service shafts stay for orientation.
            </p>
          </div>
        </div>
      </aside>

      {/* stage */}
      <section className="stage">
        <Viewer pickRooms labels dpr={[1, 1.6]} />
        <div className="stage-toolbar glass-bar">
          <button type="button" className={`tb-btn ${focusMode === 'room' ? 'active' : ''}`} onClick={() => focusRoomCutaway(room.id)} title="Open cutaway of this room">
            <ScanEye size={15} /> <span>Cutaway</span>
          </button>
          <button type="button" className="tb-btn" onClick={angleView} title="Reset three-quarter view">
            <RotateCcw size={15} /> <span>3/4 view</span>
          </button>
          <button type="button" className="tb-btn" onClick={topView} title="Top-down plan view of this room">
            <LayoutGrid size={15} /> <span>Top-down</span>
          </button>
          <button type="button" className={`tb-btn ${focusMode === 'all' ? 'active' : ''}`} onClick={() => focusAll()} title="Pull back to the whole floor">
            <Boxes size={15} /> <span>Whole floor</span>
          </button>
        </div>
        <FocusCrumb />
        <div className="stage-chip bottom-left room-chip-live">
          <i style={{ background: accent }} /> {room.name} · {emptyRooms.includes(room.id) ? 'Empty' : 'Furnished'} · {room.dims}
        </div>
      </section>

      {/* right */}
      <aside className="side-panel right explorer-right">
        <div className="panel-scroll">
          <RoomCard room={room}>
            <FurnishSegmented roomId={room.id} size="md" />
            <div className="btn-row">
              <WalkButton roomId={room.id} />
              <button type="button" className="btn sm" onClick={compareRoom} title="Compare this room empty vs furnished">
                <Columns2 size={15} /> Compare
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => { useApp.setState({ isolateUnit: room.unit === 'common' ? 'all' : room.unit }); setView('furniture'); }}
                title="Edit this room's furniture"
              >
                <Sofa size={15} /> Furnish
              </button>
            </div>
          </RoomCard>

          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow">Room contents</span>
              <span className="count-pill">{roomItems.length} pieces</span>
            </div>
            <div className="content-stats">
              <div>
                <strong>{builtins.length}</strong>
                <span>Built-ins {emptyRooms.includes(room.id) ? '(shown in Empty)' : ''}</span>
              </div>
              <div>
                <strong>{loose.length}</strong>
                <span>Loose furniture &amp; decor {emptyRooms.includes(room.id) ? '(hidden in Empty)' : ''}</span>
              </div>
            </div>
            <div className="content-list">
              {roomItems.length === 0 && <div className="empty-note">No furniture placed in this room yet. Use the Furniture Library to dress it.</div>}
              {roomItems.map((p) => {
                const def = CATALOG_MAP[p.type];
                if (!def) return null;
                const Icon = CAT_ICONS[def.icon] ?? Sofa;
                return (
                  <div className="content-row" key={p.id}>
                    <span className="cr-ico" style={{ color: p.color, background: `${p.color}1f` }}><Icon size={14} /></span>
                    <span className="cr-name">{def.name}</span>
                    {def.builtin ? <em className="tag builtin">Built-in</em> : <em className={`tag ${isEmpty ? 'hidden-tag' : ''}`}>{isEmpty ? 'Hidden' : 'Loose'}</em>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow">Located on the plan</span>
              <span className="mini-legend"><i className="lg-plan" /> selected room</span>
            </div>
            <Plan2D
              compact
              selectedRoomId={selectedRoomId}
              emptyRooms={emptyRooms}
              focusUnit={focusMode === 'unit' ? room.unit : 'all'}
              accent={accent}
              onRoomClick={explore}
            />
            <p className="panel-hint">Click any room on the plan to explore it. Selected room is outlined in the accent colour.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
