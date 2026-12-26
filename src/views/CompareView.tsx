import { useEffect, useState } from 'react';
import { Armchair, Boxes, Columns2, Link, Unlink } from 'lucide-react';
import type { Room } from '../types';
import { Viewer } from '../three/Viewer';
import { RoomPicker } from '../ui/RoomPicker';
import { Segmented } from '../ui/common';
import { useApp, ROOM_MAP, ROOMS } from '../store';
import { UNIT_META } from '../lib/geo';

type Mode = 'split' | 'empty' | 'furnished';
type Scope = 'room' | 'floor';

export function CompareView() {
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const accent = useApp((s) => s.custom.accentColor);

  const [mode, setMode] = useState<Mode>('split');
  const [scope, setScope] = useState<Scope>('room');
  const [sync, setSync] = useState(true);
  const [pushNonce, setPushNonce] = useState(0);

  // On entering Compare, frame the selected room as the default comparison.
  useEffect(() => {
    const st = useApp.getState();
    if (scope === 'room') st.focusRoomCutaway(st.selectedRoomId);
    else st.focusAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const room: Room = ROOM_MAP[selectedRoomId] ?? ROOMS[0];
  const meta = UNIT_META[room.unit];

  const applyMode = (m: Mode) => {
    setMode(m);
    if (m === 'split') return;
    const on = m === 'furnished';
    const st = useApp.getState();
    if (scope === 'floor') st.setAllFurnished(on);
    else st.setRoomFurnished(st.selectedRoomId, on);
  };

  const applyScope = (sc: Scope) => {
    if (sc === scope) return;
    setScope(sc);
    const st = useApp.getState();
    if (sc === 'floor') {
      st.focusAll();
      st.selectPlacement(null);
      if (mode !== 'split') st.setAllFurnished(mode === 'furnished');
    } else {
      st.focusRoomCutaway(st.selectedRoomId);
      if (mode !== 'split') st.setRoomFurnished(st.selectedRoomId, mode === 'furnished');
    }
  };

  const pickRoom = (r: Room) => {
    const st = useApp.getState();
    st.selectRoom(r.id);
    if (scope === 'room') {
      st.focusRoomCutaway(r.id);
      if (mode !== 'split') st.setRoomFurnished(r.id, mode === 'furnished');
    }
  };

  const toggleSync = (v: boolean) => {
    setSync(v);
    if (v) setPushNonce((n) => n + 1);
  };

  const contextText = scope === 'room' ? `${room.name} · ${meta.label}` : 'Whole floor · Units A, B, C & shared core';

  return (
    <div className="view-root compare-root">
      {/* left */}
      <aside className="side-panel left compare-left">
        <div className="panel-scroll">
          <div className="panel-block">
            <span className="eyebrow">Empty vs Furnished</span>
            <h3 className="panel-title">One space. Two truths.</h3>
            <p className="panel-hint">
              Empty shows the architecture with fitted elements only. Furnished layers in the interior scheme.
              Geometry, camera, zoom and plan position stay identical, so the comparison is always like-for-like.
            </p>
          </div>

          <div className="panel-block flush">
            <RoomPicker
              title="Compare a room"
              subtitle="Pick the space to compare — switch units above the list."
              selectedId={selectedRoomId}
              onSelect={pickRoom}
              showFurnishedToggle={false}
            />
          </div>

          <div className="panel-block">
            <div className="legend-block">
              <h4><Boxes size={14} /> Empty keeps</h4>
              <p>Walls, floors, windows, doors, balconies, kitchen cabinetry, fitted appliances, sanitary ware and shower screens.</p>
            </div>
            <div className="legend-block">
              <h4><Armchair size={14} /> Furnished adds</h4>
              <p>Beds, sofas, dining sets, storage, desks, rugs, curtains, artwork, plants, table lamps, pendants and styling.</p>
            </div>
          </div>
        </div>
      </aside>

      {/* main */}
      <section className="compare-main">
        <div className="compare-bar">
          <Segmented
            value={mode}
            onChange={applyMode}
            options={[
              { value: 'empty', label: <><Boxes size={14} /> Empty</>, title: 'Show only the empty room or floor' },
              { value: 'furnished', label: <><Armchair size={14} /> Furnished</>, title: 'Show the furnished scheme only' },
              { value: 'split', label: <><Columns2 size={14} /> Side by side</>, title: 'Show both, side by side' },
            ]}
          />
          <Segmented
            value={scope}
            onChange={applyScope}
            options={[
              { value: 'room', label: 'Selected room', title: 'Compare just the selected room cutaway' },
              { value: 'floor', label: 'Whole floor', title: 'Compare the entire typical floor' },
            ]}
          />
          <button
            type="button"
            className={`sync-chip ${sync ? 'on' : ''}`}
            disabled={mode !== 'split'}
            onClick={() => toggleSync(!sync)}
            title={sync ? 'Cameras are locked together — click to move each pane independently' : 'Click to lock both cameras together'}
            aria-pressed={sync}
          >
            {sync ? <Link size={14} /> : <Unlink size={14} />}
            {mode !== 'split' ? 'Sync cameras —' : sync ? 'Cameras synced' : 'Cameras independent'}
          </button>
          <div className="compare-context">
            <i style={{ background: meta.color }} />
            <strong>{contextText}</strong>
            <span>{scope === 'room' ? (emptyRooms.includes(room.id) ? 'currently saved as Empty' : 'currently saved as Furnished') : 'saved state is per room'}</span>
          </div>
        </div>

        <div className={`compare-stage mode-${mode}`}>
          {mode === 'split' ? (
            <div className="compare-panes">
              <div className="pane">
                <Viewer
                  src="compare-a"
                  forceFurnished={false}
                  labels={false}
                  pickRooms={false}
                  sync={sync}
                  pushNonce={pushNonce}
                  dpr={[1, 1.4]}
                />
                <div className="pane-tag empty">
                  <span className="pt-dot" />
                  <div>
                    <strong>Empty</strong>
                    <em>Architecture &amp; built-ins</em>
                  </div>
                </div>
              </div>
              <div className="pane">
                <Viewer
                  src="compare-b"
                  forceFurnished
                  labels={false}
                  pickRooms={false}
                  sync={sync}
                  dpr={[1, 1.4]}
                />
                <div className="pane-tag furnished">
                  <span className="pt-dot" />
                  <div>
                    <strong>Furnished</strong>
                    <em>Full interior scheme</em>
                  </div>
                </div>
              </div>
              <div className="compare-sync-badge" style={sync ? undefined : { opacity: 0.92 }}>
                {sync ? <Link size={13} /> : <Unlink size={13} />}
                {sync ? 'Drag either pane — both cameras move as one' : 'Cameras are independent — orbit each pane freely'}
              </div>
            </div>
          ) : (
            <div className="compare-single">
              <Viewer
                src="compare-single"
                forceFurnished={mode === 'furnished'}
                labels={false}
                pickRooms={false}
                dpr={[1, 1.6]}
              />
              <div className={`pane-tag ${mode === 'furnished' ? 'furnished' : 'empty'} big`}>
                <span className="pt-dot" />
                <div>
                  <strong>{mode === 'furnished' ? 'Furnished' : 'Empty'}</strong>
                  <em>{scope === 'room' ? `${room.name} · ${meta.label}` : 'Whole floor · Units A, B & C'}</em>
                </div>
              </div>
              <div className="stage-chip bottom-left">
                {scope === 'room'
                  ? `This view is persisted for ${room.name}. Switch to “Side by side” to see both at once.`
                  : 'This single view now reflects the whole floor. Edit individual rooms in the list on the left.'}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
