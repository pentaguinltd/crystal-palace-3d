import { useEffect, useRef, useState } from 'react';
import {
  Armchair, BookOpen, Boxes, Building2, Columns2, Footprints, Landmark, Layers, Menu, Moon, ScanEye, SlidersHorizontal, Sun, Sunset, X,
  type LucideIcon,
} from 'lucide-react';
import type { ViewId } from './types';
import { useApp } from './store';
import { useLiveStore } from './liveStore';
import { TIME_MOODS } from './lib/finishes';
import { goWalk } from './ui/common';
import { OverviewView } from './views/OverviewView';
import { DollhouseView } from './views/DollhouseView';
import { UnitsView } from './views/UnitsView';
import { ExplorerView } from './views/ExplorerView';
import { CompareView } from './views/CompareView';
import { FurnitureView } from './views/FurnitureView';
import { ExteriorView } from './views/ExteriorView';
import { CustomizeView } from './views/CustomizeView';
import { WalkView } from './three/WalkView';

interface NavItem { id: ViewId; label: string; icon: LucideIcon; hint: string }
interface NavGroup { label: string; items: NavItem[] }

const NAV: NavGroup[] = [
  {
    label: 'Explore',
    items: [
      { id: 'overview', label: 'Building Overview', icon: Building2, hint: 'The whole project at a glance' },
      { id: 'dollhouse', label: 'Dollhouse View', icon: Boxes, hint: 'Cutaway, orbit, isolate units & rooms' },
      { id: 'walkthrough', label: '3D Walkthrough', icon: Footprints, hint: 'Walk inside at eye level' },
      { id: 'exterior', label: 'Exterior View', icon: Landmark, hint: 'Facade, roof & proposed road' },
    ],
  },
  {
    label: 'Residences',
    items: [
      { id: 'residential', label: 'Residential Units', icon: Layers, hint: 'Unit A, B & C — 1,060 sft each' },
      { id: 'explorer', label: 'Room Explorer', icon: ScanEye, hint: 'All 38 rooms, one cutaway at a time' },
      { id: 'compare', label: 'Empty vs Furnished', icon: Columns2, hint: 'Identical views, two finishes' },
    ],
  },
  {
    label: 'Design',
    items: [
      { id: 'furniture', label: 'Furniture Library', icon: Armchair, hint: 'Drag, drop, restyle, save schemes' },
      { id: 'customize', label: 'Customization Settings', icon: SlidersHorizontal, hint: 'Colours, finishes, light & mood' },
    ],
  },
];

const VIEW_META: Record<ViewId, { eyebrow: string; title: string; sub: string }> = {
  overview: { eyebrow: 'Crystal Palace · typical floor', title: 'Building Overview', sub: 'One typical floor plan, three 1,060 sft residences and a shared arrival core — rebuilt as an interactive 3D building.' },
  dollhouse: { eyebrow: 'Crystal Palace · explore', title: 'Dollhouse View', sub: 'Orbit the complete cutaway, isolate a residence or fly into any room. Toggle roofs, ceilings and walls as you go.' },
  walkthrough: { eyebrow: 'Crystal Palace · first person', title: '3D Walkthrough', sub: 'Enter from the lift lobby and walk every corridor, residence, room and balcony at eye level.' },
  residential: { eyebrow: 'Crystal Palace · residences', title: 'Residential Units', sub: 'Units A, B and C — each annotated at 1,060 sft saleable — opened up one at a time.' },
  explorer: { eyebrow: 'Crystal Palace · rooms', title: 'Room Explorer', sub: 'Every traced room as a cutaway, with its dimensions, features and furniture.' },
  compare: { eyebrow: 'Crystal Palace · compare', title: 'Empty vs Furnished', sub: 'The same geometry, camera and zoom in both views — toggle, compare side by side, and keep each room’s state.' },
  furniture: { eyebrow: 'Crystal Palace · design studio', title: 'Furniture Library', sub: 'Drag real-size pieces into rooms, restyle them, and save multiple schemes for every space.' },
  exterior: { eyebrow: 'Crystal Palace · exterior', title: 'Exterior View', sub: 'Massing seen from the proposed 20-foot road, with every assumed detail labelled.' },
  customize: { eyebrow: 'Crystal Palace · interiors', title: 'Customization Settings', sub: 'Set wall, ceiling and floor finishes, joinery, lighting and time of day — saved automatically in this browser.' },
};

const MOODS: { key: 'day' | 'evening' | 'night'; icon: LucideIcon }[] = [
  { key: 'day', icon: Sun },
  { key: 'evening', icon: Sunset },
  { key: 'night', icon: Moon },
];

function Sidebar({ view, onNavigate, onClose }: { view: ViewId; onNavigate: (v: ViewId) => void; onClose: () => void }) {
  return (
    <>
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand">
          <span className="brand-mark" aria-hidden>CP</span>
          <div className="brand-txt">
            <strong>Crystal Palace</strong>
            <span>Typical floor · 3D studio</span>
          </div>
          <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <nav className="nav">
          {NAV.map((group) => (
            <div className="nav-group" key={group.label}>
              <span className="nav-label">{group.label}</span>
              {group.items.map((it) => {
                const active = view === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    className={`nav-item ${active ? 'active' : ''}`}
                    onClick={() => onNavigate(it.id)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span className="nav-ico"><it.icon size={17} strokeWidth={1.8} /></span>
                    <span className="nav-txt">
                      <strong>{it.label}</strong>
                      <em>{it.hint}</em>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="sf-card">
            <span className="eyebrow">Traced from the sheet</span>
            <div className="sf-grid">
              <div><strong>33.6</strong><span>px / ft</span></div>
              <div><strong>38</strong><span>rooms</span></div>
              <div><strong>3 × 1,060</strong><span>sft saleable</span></div>
              <div><strong>123</strong><span>wall segments</span></div>
            </div>
            <a className="sf-link" href="reference/source-floor-plan.pdf" target="_blank" rel="noreferrer">
              <BookOpen size={13} /> Source floor plan (PDF)
            </a>
          </div>
        </div>
      </aside>
      <div className="sidebar-scrim" onClick={onClose} aria-hidden />
    </>
  );
}

function Toast() {
  const notice = useLiveStore((s) => s.notice);
  const clear = useLiveStore((s) => s.clearNotice);
  if (!notice) return null;
  return (
    <div key={notice.id} className={`toast ${notice.tone}`} role="status" aria-live="polite">
      <i className="toast-dot" />
      <span>{notice.text}</span>
      <button type="button" className="icon-btn xs" onClick={() => clear(notice.id)} aria-label="Dismiss notification"><X size={13} /></button>
    </div>
  );
}

export function App() {
  const view = useApp((s) => s.view);
  const setView = useApp((s) => s.setView);
  const timeOfDay = useApp((s) => s.custom.timeOfDay);
  const setCustom = useApp((s) => s.setCustom);
  const [navOpen, setNavOpen] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  const meta = VIEW_META[view];

  // Each view starts at the top — important on mobile where views scroll vertically.
  useEffect(() => {
    hostRef.current?.scrollTo({ top: 0, left: 0 });
  }, [view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNavOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (v: ViewId) => {
    setNavOpen(false);
    setView(v);
  };

  return (
    <div className={`app view-is-${view} ${navOpen ? 'nav-open' : ''}`}>
      <Sidebar view={view} onNavigate={navigate} onClose={() => setNavOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" onClick={() => setNavOpen(true)} aria-label="Open navigation">
            <Menu size={19} />
          </button>
          <div className="topbar-title">
            <span className="topbar-eyebrow">{meta.eyebrow}</span>
            <h1>{meta.title}</h1>
            <p>{meta.sub}</p>
          </div>
          <div className="topbar-actions">
            <div className="mood-mini" role="group" aria-label="Time of day">
              {MOODS.map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  className={timeOfDay === key ? 'active' : ''}
                  onClick={() => setCustom({ timeOfDay: key })}
                  title={`${TIME_MOODS[key].label} — ${TIME_MOODS[key].label2}`}
                  aria-label={TIME_MOODS[key].label}
                  aria-pressed={timeOfDay === key}
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn accent sm topbar-walk"
              onClick={() => { if (view === 'walkthrough') useLiveStore.getState().requestTeleport(null, Math.PI); else goWalk(null); }}
              title="Enter the first-person walkthrough at the lobby"
            >
              <Footprints size={15} />
              <span>{view === 'walkthrough' ? 'Back to lobby' : 'Walk inside'}</span>
            </button>
          </div>
        </header>

        <div ref={hostRef} className={`view-host view-host-${view}`} data-view={view}>
          {view === 'overview' && <OverviewView />}
          {view === 'dollhouse' && <DollhouseView />}
          {view === 'walkthrough' && (
            <div className="view-root walkthrough-root">
              <WalkView />
            </div>
          )}
          {view === 'residential' && <UnitsView />}
          {view === 'explorer' && <ExplorerView />}
          {view === 'compare' && <CompareView />}
          {view === 'furniture' && <FurnitureView />}
          {view === 'exterior' && <ExteriorView />}
          {view === 'customize' && <CustomizeView />}
        </div>
      </div>

      <Toast />
    </div>
  );
}
