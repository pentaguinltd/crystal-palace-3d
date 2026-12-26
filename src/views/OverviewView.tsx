import { useState } from 'react';
import {
  ArrowRight, Boxes, Building2, Check, Columns2, Footprints, Layers, Ruler, ScanEye, Sparkles,
} from 'lucide-react';
import type { ViewId } from '../types';
import { Viewer } from '../three/Viewer';
import { Plan2D } from '../ui/Plan2D';
import { useApp } from '../store';
import { ROOMS, UNIT_META } from '../lib/geo';
import { Segmented } from '../ui/common';

const UNIT_ORDER: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];

export function OverviewView() {
  const setView = useApp((s) => s.setView);
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const [planMode, setPlanMode] = useState<'traced' | 'scan'>('traced');

  const openRoom = (id: string) => {
    const st = useApp.getState();
    st.selectRoom(id);
    st.setView('explorer');
  };

  const openUnit = (u: 'A' | 'B' | 'C') => {
    const st = useApp.getState();
    const first = ROOMS.find((r) => r.unit === u);
    useApp.setState({ isolateUnit: u, ...(first ? { selectedRoomId: first.id } : {}) });
    st.setView('residential');
  };

  const go = (v: ViewId) => setView(v);

  return (
    <div className="view-root overview-root">
      <div className="overview-scroll">
        {/* ---------------- hero ---------------- */}
        <section className="overview-hero">
          <Viewer className="overview-viewer" labels={false} pickRooms={false} dpr={[1, 1.75]} />

          <div className="hero-copy">
            <span className="hero-kicker"><Sparkles size={13} /> Typical floor · interactive 3D</span>
            <h1>Crystal Palace</h1>
            <p>
              One traced floor plan, rebuilt as a living three-dimensional building. Step through the
              lobby, open any of the 38 rooms, and dress every residence — then strip it back to bare
              architecture with a single click.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn accent lg" onClick={() => go('dollhouse')}>
                <Boxes size={17} /> Open Dollhouse <ArrowRight size={15} />
              </button>
              <button type="button" className="btn glass lg" onClick={() => { useApp.getState().setView('walkthrough'); }}>
                <Footprints size={17} /> Walk inside
              </button>
              <button type="button" className="btn glass lg" onClick={() => go('compare')}>
                <Columns2 size={17} /> Empty vs Furnished
              </button>
            </div>
          </div>

          <div className="hero-stats glass-strip">
            <div><strong>3</strong><span>Residences · A, B &amp; C</span></div>
            <div><strong>3,180</strong><span>sft saleable in total</span></div>
            <div><strong>38</strong><span>spaces traced from the plan</span></div>
            <div><strong>292</strong><span>sft shared lift, lobby &amp; stair</span></div>
            <div><strong>20′-0″</strong><span>proposed road south of site</span></div>
          </div>
        </section>

        {/* ---------------- body ---------------- */}
        <section className="overview-body">
          <div className="ov-card ov-plan-card">
            <div className="ov-card-head">
              <div>
                <span className="eyebrow">The source drawing</span>
                <h2>Typical floor plan, traced wall by wall</h2>
              </div>
              <Segmented
                size="sm"
                value={planMode}
                onChange={setPlanMode}
                options={[
                  { value: 'traced', label: 'Traced vector' },
                  { value: 'scan', label: 'Original sheet' },
                ]}
              />
            </div>
            <Plan2D
              selectedRoomId={selectedRoomId}
              onRoomClick={openRoom}
              showScan={planMode === 'scan'}
              showLabels={planMode === 'traced'}
              accent="#c0744d"
            />
            <p className="ov-note">
              {planMode === 'traced'
                ? 'Every room, wall, door swing, window opening and balcony rail below is rebuilt from the single PDF sheet at 33.6 px per foot. Click any room to open it in the Room Explorer.'
                : 'The original uploaded sheet, upright. The vector trace sits directly on top of it — switch back to “Traced vector” to inspect what was extracted.'}
            </p>
          </div>

          <div className="ov-side">
            <div className="ov-card">
              <div className="ov-card-head">
                <div>
                  <span className="eyebrow">Three residences</span>
                  <h2>1,060 sft each, one shared core</h2>
                </div>
              </div>
              <div className="ov-units">
                {UNIT_ORDER.map((u) => {
                  const meta = UNIT_META[u];
                  const rs = ROOMS.filter((r) => r.unit === u);
                  const beds = rs.filter((r) => r.type === 'bedroom').length;
                  const baths = rs.filter((r) => r.type === 'bath').length;
                  const bals = rs.filter((r) => r.outdoor).length;
                  return (
                    <button key={u} type="button" className="ov-unit" style={{ borderLeftColor: meta.color }} onClick={() => openUnit(u)}>
                      <div className="ov-unit-top">
                        <span className="unit-chip"><i style={{ background: meta.color }} />{meta.label}</span>
                        <span className="area-pill strong">1,060 sft</span>
                      </div>
                      <strong>{meta.long}</strong>
                      <span className="ov-unit-meta">{beds} bed · {baths} bath · {bals} balcon{ bals === 1 ? 'y' : 'ies' }</span>
                      <span className="ov-unit-go">Explore unit <ArrowRight size={13} /></span>
                    </button>
                  );
                })}
                <button type="button" className="ov-unit common" style={{ borderLeftColor: UNIT_META.common.color }} onClick={() => { const st = useApp.getState(); st.setView('dollhouse'); st.selectRoom('lobby'); st.focusRoomCutaway('lobby'); }}>
                  <div className="ov-unit-top">
                    <span className="unit-chip"><i style={{ background: UNIT_META.common.color }} />Common core</span>
                    <span className="area-pill">292 sft</span>
                  </div>
                  <strong>Arrival · lift, lobby &amp; dog-leg stair</strong>
                  <span className="ov-unit-meta">The shared heart of the plan, opening to all three unit doors</span>
                  <span className="ov-unit-go">Open Dollhouse <ArrowRight size={13} /></span>
                </button>
              </div>
            </div>

            <div className="ov-card trace-card">
              <div className="ov-card-head">
                <div>
                  <span className="eyebrow">Honest by design</span>
                  <h2>What comes from the PDF — and what is assumed</h2>
                </div>
              </div>
              <div className="trace-cols">
                <div className="trace-col">
                  <h4><Check size={15} /> Measured or read from the sheet</h4>
                  <ul>
                    <li>Room boundaries, names, internal dimensions &amp; areas</li>
                    <li>Wall layout, columns and service shafts</li>
                    <li>Door positions &amp; swing directions, 32 window openings</li>
                    <li>Balcony rail lines, lift door, lobby glazing and stair</li>
                    <li>Unit areas: A, B &amp; C at 1,060 sft; common 292 sft</li>
                    <li>“Proposed 20′-0″ wide road” along the south edge</li>
                  </ul>
                </div>
                <div className="trace-col assumed">
                  <h4><Ruler size={15} /> Assumed for the 3D model</h4>
                  <ul>
                    <li>Storey height (10′-0″ clear) and ground-level entry</li>
                    <li>Exterior facade relief, plinth, cornice and colours</li>
                    <li>Window sill &amp; head heights, frame profiles and glazing</li>
                    <li>Roof form, parapet, coping, rooftop plant and skylights</li>
                    <li>Balcony balustrade style, decking and door leaf designs</li>
                    <li>Every finish, light fitting and piece of furniture</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="overview-shortcuts">
          {(
            [
              { id: 'dollhouse', icon: Boxes, title: 'Dollhouse View', text: 'Orbit the cutaway, isolate Unit A, B or C, hide roofs and walls, and open each room like a doll’s house.' },
              { id: 'explorer', icon: ScanEye, title: 'Room Explorer', text: 'All 38 rooms with their dimensions, features and furniture — jump straight into a cutaway of any space.' },
              { id: 'furniture', icon: Layers, title: 'Furniture Library', text: 'Drag pieces into rooms, move and rotate them, swap colours and finishes, and save several schemes per room.' },
              { id: 'exterior', icon: Building2, title: 'Exterior View', text: 'See the massing from the proposed road, with every assumed facade and roof detail clearly labelled.' },
            ] as const
          ).map((c) => (
            <button key={c.id} type="button" className="ov-shortcut" onClick={() => go(c.id)}>
              <span className="ov-shortcut-ico"><c.icon size={19} strokeWidth={1.7} /></span>
              <strong>{c.title}</strong>
              <span>{c.text}</span>
              <em>Open <ArrowRight size={13} /></em>
            </button>
          ))}
        </section>

        <footer className="overview-foot">
          <span>Crystal Palace · Interactive 3D studio</span>
          <span>{ROOMS.length} rooms · 3 residences · 1 shared core · built from the uploaded typical floor plan</span>
        </footer>
      </div>
    </div>
  );
}
