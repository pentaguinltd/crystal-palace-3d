import { useMemo, useState } from 'react';
import { ScanEye, Search, X } from 'lucide-react';
import type { Room } from '../types';
import { ROOMS, UNIT_META } from '../lib/geo';
import { useApp } from '../store';
import { ROOM_TYPE_ICON, ROOM_TYPE_LABEL, Toggle } from './common';

type UnitKey = 'A' | 'B' | 'C' | 'common';
const UNIT_ORDER: UnitKey[] = ['A', 'B', 'C', 'common'];

export interface RoomPickerProps {
  selectedId?: string | null;
  onSelect: (room: Room) => void;
  onFocus?: (room: Room) => void;
  showFurnishedToggle?: boolean;
  searchable?: boolean;
  fixedUnit?: UnitKey;
  showTabs?: boolean;
  title?: string;
  subtitle?: string;
  dense?: boolean;
  typeFilter?: Room['type'][];
}

export function RoomPicker({
  selectedId, onSelect, onFocus, showFurnishedToggle = true, searchable = true, fixedUnit, showTabs = true, title, subtitle, dense = false, typeFilter,
}: RoomPickerProps) {
  const emptyRooms = useApp((s) => s.emptyRooms);
  const setRoomFurnished = useApp((s) => s.setRoomFurnished);
  const [tab, setTab] = useState<'all' | UnitKey>(fixedUnit ?? 'all');
  const [q, setQ] = useState('');
  const activeTab = fixedUnit ?? (tab === 'all' ? 'all' : tab);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ROOMS.filter((r) => {
      if (activeTab !== 'all' && r.unit !== activeTab) return false;
      if (typeFilter && !typeFilter.includes(r.type)) return false;
      if (!needle) return true;
      return `${r.name} ${r.unit} ${UNIT_META[r.unit].label} ${ROOM_TYPE_LABEL[r.type]}`.toLowerCase().includes(needle);
    });
  }, [activeTab, q, typeFilter]);

  const groups: { unit: UnitKey; rooms: Room[] }[] = [];
  for (const u of UNIT_ORDER) {
    const rs = filtered.filter((r) => r.unit === u);
    if (rs.length) groups.push({ unit: u, rooms: rs });
  }
  const tabs: { key: 'all' | UnitKey; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'A', label: 'A' },
    { key: 'B', label: 'B' },
    { key: 'C', label: 'C' },
    { key: 'common', label: 'Core' },
  ];
  const emptyCount = filtered.filter((r) => emptyRooms.includes(r.id)).length;

  return (
    <div className={`room-picker ${dense ? 'dense' : ''}`}>
      {(title || subtitle) && (
        <div className="picker-head">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          <span className="count-pill" title="Rooms currently set to Empty">
            {emptyCount ? `${emptyCount} empty` : 'All furnished'}
          </span>
        </div>
      )}

      {searchable && (
        <div className="search-box">
          <Search size={15} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search rooms, types, units…"
            aria-label="Search rooms"
          />
          {q && <button type="button" className="icon-btn xs" onClick={() => setQ('')} aria-label="Clear search"><X size={13} /></button>}
        </div>
      )}

      {showTabs && !fixedUnit && (
        <div className="unit-tabs" role="tablist" aria-label="Filter rooms by unit">
          {tabs.map((t) => (
            <button key={t.key} role="tab" aria-selected={activeTab === t.key} className={activeTab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
              {t.key !== 'all' && <i style={{ background: UNIT_META[t.key].color }} />}
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="picker-list">
        {groups.map((g) => {
          const meta = UNIT_META[g.unit];
          return (
            <div className="picker-group" key={g.unit}>
              {activeTab === 'all' && (
                <div className="picker-group-head">
                  <span className="pg-dot" style={{ background: meta.color }} />
                  <strong>{meta.label}</strong>
                  <span>{meta.long}</span>
                </div>
              )}
              {g.rooms.map((r) => {
                const Icon = ROOM_TYPE_ICON[r.type];
                const sel = r.id === selectedId;
                const furnished = !emptyRooms.includes(r.id);
                return (
                  <div key={r.id} className={`room-row-wrap ${sel ? 'sel' : ''}`} style={sel ? { borderColor: meta.color, boxShadow: `inset 3px 0 0 ${meta.color}` } : undefined}>
                    <button type="button" className="room-row" onClick={() => onSelect(r)} title={`${r.name} · ${r.dims} · ${Math.round(r.area)} sft`}>
                      <span className="room-ico" style={{ background: `${meta.color}1c`, color: meta.color }}>
                        <Icon size={15} strokeWidth={1.9} />
                      </span>
                      <span className="room-txt">
                        <strong>{r.name}</strong>
                        <small>{r.dims} · {Math.round(r.area)} sft{r.outdoor ? ' · Outdoor' : ''}</small>
                      </span>
                    </button>
                    {showFurnishedToggle && (
                      <Toggle small checked={furnished} onChange={(v) => setRoomFurnished(r.id, v)} label={`${furnished ? 'Empty' : 'Furnish'} ${r.name}`} />
                    )}
                    {onFocus && (
                      <button type="button" className="icon-btn xs" title={`Open ${r.name} as a room cutaway`} aria-label={`Focus ${r.name}`} onClick={() => onFocus(r)}>
                        <ScanEye size={15} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
        {!groups.length && <div className="empty-note">No rooms match “{q}”.</div>}
      </div>
    </div>
  );
}
