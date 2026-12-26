import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark, Boxes, Copy, GripVertical, Info, LayoutGrid, Move, Plus, RotateCcw, RotateCw, Save, ScanEye, Search, Trash2, X,
} from 'lucide-react';
import type { Category, FurnitureDef, Placement } from '../types';
import { Viewer } from '../three/Viewer';
import { CatIcon, Field, Modal, ROOM_TYPE_ICON } from '../ui/common';
import { FurnishSegmented } from '../ui/RoomInfo';
import { useApp, ROOM_MAP, ROOMS, MAX_VARIATIONS } from '../store';
import { nearestRoom } from '../lib/geo';
import { CATALOG, CATALOG_MAP, CATEGORIES, COLOR_SWATCHES, FINISH_PRESETS } from '../data/catalog';
import { KITCHEN_COLORS, BATH_COLORS } from '../lib/finishes';
import { useLiveStore } from '../liveStore';
import { UNIT_META } from '../lib/geo';

const UNIT_ORDER: ('A' | 'B' | 'C' | 'common')[] = ['A', 'B', 'C', 'common'];

function isFinishDriven(type: string): 'kitchen' | 'bath' | null {
  if (type.startsWith('kitchen') || type === 'tall-pantry') return 'kitchen';
  if (type === 'vanity' || type === 'vanity-small') return 'bath';
  return null;
}

export function FurnitureView() {
  const placements = useApp((s) => s.placements);
  const selectedPlacementId = useApp((s) => s.selectedPlacementId);
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const variations = useApp((s) => s.variations);
  const focusMode = useApp((s) => s.focusMode);
  const accent = useApp((s) => s.custom.accentColor);
  const kitchenFinish = useApp((s) => s.custom.kitchenFinish);
  const bathFinish = useApp((s) => s.custom.bathFinish);

  const selectRoom = useApp((s) => s.selectRoom);
  const selectPlacement = useApp((s) => s.selectPlacement);
  const updatePlacement = useApp((s) => s.updatePlacement);
  const removePlacement = useApp((s) => s.removePlacement);
  const duplicatePlacement = useApp((s) => s.duplicatePlacement);
  const restoreOriginal = useApp((s) => s.restoreOriginal);
  const saveVariation = useApp((s) => s.saveVariation);
  const applyVariation = useApp((s) => s.applyVariation);
  const deleteVariation = useApp((s) => s.deleteVariation);
  const focusRoomCutaway = useApp((s) => s.focusRoomCutaway);
  const focusAll = useApp((s) => s.focusAll);

  const [cat, setCat] = useState<'all' | Category>('all');
  const [q, setQ] = useState('');
  const [saveName, setSaveName] = useState('');
  const [confirm, setConfirm] = useState<'room' | 'all' | null>(null);

  const room = ROOM_MAP[selectedRoomId] ?? ROOMS[0];
  const meta = UNIT_META[room.unit];
  const roomItems = useMemo(() => placements.filter((p) => p.roomId === room.id), [placements, room.id]);
  const roomVars = variations[room.id] ?? [];
  const sel: Placement | null = placements.find((p) => p.id === selectedPlacementId) ?? null;
  const selDef: FurnitureDef | null = sel ? CATALOG_MAP[sel.type] ?? null : null;
  const selRoom = sel ? ROOM_MAP[sel.roomId] : null;

  const library = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return CATALOG.filter((d) => {
      if (cat !== 'all' && d.category !== cat) return false;
      if (!needle) return true;
      return `${d.name} ${d.category} ${d.blurb ?? ''}`.toLowerCase().includes(needle);
    });
  }, [cat, q]);

  const addToSelectedRoom = (type: string) => {
    const st = useApp.getState();
    const def = CATALOG_MAP[type];
    const roomId = st.selectedRoomId;
    const id = st.addPlacement(type, { roomId });
    if (id) useLiveStore.getState().notify(`Added ${def?.name ?? 'piece'} to ${ROOM_MAP[roomId]?.name ?? 'room'}`, 'ok');
  };

  const handleDrop = (type: string, x: number, z: number) => {
    const def = CATALOG_MAP[type];
    if (!def) return;
    const target = nearestRoom(x, z);
    const st = useApp.getState();
    const id = st.addPlacement(type, { roomId: target.id, x, z });
    if (!id) return;
    st.selectRoom(target.id);
    useLiveStore.getState().notify(`Placed ${def.name} in ${target.name} — drag it to fine-tune`, 'ok');
  };

  const handleSaveVariation = () => {
    const ok = saveVariation(room.id, saveName);
    if (ok) setSaveName('');
  };

  const switchRoom = (id: string) => {
    selectRoom(id);
    selectPlacement(null);
    if (focusMode === 'room') focusRoomCutaway(id);
  };

  const driven = sel ? isFinishDriven(sel.type) : null;
  const lockedFinishColor = driven === 'kitchen' ? KITCHEN_COLORS[kitchenFinish] : driven === 'bath' ? BATH_COLORS[bathFinish] : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') selectPlacement(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectPlacement]);

  return (
    <div className="view-root workspace-root furniture-root">
      {/* ---------------- library ---------------- */}
      <aside className="side-panel left furniture-left">
        <div className="panel-scroll">
          <div className="panel-block">
            <span className="eyebrow">Furniture library</span>
            <h3 className="panel-title">Drag, drop &amp; style</h3>
            <p className="panel-hint">
              Drag a piece straight into the 3D scene, or click to add it to <strong>{room.name}</strong>.
              Everything you add can be moved, rotated, recoloured and saved as a scheme.
            </p>
          </div>

          <div className="panel-block sticky-tools">
            <div className="search-box">
              <Search size={15} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the library…" aria-label="Search furniture" />
              {q && <button type="button" className="icon-btn xs" onClick={() => setQ('')} aria-label="Clear search"><X size={13} /></button>}
            </div>
            <div className="lib-cats" role="tablist" aria-label="Furniture categories">
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={`chip sm ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="panel-block flush">
            <div className="lib-grid">
              {library.map((d) => (
                <button
                  key={d.type}
                  type="button"
                  className="lib-item"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', d.type);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => addToSelectedRoom(d.type)}
                  title={`${d.blurb ?? d.name} — drag into the scene, or click to add to ${room.name}`}
                >
                  <span className="lib-ico" style={{ color: d.colors[0], background: `${d.colors[0]}22` }}>
                    <CatIcon name={d.icon} size={20} />
                  </span>
                  <span className="lib-txt">
                    <strong>{d.name}</strong>
                    <small>{d.w}′ × {d.d}′{d.builtin ? ' · built-in' : ''}</small>
                  </span>
                  <span className="lib-grip"><GripVertical size={13} /></span>
                  <span className="lib-add"><Plus size={14} /></span>
                </button>
              ))}
              {library.length === 0 && <div className="empty-note">No pieces match “{q}”.</div>}
            </div>
            <p className="lib-foot">{library.length} of {CATALOG.length} pieces shown · drag any card into the scene</p>
          </div>
        </div>
      </aside>

      {/* ---------------- stage ---------------- */}
      <section className="stage furniture-stage">
        <Viewer interactive pickRooms labels={false} onDropItem={handleDrop} dpr={[1, 1.6]} />

        <div className="stage-toolbar glass-bar">
          <button
            type="button"
            className={`tb-btn ${focusMode === 'room' ? 'active' : ''}`}
            onClick={() => focusRoomCutaway(room.id)}
            title={`Open ${room.name} as a cutaway for precise editing`}
          >
            <ScanEye size={15} /> <span>Edit {room.name}</span>
          </button>
          <button
            type="button"
            className={`tb-btn ${focusMode === 'all' ? 'active' : ''}`}
            onClick={() => focusAll()}
            title="See all rooms from above"
          >
            <Boxes size={15} /> <span>Whole floor</span>
          </button>
          <button
            type="button"
            className="tb-btn"
            onClick={() => { const st = useApp.getState(); st.focusRoomCutaway(st.selectedRoomId); st.requestCamera({ pos: [ROOM_MAP[st.selectedRoomId].label[0], 34, ROOM_MAP[st.selectedRoomId].label[1] + 14], target: [ROOM_MAP[st.selectedRoomId].label[0], 0, ROOM_MAP[st.selectedRoomId].label[1]] }, 'furniture-top'); }}
            title="Look down on the selected room"
          >
            <LayoutGrid size={15} /> <span>Plan view</span>
          </button>
          <span className="tb-sep" />
          <span className="tb-note"><Move size={14} /> Click to select · drag to move</span>
        </div>

        <div className="stage-chip bottom-left">
          <i style={{ background: meta.color }} /> Editing <strong>{room.name}</strong> · {meta.label} · {roomItems.length} pieces
        </div>
      </section>

      {/* ---------------- inspector ---------------- */}
      <aside className="side-panel right furniture-right">
        <div className="panel-scroll">
          {/* selected piece inspector */}
          {sel && selDef && (
            <div className="panel-block inspector">
              <div className="insp-head">
                <span className="insp-ico" style={{ color: sel.color, background: `${sel.color}22` }}><CatIcon name={selDef.icon} size={20} /></span>
                <div className="insp-title">
                  <span className="eyebrow">Selected piece</span>
                  <strong>{selDef.name}</strong>
                  <span>{selRoom?.name ?? 'Room'} · {selDef.w}′ × {selDef.d}′{selDef.builtin ? ' · built-in' : ''}</span>
                </div>
                <button type="button" className="icon-btn" onClick={() => selectPlacement(null)} aria-label="Deselect piece" title="Deselect (Esc)"><X size={16} /></button>
              </div>

              <div className="insp-grid">
                <div className="insp-stat"><span>Position X</span><strong>{sel.x.toFixed(1)} ft</strong></div>
                <div className="insp-stat"><span>Position Z</span><strong>{sel.z.toFixed(1)} ft</strong></div>
                <div className="insp-stat"><span>Facing</span><strong>{Math.round(((sel.rot % 360) + 360) % 360)}°</strong></div>
                <div className="insp-stat"><span>Size</span><strong>{Math.round(sel.scale * 100)}%</strong></div>
              </div>

              <Field label="Rotate">
                <div className="rot-row">
                  <button type="button" className="icon-btn boxed" onClick={() => updatePlacement(sel.id, { rot: (sel.rot - 45 + 360) % 360 })} title="Rotate 45° anticlockwise"><RotateCcw size={15} /></button>
                  <input
                    type="range"
                    min={0}
                    max={345}
                    step={5}
                    value={Math.round((((sel.rot % 360) + 360) % 360) / 5) * 5 % 360}
                    onChange={(e) => updatePlacement(sel.id, { rot: Number(e.target.value) })}
                    aria-label="Rotation angle"
                  />
                  <button type="button" className="icon-btn boxed" onClick={() => updatePlacement(sel.id, { rot: (sel.rot + 45) % 360 })} title="Rotate 45° clockwise"><RotateCw size={15} /></button>
                </div>
              </Field>

              <Field label={selDef.resizable ? 'Resize' : 'Resize — fixed for this piece'}>
                <div className="rot-row">
                  <input
                    type="range"
                    min={selDef.resizable ? 0.6 : 1}
                    max={selDef.resizable ? 1.7 : 1}
                    step={0.05}
                    value={sel.scale}
                    disabled={!selDef.resizable}
                    onChange={(e) => updatePlacement(sel.id, { scale: Number(e.target.value) })}
                    aria-label="Scale"
                  />
                  <button type="button" className="btn xs" disabled={!selDef.resizable || Math.abs(sel.scale - 1) < 0.001} onClick={() => updatePlacement(sel.id, { scale: 1 })}>Reset</button>
                </div>
                {!selDef.resizable && <p className="panel-hint tight">Rugs, curtains and pendants can be resized; case goods keep their real-world dimensions.</p>}
              </Field>

              {driven ? (
                <div className="insp-note">
                  <Info size={14} />
                  <div>
                    <strong>{driven === 'kitchen' ? 'Kitchen cabinets' : 'Bath vanity'} follow your finish palette</strong>
                    <span>
                      Current colour <i className="inline-dot" style={{ background: lockedFinishColor ?? sel.color }} /> {lockedFinishColor}
                      {' '}· change it in Customization Settings.
                    </span>
                  </div>
                </div>
              ) : (
                <Field label="Upholstery / finish colour">
                  <div className="swatch-row">
                    {COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`swatch sm ${sel.color.toLowerCase() === c.toLowerCase() ? 'active' : ''}`}
                        style={{ background: c }}
                        onClick={() => updatePlacement(sel.id, { color: c })}
                        title={c}
                        aria-label={`Colour ${c}`}
                      />
                    ))}
                  </div>
                  {!selDef.colors.some((c) => c.toLowerCase() === sel.color.toLowerCase()) && (
                    <p className="panel-hint tight">Custom colour {sel.color} · suggested palette for this piece: {selDef.colors.slice(0, 5).join(', ')}</p>
                  )}
                </Field>
              )}

              <Field label={`Material · ${selDef.finishKind}`}>
                <div className="finish-row">
                  {FINISH_PRESETS[selDef.finishKind].map((f) => (
                    <button key={f} type="button" className={`chip sm ${sel.finish === f ? 'active' : ''}`} onClick={() => updatePlacement(sel.id, { finish: f })}>{f}</button>
                  ))}
                </div>
              </Field>

              <div className="insp-actions">
                <button type="button" className="btn sm grow" onClick={() => duplicatePlacement(sel.id)}><Copy size={15} /> Duplicate</button>
                <button type="button" className="btn sm grow danger-ghost" onClick={() => removePlacement(sel.id)}><Trash2 size={15} /> Delete</button>
              </div>
            </div>
          )}

          {/* room workspace */}
          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow">{sel ? 'Room workspace' : 'Selected room'}</span>
              <span className="count-pill" style={{ borderColor: `${meta.color}66` }}><i className="inline-dot" style={{ background: meta.color }} />{meta.label}</span>
            </div>
            <div className="room-select-row">
              <span className="insp-ico" style={{ color: meta.color, background: `${meta.color}1c` }}>
                {(() => { const Icon = ROOM_TYPE_ICON[room.type]; return <Icon size={20} />; })()}
              </span>
              <div className="room-select-txt">
                <select value={room.id} onChange={(e) => switchRoom(e.target.value)} aria-label="Choose the room to edit">
                  {UNIT_ORDER.map((u) => (
                    <optgroup key={u} label={UNIT_META[u].label} style={{ color: UNIT_META[u].color }}>
                      {ROOMS.filter((r) => r.unit === u).map((r) => (
                        <option key={r.id} value={r.id}>{r.name} · {r.dims} · {Math.round(r.area)} sft</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span>{room.dims} · {Math.round(room.area)} sft{room.outdoor ? ' · outdoor' : ''} · {roomItems.length} pieces</span>
              </div>
            </div>
            <FurnishSegmented roomId={room.id} size="md" />
            {emptyRooms.includes(room.id) && (
              <p className="panel-hint tight">This room is set to Empty — loose furniture is hidden. Adding a piece or switching to Furnished brings them back.</p>
            )}
          </div>

          {/* pieces in room */}
          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow">Pieces in {room.name}</span>
              <span className="count-pill">{roomItems.length}</span>
            </div>
            <div className="pieces-list">
              {roomItems.length === 0 && <div className="empty-note">Nothing here yet. Drag a piece from the library into this room.</div>}
              {roomItems.map((p) => {
                const def = CATALOG_MAP[p.type];
                if (!def) return null;
                const active = p.id === selectedPlacementId;
                return (
                  <div key={p.id} className={`piece-row ${active ? 'active' : ''}`} style={active ? { borderColor: accent } : undefined}>
                    <button type="button" className="piece-main" onClick={() => selectPlacement(p.id)} title={`Select ${def.name}`}>
                      <span className="cr-ico" style={{ color: p.color, background: `${p.color}1f` }}><CatIcon name={def.icon} size={14} /></span>
                      <span className="cr-name">{def.name}</span>
                      {def.builtin && <em className="tag builtin">Built-in</em>}
                    </button>
                    <button type="button" className="icon-btn xs danger" onClick={() => removePlacement(p.id)} title={`Remove ${def.name}`} aria-label={`Remove ${def.name}`}><Trash2 size={14} /></button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* variations */}
          <div className="panel-block">
            <div className="block-head">
              <span className="eyebrow"><Bookmark size={13} /> Saved variations</span>
              <span className="count-pill">{roomVars.length} / {MAX_VARIATIONS}</span>
            </div>
            <p className="panel-hint tight">Capture this room&rsquo;s current layout as a named scheme. Apply it any time to bring every piece back exactly.</p>
            <div className="save-row">
              <input
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSaveVariation(); }}
                placeholder={`e.g. ${room.type === 'bedroom' ? 'Calm linen scheme' : room.type === 'living' ? 'Reading corner' : 'Scheme ' + (roomVars.length + 1)}`}
                aria-label="Variation name"
                maxLength={40}
              />
              <button type="button" className="btn sm accent" onClick={handleSaveVariation}><Save size={15} /> Save</button>
            </div>
            <div className="var-list">
              {roomVars.length === 0 && <div className="empty-note">No saved variations for this room yet.</div>}
              {roomVars.map((v) => (
                <div className="var-row" key={v.id}>
                  <div className="var-txt">
                    <strong>{v.name}</strong>
                    <span>{v.items.length} pieces · {new Date(v.savedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  </div>
                  <button type="button" className="btn xs accent-soft" onClick={() => applyVariation(room.id, v.id)} title="Apply this saved variation">Apply</button>
                  <button type="button" className="icon-btn xs danger" onClick={() => deleteVariation(room.id, v.id)} title="Delete variation" aria-label={`Delete ${v.name}`}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          {/* restore */}
          <div className="panel-block">
            <span className="eyebrow">Restore</span>
            <div className="btn-col">
              <button type="button" className="btn sm" onClick={() => setConfirm('room')}><RotateCcw size={15} /> Restore original {room.name} layout</button>
              <button type="button" className="btn sm" onClick={() => setConfirm('all')}><RotateCcw size={15} /> Restore every room to original</button>
            </div>
            <p className="panel-hint tight">Restoring a room replaces its pieces with the original design layout. Your colour palette and finishes are untouched.</p>
          </div>

          <div className="panel-block">
            <div className="viewer-keys">
              <span><kbd>Click</kbd> select piece or room</span>
              <span><kbd>Drag piece</kbd> move within room</span>
              <span><kbd>Esc</kbd> deselect</span>
            </div>
          </div>
        </div>
      </aside>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        eyebrow="Confirm reset"
        title={confirm === 'all' ? 'Restore every room to its original layout?' : `Restore the original ${room.name} layout?`}
      >
        <p className="modal-text">
          {confirm === 'all'
            ? 'Every room goes back to the original scheme. All saved variations, added furniture and empty states are cleared. Your finishes, colours and lighting settings are kept.'
            : `Any edits to pieces in ${room.name} are replaced by the original layout for this room. Saved variations for the room are kept.`}
        </p>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={() => setConfirm(null)}>Cancel</button>
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              if (confirm === 'all') restoreOriginal();
              else if (confirm === 'room') restoreOriginal(room.id);
              setConfirm(null);
            }}
          >
            <RotateCcw size={15} /> {confirm === 'all' ? 'Restore all rooms' : 'Restore this room'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
