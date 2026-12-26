import { useState } from 'react';
import {
  Boxes, Building2, Camera, Check, Compass, Footprints, Grid2x2, Info, Landmark, RotateCw, ScanEye, Sun, TriangleAlert,
} from 'lucide-react';
import { Viewer } from '../three/Viewer';
import { useApp, CAM_PRESETS } from '../store';
import { goWalk } from '../ui/common';

type CamKey = 'south' | 'corner' | 'aerial';

export function ExteriorView() {
  const autoRotate = useApp((s) => s.autoRotate);
  const setVisibility = useApp((s) => s.setVisibility);
  const requestCamera = useApp((s) => s.requestCamera);
  const setView = useApp((s) => s.setView);
  const [cam, setCam] = useState<CamKey>('south');

  const pickCam = (k: CamKey) => {
    setCam(k);
    if (k === 'south') requestCamera(CAM_PRESETS.exterior, 'ext-south');
    else if (k === 'corner') requestCamera(CAM_PRESETS.exteriorCorner, 'ext-corner');
    else requestCamera(CAM_PRESETS.overview, 'ext-aerial');
  };

  return (
    <div className="view-root workspace-root exterior-root">
      <section className="stage exterior-stage">
        <Viewer labels={false} pickRooms={false} autoRotate={autoRotate} dpr={[1, 1.7]} />

        <div className="stage-toolbar glass-bar">
          <button type="button" className={`tb-btn ${cam === 'south' ? 'active' : ''}`} onClick={() => pickCam('south')} title="Look north from the proposed road">
            <Camera size={15} /> <span>South approach</span>
          </button>
          <button type="button" className={`tb-btn ${cam === 'corner' ? 'active' : ''}`} onClick={() => pickCam('corner')} title="Three-quarter corner view">
            <Landmark size={15} /> <span>Corner view</span>
          </button>
          <button type="button" className={`tb-btn ${cam === 'aerial' ? 'active' : ''}`} onClick={() => pickCam('aerial')} title="Aerial overview">
            <Grid2x2 size={15} /> <span>Aerial</span>
          </button>
          <button
            type="button"
            className={`tb-btn ${autoRotate ? 'active' : ''}`}
            onClick={() => setVisibility('autoRotate', !autoRotate)}
            title="Slowly orbit the whole building"
          >
            <RotateCw size={15} /> <span>Street orbit</span>
          </button>
        </div>

        <div className="ext-caption">
          <div className="ext-cap-top">
            <span className="eyebrow"><Compass size={12} /> {cam === 'south' ? 'South elevation · from the proposed road' : cam === 'corner' ? 'South-east corner · three-quarter view' : 'Aerial overview · from above'}</span>
            <span className="assume-badge"><TriangleAlert size={12} /> Exterior details are assumed</span>
          </div>
          <strong>Crystal Palace · typical floor massing</strong>
          <p>Footprint, openings and balcony rhythm come from the PDF. Facade relief, roofs and heights are interpretive — details on the right.</p>
        </div>

        <div className="ext-road-tag">
          <span className="road-line" />
          PROPOSED 20′-0″ WIDE ROAD · SOUTH
        </div>
      </section>

      <aside className="side-panel right exterior-side">
        <div className="panel-scroll">
          <div className="panel-block">
            <span className="eyebrow">Exterior view</span>
            <h3 className="panel-title">A single-storey pavilion on a 20-foot road</h3>
            <p className="panel-hint">
              Because the uploaded PDF contains only a typical floor plan — no elevations, sections or roof plan — the
              exterior is built from the plan outward. Everything that could be measured stays faithful; everything
              invented is listed below.
            </p>
            <div className="ext-facts">
              <div><strong>74.25 × 57.76 ft</strong><span>Traced footprint · 22.6 × 17.6 m</span></div>
              <div><strong>3 units + core</strong><span>All ground-floor entries on the south side</span></div>
            </div>
          </div>

          <div className="panel-block">
            <h4 className="sec-title ok"><Check size={15} /> From the PDF</h4>
            <ul className="check-list">
              <li>Building outline and the full internal wall layout</li>
              <li>32 window openings and their positions on the walls</li>
              <li>Doors, entry doors and balcony/verandah rail lines</li>
              <li>Balconies wrapping the south edge and the east, west &amp; north corners</li>
              <li>Saleable areas: Units A, B and C at 1,060 sft; common core 292 sft</li>
              <li>Lift door, lobby glazing and stair position</li>
              <li>Road note along the south: “Proposed 20′-0″ wide road”</li>
            </ul>
          </div>

          <div className="panel-block assumed-block">
            <h4 className="sec-title warn"><TriangleAlert size={15} /> Assumed for 3D — not in the PDF</h4>
            <ul className="assume-list">
              <li>
                <strong>Facade &amp; massing</strong>
                <span>Walls are extruded straight up from the traced plan. Plinth, cornice band, recessed panels, entrance canopies and the warm plaster finish are an interpretive facade design.</span>
              </li>
              <li>
                <strong>Storey height</strong>
                <span>A single storey with a 10′-0″ clear ceiling, slabs and parapet is assumed. The PDF gives no heights or upper-floor information.</span>
              </li>
              <li>
                <strong>Window sills, heads &amp; frames</strong>
                <span>Sill and head heights are invented: 2′-7″–7′-7″ for standard windows, 4′-4″–7′-6″ for high-level windows, near full-height for patio doors. Frame profiles and glazing tint are assumed.</span>
              </li>
              <li>
                <strong>Windows’ mullion pattern</strong>
                <span>Mullion counts and transoms are a design choice; the plan only marks each opening.</span>
              </li>
              <li>
                <strong>Ground-level entry</strong>
                <span>Unit doors and the lobby glazing sit on the plan, but the approach from the road, thresholds and the main entrance canopy are assumed so the building can be walked at eye level.</span>
              </li>
              <li>
                <strong>Roof &amp; rooftop</strong>
                <span>Flat roof, parapet walls with pale coping, stair and lift overruns, plant units and two skylight strips are illustrative — the sheet shows no roof above the typical floor.</span>
              </li>
              <li>
                <strong>Balconies</strong>
                <span>Frameless-look glass balustrades with slim dark posts, timber-look decking and metal handrails are a contemporary design proposal based on the rail lines.</span>
              </li>
              <li>
                <strong>Landscape &amp; site</strong>
                <span>Paved forecourt, footpath, kerbs, lane markings and plans flanking the plaza are assumed; only the 20′-0″ road width is stated on the plan. Daylight and lamp levels are stylised.</span>
              </li>
            </ul>
          </div>

          <div className="panel-block">
            <span className="eyebrow">Keep exploring</span>
            <div className="btn-col">
              <button type="button" className="btn sm accent" onClick={() => { useApp.getState().setView('dollhouse'); }}><Boxes size={15} /> Open Dollhouse cutaway</button>
              <button type="button" className="btn sm" onClick={() => goWalk(null)}><Footprints size={15} /> Walk inside from the lobby</button>
              <button type="button" className="btn sm" onClick={() => { const st = useApp.getState(); st.setView('dollhouse'); st.selectRoom('lobby'); st.focusRoomCutaway('lobby'); }}><ScanEye size={15} /> Inspect the arrival lobby</button>
              <button type="button" className="btn sm" onClick={() => setView('customize')}><Sun size={15} /> Restyle colours &amp; mood</button>
            </div>
          </div>

          <div className="panel-block">
            <div className="note-card">
              <Info size={15} />
              <p>
                Use the <strong>Daylight · Golden hour · Night</strong> switch in the top bar to see the facade and
                glazing behave at different times of day. Colours are controlled in Customization Settings.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
