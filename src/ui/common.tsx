import { useEffect, type ReactNode } from 'react';
import {
  Archive, Armchair, Bath, BedDouble, BookOpen, Boxes, Briefcase, CookingPot, Footprints, Lamp, Leaf, Package, Refrigerator, ShowerHead, Sofa, Square,
  Table2, Toilet, Tv, Utensils, X, type LucideIcon,
} from 'lucide-react';
import type { Room } from '../types';
import { UNIT_META } from '../lib/geo';
import { useApp } from '../store';
import { useLiveStore } from '../liveStore';

export const CAT_ICONS: Record<string, LucideIcon> = {
  BedDouble, Archive, Lamp, Armchair, Sofa, Table2, Tv, Utensils, BookOpen, Square, CookingPot, Refrigerator, Package, Toilet, Bath, ShowerHead, Briefcase,
};

export function CatIcon({ name, size = 18 }: { name: string; size?: number }) {
  const I = CAT_ICONS[name] ?? Square;
  return <I size={size} strokeWidth={1.7} />;
}

export const ROOM_TYPE_ICON: Record<Room['type'], LucideIcon> = {
  bedroom: BedDouble, bath: Bath, living: Sofa, kitchen: CookingPot, circulation: Footprints, balcony: Leaf, core: Boxes,
};

export const ROOM_TYPE_LABEL: Record<Room['type'], string> = {
  bedroom: 'Bedroom', bath: 'Bath', living: 'Living', kitchen: 'Kitchen', circulation: 'Circulation', balcony: 'Balcony', core: 'Core',
};

export function unitLabel(unit: string) {
  return UNIT_META[unit]?.label ?? unit;
}

export function goWalk(roomId?: string | null) {
  const app = useApp.getState();
  app.setView('walkthrough');
  useLiveStore.getState().requestTeleport(roomId ?? null);
}

/* ------------------------------------------------------------------ */
export function Toggle({ checked, onChange, label, small, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; small?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`switch ${checked ? 'on' : ''} ${small ? 'sm' : ''}`}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
    >
      <span className="switch-knob" />
    </button>
  );
}

interface SegOpt<T extends string> { value: T; label: ReactNode; title?: string }
export function Segmented<T extends string>({ value, options, onChange, size = 'md', tone = 'light', className = '' }: {
  value: T; options: SegOpt<T>[]; onChange: (v: T) => void; size?: 'sm' | 'md'; tone?: 'light' | 'glass' | 'dark'; className?: string;
}) {
  return (
    <div className={`segmented ${size} ${tone} ${className}`} role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} title={o.title} className={o.value === value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({ active, onClick, children, tone = 'light', title }: { active?: boolean; onClick?: () => void; children: ReactNode; tone?: 'light' | 'glass'; title?: string }) {
  return (
    <button type="button" className={`chip ${tone} ${active ? 'active' : ''}`} onClick={onClick} title={title} aria-pressed={active}>
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, eyebrow, children, wide }: { open: boolean; onClose: () => void; title: string; eyebrow?: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal-card ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h3>{title}</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Swatch({ color, active, onClick, title, size = 'md' }: { color: string; active?: boolean; onClick?: () => void; title?: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button type="button" className={`swatch ${size} ${active ? 'active' : ''}`} style={{ background: color }} onClick={onClick} title={title ?? color} aria-label={title ?? color} aria-pressed={active} />
  );
}

export function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="toggle-row">
      <div>
        <strong>{label}</strong>
        {hint && <span>{hint}</span>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}
