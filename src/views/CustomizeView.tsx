import { useState } from 'react';
import {
  Boxes, Check, Eye, Grid2x2, Info, LayoutGrid, Moon, Palette, RotateCcw, Save, SlidersHorizontal, Sun, Sunrise, Sunset, Trash2, TriangleAlert,
} from 'lucide-react';
import type { CustomSettings } from '../types';
import { Viewer } from '../three/Viewer';
import { Modal, Swatch, Toggle, ToggleRow } from '../ui/common';
import { useApp, CAM_PRESETS, ROOMS } from '../store';
import {
  ACCENT_SWATCHES, BATH_FINISHES, CEILING_SWATCHES, DOOR_FINISHES, FLOOR_STYLES, KITCHEN_FINISHES, TIME_MOODS, WALL_SWATCHES, WINDOW_FRAMES,
} from '../lib/finishes';

type MoodKey = CustomSettings['timeOfDay'];

const MOOD_ICON: Record<MoodKey, typeof Sun> = { day: Sun, evening: Sunset, night: Moon };
const MOOD_ORDER: MoodKey[] = ['day', 'evening', 'night'];

function ColorField({ label, value, swatches, onChange, hint }: {
  label: string; value: string; swatches: string[]; onChange: (c: string) => void; hint?: string;
}) {
  const isCustom = !swatches.some((s) => s.toLowerCase() === value.toLowerCase());
  return (
    <div className="color-field">
      <div className="cf-head">
        <span className="field-label">{label}</span>
        <span className="cf-value"><i style={{ background: value }} />{value.toUpperCase()}{isCustom ? ' · custom' : ''}</span>
      </div>
      <div className="swatch-row wide">
        {swatches.map((c) => (
          <Swatch key={c} color={c} active={value.toLowerCase() === c.toLowerCase()} onClick={() => onChange(c)} title={c} />
        ))}
        <label className={`swatch md custom-swatch ${isCustom ? 'active' : ''}`} title="Pick any custom colour">
          <Palette size={14} />
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`Custom ${label}`} />
        </label>
      </div>
      {hint && <p className="panel-hint tight">{hint}</p>}
    </div>
  );
}

export function CustomizeView() {
  const custom = useApp((s) => s.custom);
  const setCustom = useApp((s) => s.setCustom);
  const resetCustom = useApp((s) => s.resetCustom);
  const resetWorkspace = useApp((s) => s.resetWorkspace);
  const wallsVisible = useApp((s) => s.wallsVisible);
  const ceilingsVisible = useApp((s) => s.ceilingsVisible);
  const roofVisible = useApp((s) => s.roofVisible);
  const showLabels = useApp((s) => s.showLabels);
  const autoRotate = useApp((s) => s.autoRotate);
  const setVisibility = useApp((s) => s.setVisibility);
  const requestCamera = useApp((s) => s.requestCamera);
  const focusAll = useApp((s) => s.focusAll);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const [confirm, setConfirm] = useState(false);

  const mood = TIME_MOODS[custom.timeOfDay];
  const lampsLive = custom.lampsOn || custom.timeOfDay !== 'day';

  const dollhouseCam = () => {
    focusAll();
    requestCamera(CAM_PRESETS.dollhouse, 'dollhouse');
  };
  const eyeLevelCam = () => requestCamera({ pos: [37, 15, 88], target: [37, 3.4, 29] }, 'custom-eye');
  const topCam = () => requestCamera(CAM_PRESETS.top, 'top');

  return (
    <div className="view-root workspace-root customize-root">
      {/* stage */}
      <section className="stage customize-stage">
        <Viewer labels pickRooms={false} autoRotate={autoRotate} dpr={[1, 1.65]} />

        <div className="stage-toolbar glass-bar">
          <button type="button" className="tb-btn" onClick={dollhouseCam} title="Classic dollhouse camera">
            <Boxes size={15} /> <span>Dollhouse</span>
          </button>
          <button type="button" className="tb-btn" onClick={topCam} title="Look straight down on the floor">
            <LayoutGrid size={15} /> <span>Top-down</span>
          </button>
          <button type="button" className="tb-btn" onClick={eyeLevelCam} title="Look across the rooms from eye level">
            <Eye size={15} /> <span>Eye-level</span>
          </button>
          <span className="tb-sep" />
          <button type="button" className={`tb-btn ${ceilingsVisible ? 'active' : ''}`} onClick={() => setVisibility('ceilingsVisible', !ceilingsVisible)} title="Show or hide ceilings to preview their colour">
            {ceilingsVisible ? 'Ceilings on' : 'Ceilings off'}
          </button>
          <button type="button" className={`tb-btn ${roofVisible ? 'active' : ''}`} onClick={() => setVisibility('roofVisible', !roofVisible)} title="Show or hide the roof (whole-floor view)">
            {roofVisible ? 'Roof on' : 'Roof off'}
          </button>
        </div>

        <div className="stage-crumb">
          <SlidersHorizontal size={14} /> Live preview · {mood.label} · {Math.round(custom.lightIntensity * 100)}% light · {ROOMS.length - emptyRooms.length} rooms furnished
        </div>
        <div className="stage-chip bottom-left">
          <Save size={13} /> Every change is saved automatically in this browser
        </div>
      </section>

      {/* panel */}
      <aside className="side-panel right customize-panel">
        <div className="panel-scroll">
          <div className="panel-block cust-head">
            <span className="eyebrow">Customization settings</span>
            <h3 className="panel-title">Finishes, light &amp; atmosphere</h3>
            <p className="panel-hint">Tune the whole building in real time. Your choices, furniture layouts and saved variations persist across reloads.</p>
          </div>

          {/* atmosphere */}
          <div className="panel-block">
            <h4 className="cust-section"><Sun size={15} /> Time of day</h4>
            <div className="mood-grid">
              {MOOD_ORDER.map((k) => {
                const m = TIME_MOODS[k];
                const Icon = MOOD_ICON[k];
                const on = custom.timeOfDay === k;
                return (
                  <button
                    key={k}
                    type="button"
                    className={`mood-card ${on ? 'active' : ''}`}
                    style={{ background: m.bg }}
                    onClick={() => setCustom({ timeOfDay: k })}
                    aria-pressed={on}
                  >
                    <span className="mood-ico"><Icon size={18} /></span>
                    <strong>{m.label}</strong>
                    <em>{m.label2}</em>
                    {on && <span className="mood-check"><Check size={12} /></span>}
                  </button>
                );
              })}
            </div>

            <div className="field-slider">
              <div className="cf-head">
                <span className="field-label">Light intensity</span>
                <span className="cf-value">{Math.round(custom.lightIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.55}
                max={1.5}
                step={0.05}
                value={custom.lightIntensity}
                onChange={(e) => setCustom({ lightIntensity: Number(e.target.value) })}
                aria-label="Light intensity"
              />
            </div>

            <ToggleRow
              label="Lamps & pendant glow"
              hint={custom.timeOfDay === 'day' ? 'Force warm interior lamps on during daylight' : 'Warm lamps are already lit after dark — this adds an extra boost'}
              checked={custom.lampsOn}
              onChange={(v) => setCustom({ lampsOn: v })}
            />
            <div className={`atmo-note ${lampsLive ? 'on' : ''}`}>
              <i style={{ background: mood.sunColor }} />
              <span>
                {custom.timeOfDay === 'day' && 'Clear afternoon sun from the south-west; glazing stays cool and transparent.'}
                {custom.timeOfDay === 'evening' && 'Low golden-hour sun rakes across the rooms; glazing catches a warm glow.'}
                {custom.timeOfDay === 'night' && 'Moonlit shell with warm emissive glazing and interior lamps switched on.'}
              </span>
            </div>
          </div>

          {/* walls & ceilings */}
          <div className="panel-block">
            <h4 className="cust-section"><Palette size={15} /> Walls &amp; ceilings</h4>
            <ColorField
              label="Wall colour"
              value={custom.wallColor}
              swatches={WALL_SWATCHES}
              onChange={(c) => setCustom({ wallColor: c })}
              hint="Applied to interior walls; exterior walls use a slightly deeper shade."
            />
            <ColorField
              label="Ceiling colour"
              value={custom.ceilingColor}
              swatches={CEILING_SWATCHES}
              onChange={(c) => setCustom({ ceilingColor: c })}
              hint="Turn ceilings on above (or in Dollhouse View) to see it."
            />
            <ColorField
              label="Accent colour"
              value={custom.accentColor}
              swatches={ACCENT_SWATCHES}
              onChange={(c) => setCustom({ accentColor: c })}
              hint="Selection highlights, window sills, rails, handles and plan accents."
            />
          </div>

          {/* floors */}
          <div className="panel-block">
            <h4 className="cust-section"><Grid2x2 size={15} /> Flooring</h4>
            <div className="finish-cards">
              {FLOOR_STYLES.map((f) => {
                const on = custom.floorStyle === f.id;
                return (
                  <button key={f.id} type="button" className={`finish-card ${on ? 'active' : ''}`} onClick={() => setCustom({ floorStyle: f.id })} aria-pressed={on}>
                    <span className="fc-swatch" style={{ background: f.swatch }} />
                    <span className="fc-txt"><strong>{f.label}</strong><em>{f.note}</em></span>
                    {on && <Check size={14} />}
                  </button>
                );
              })}
            </div>
            <p className="panel-hint tight">Bedrooms, living rooms and dining areas take the selected floor. Kitchens and baths swap to their own finishes below.</p>
          </div>

          {/* joinery & fixtures */}
          <div className="panel-block">
            <h4 className="cust-section"><SlidersHorizontal size={15} /> Doors, windows &amp; fitted finishes</h4>
            <div className="pill-group">
              <span className="field-label">Door finish</span>
              <div className="finish-pills">
                {DOOR_FINISHES.map((d) => (
                  <button key={d.id} type="button" className={`fp-item ${custom.doorFinish === d.id ? 'active' : ''}`} onClick={() => setCustom({ doorFinish: d.id })}>
                    <i style={{ background: d.color }} />{d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="pill-group">
              <span className="field-label">Window frames</span>
              <div className="finish-pills">
                {WINDOW_FRAMES.map((d) => (
                  <button key={d.id} type="button" className={`fp-item ${custom.windowFrame === d.id ? 'active' : ''}`} onClick={() => setCustom({ windowFrame: d.id })}>
                    <i style={{ background: d.color }} />{d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="pill-group">
              <span className="field-label">Kitchen cabinetry</span>
              <div className="finish-pills">
                {KITCHEN_FINISHES.map((d) => (
                  <button key={d.id} type="button" className={`fp-item ${custom.kitchenFinish === d.id ? 'active' : ''}`} onClick={() => setCustom({ kitchenFinish: d.id })}>
                    <i style={{ background: d.color }} />{d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="pill-group">
              <span className="field-label">Bath stone &amp; floors</span>
              <div className="finish-pills">
                {BATH_FINISHES.map((d) => (
                  <button key={d.id} type="button" className={`fp-item ${custom.bathFinish === d.id ? 'active' : ''}`} onClick={() => setCustom({ bathFinish: d.id })}>
                    <i style={{ background: d.color }} />{d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* visibility */}
          <div className="panel-block">
            <h4 className="cust-section"><Eye size={15} /> Show &amp; hide</h4>
            <ToggleRow label="Walls & glazing" hint="Off leaves only columns and service shafts" checked={wallsVisible} onChange={(v) => setVisibility('wallsVisible', v)} />
            <ToggleRow label="Ceilings" hint="Reveals the ceiling colour in the whole-floor view" checked={ceilingsVisible} onChange={(v) => setVisibility('ceilingsVisible', v)} />
            <ToggleRow label="Roof & parapet" hint="Whole-floor view only, to preview the exterior" checked={roofVisible} onChange={(v) => setVisibility('roofVisible', v)} />
            <ToggleRow label="Room labels" hint="Names floating above rooms" checked={showLabels} onChange={(v) => setVisibility('showLabels', v)} />
            <ToggleRow label="Auto-rotate" hint="Slow turntable orbit" checked={autoRotate} onChange={(v) => setVisibility('autoRotate', v)} />
          </div>

          {/* reset */}
          <div className="panel-block">
            <h4 className="cust-section"><RotateCcw size={15} /> Reset</h4>
            <div className="btn-col">
              <button type="button" className="btn sm" onClick={resetCustom}><Palette size={15} /> Reset finishes, colours &amp; lighting</button>
              <button type="button" className="btn sm danger-ghost" onClick={() => setConfirm(true)}><Trash2 size={15} /> Reset entire workspace</button>
            </div>
            <div className="note-card subtle">
              <Info size={15} />
              <p><strong>Reset finishes</strong> restores the default palette, daylight and 100% light. <strong>Reset workspace</strong> also restores every room&rsquo;s original furniture and clears saved variations.</p>
            </div>
          </div>
        </div>
      </aside>

      <Modal open={confirm} onClose={() => setConfirm(false)} eyebrow="Confirm reset" title="Reset the entire workspace?">
        <p className="modal-text">
          This restores the default palette, lighting and original furniture in all 38 rooms, and clears every saved room
          variation plus any rooms you have set to Empty. It cannot be undone.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={() => setConfirm(false)}>Keep my work</button>
          <button type="button" className="btn danger" onClick={() => { resetWorkspace(); setConfirm(false); }}><Trash2 size={15} /> Reset everything</button>
        </div>
      </Modal>
    </div>
  );
}
