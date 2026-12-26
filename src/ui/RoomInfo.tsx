import type { ReactNode } from 'react';
import { Armchair, Boxes, Compass, Footprints, Ruler } from 'lucide-react';
import type { Room } from '../types';
import { ROOMS, UNIT_META } from '../lib/geo';
import { useApp } from '../store';
import { ROOM_TYPE_ICON, ROOM_TYPE_LABEL, Segmented, goWalk } from './common';

export function FurnishSegmented({ roomId, size = 'sm' }: { roomId: string; size?: 'sm' | 'md' }) {
  const furnished = useApp((s) => !s.emptyRooms.includes(roomId));
  const setRoomFurnished = useApp((s) => s.setRoomFurnished);
  return (
    <Segmented
      size={size}
      value={furnished ? 'furnished' : 'empty'}
      onChange={(v) => setRoomFurnished(roomId, v === 'furnished')}
      options={[
        { value: 'empty', label: <><Boxes size={14} /> Empty</>, title: 'Architecture and built-ins only' },
        { value: 'furnished', label: <><Armchair size={14} /> Furnished</>, title: 'Full furniture, decor and lighting' },
      ]}
    />
  );
}

export function WalkButton({ roomId, label = 'Walk here', className = 'btn sm' }: { roomId: string | null; label?: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => goWalk(roomId)} title="Enter the first-person walkthrough at this room">
      <Footprints size={15} /> {label}
    </button>
  );
}

export function UnitChip({ unit }: { unit: string }) {
  const meta = UNIT_META[unit];
  return (
    <span className="unit-chip">
      <i style={{ background: meta.color }} />
      {meta.label}{unit !== 'common' ? ` · ${meta.long}` : ` · ${meta.long}`}
    </span>
  );
}

export function RoomCard({ room, children, compact = false }: { room: Room; children?: ReactNode; compact?: boolean }) {
  const Icon = ROOM_TYPE_ICON[room.type];
  return (
    <div className={`room-card ${compact ? 'compact' : ''}`}>
      <div className="room-card-top">
        <UnitChip unit={room.unit} />
        <span className="area-pill">{Math.round(room.area)} sft</span>
      </div>
      <div className="room-card-title">
        <span className="rc-ico" style={{ background: `${UNIT_META[room.unit].color}1c`, color: UNIT_META[room.unit].color }}>
          <Icon size={19} strokeWidth={1.8} />
        </span>
        <div>
          <h2>{room.name}</h2>
          <div className="rc-meta">
            <span><Ruler size={12} /> {room.dims}</span>
            <span>{ROOM_TYPE_LABEL[room.type]}{room.outdoor ? ' · Outdoor' : ''}</span>
            <span>Measured {room.area.toFixed(1)} sft</span>
          </div>
        </div>
      </div>
      {!compact && <p className="rc-desc">{room.desc}</p>}
      {!compact && room.features && (
        <div className="rc-features">
          {room.features.split(',').map((f) => (
            <span key={f.trim()} className="feat-chip">{f.trim()}</span>
          ))}
        </div>
      )}
      {children && <div className="rc-actions">{children}</div>}
    </div>
  );
}

export function UnitSummaryCard({ unit }: { unit: 'A' | 'B' | 'C' }) {
  const meta = UNIT_META[unit];
  const rooms = ROOMS.filter((r) => r.unit === unit);
  const beds = rooms.filter((r) => r.type === 'bedroom').length;
  const baths = rooms.filter((r) => r.type === 'bath').length;
  const balconies = rooms.filter((r) => r.outdoor).length;
  const living = rooms.filter((r) => r.type === 'living').length;
  const kitchens = rooms.filter((r) => r.type === 'kitchen').length;
  const measured = rooms.reduce((s, r) => s + r.area, 0);
  return (
    <div className="unit-summary" style={{ borderTopColor: meta.color }}>
      <div className="us-top">
        <span className="unit-chip"><i style={{ background: meta.color }} />{meta.label}</span>
        <span className="area-pill strong">1,060 sft saleable</span>
      </div>
      <h2>{meta.long}</h2>
      <p>{meta.blurb}</p>
      <div className="us-stats">
        <div><strong>{beds}</strong><span>Bedrooms</span></div>
        <div><strong>{baths}</strong><span>Baths</span></div>
        <div><strong>{balconies}</strong><span>Balconies</span></div>
        <div><strong>{living + kitchens}</strong><span>Living + kitchen</span></div>
      </div>
      <div className="us-foot">
        <span><Compass size={13} /> {rooms.length} rooms traced</span>
        <span>{measured.toFixed(0)} sft measured inside the plan</span>
      </div>
    </div>
  );
}
