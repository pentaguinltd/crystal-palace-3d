import { useId, useMemo, useState } from 'react';
import type { DoorDef } from '../types';
import { PLAN, ROOMS, ROOM_MAP, UNIT_META } from '../lib/geo';

export interface Plan2DProps {
  selectedRoomId?: string | null;
  onRoomClick?: (id: string) => void;
  markerPose?: { x: number; z: number; yaw: number } | null;
  emptyRooms?: string[];
  compact?: boolean;
  showScan?: boolean;
  interactive?: boolean;
  focusUnit?: 'all' | 'A' | 'B' | 'C' | 'common' | null;
  showLabels?: boolean;
  accent?: string;
  className?: string;
}

const UNIT_FILL = { A: '#3f7d76', B: '#c0744d', C: '#b58a3c', common: '#5c6d7e' } as const;
const VB = { x: -2, y: -2.4, w: 79, h: 64.5 };

function polar(h: [number, number], len: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [h[0] + Math.cos(a) * len, h[1] + Math.sin(a) * len];
}

function DoorShape({ door, accent }: { door: DoorDef; accent: string }) {
  const [hx, hz] = door.hinge;
  const [ox, oz] = polar(door.hinge, door.len, door.open);
  const d = ((door.open - door.closed) % 360 + 360) % 360;
  const [cx, cz] = polar(door.hinge, door.len, door.closed);
  const large = d > 180 ? 1 : 0;
  const isPatio = door.kind === 'patio';
  const stroke = isPatio ? '#3e7c86' : door.kind === 'entry' ? accent : '#8a5a33';
  return (
    <g>
      {d > 1 && d < 359 && (
        <path d={`M ${cx.toFixed(2)} ${cz.toFixed(2)} A ${door.len.toFixed(2)} ${door.len.toFixed(2)} 0 ${large} ${d > 0 ? 1 : 0} ${ox.toFixed(2)} ${oz.toFixed(2)}`} fill="none" stroke="#a58a6a" strokeWidth={door.kind === 'entry' ? 0.13 : 0.1} strokeDasharray="0.4 0.3" opacity={0.8} />
      )}
      <line x1={hx} y1={hz} x2={ox} y2={oz} stroke={stroke} strokeWidth={door.kind === 'entry' ? 0.3 : 0.2} strokeLinecap="round" />
      <circle cx={hx} cy={hz} r={0.22} fill={stroke} />
    </g>
  );
}

export function Plan2D({
  selectedRoomId, onRoomClick, markerPose, emptyRooms, compact = false, showScan = false,
  interactive = true, focusUnit = 'all', showLabels = true, accent = '#c0744d', className = '',
}: Plan2DProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [hover, setHover] = useState<string | null>(null);
  const emptySet = useMemo(() => new Set(emptyRooms ?? []), [emptyRooms]);
  const sel = selectedRoomId ? ROOM_MAP[selectedRoomId] : null;
  const infoRoom = (hover ? ROOM_MAP[hover] : null) ?? sel ?? null;
  const rootOpacity = (unit: string) => (focusUnit && focusUnit !== 'all' && unit !== focusUnit ? 0.28 : 1);

  return (
    <div className={`plan2d ${compact ? 'compact' : ''} ${className}`}>
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} role="img" aria-label="Typical floor plan of Crystal Palace">
        <defs>
          <pattern id={`hatch-${uid}`} width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="1.3" stroke="#8a7f70" strokeWidth="0.22" opacity="0.55" />
          </pattern>
          <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0.25" stdDeviation="0.45" floodColor="#2b2118" floodOpacity="0.35" />
          </filter>
        </defs>

        <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} fill="#f4efe6" />
        {/* faint paper grid */}
        <g opacity={0.35}>
          {Array.from({ length: 17 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 5} y1={VB.y} x2={i * 5} y2={VB.y + VB.h} stroke="#e4dccd" strokeWidth={0.05} />
          ))}
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={`h${i}`} x1={VB.x} y1={i * 5} x2={VB.x + VB.w} y2={i * 5} stroke="#e4dccd" strokeWidth={0.05} />
          ))}
        </g>

        {showScan ? (
          <>
            <image href="reference/plan-original.png" x={-22.48} y={-7.72} width={113.15} height={84.88} preserveAspectRatio="none" opacity={0.96} />
            {ROOMS.map((r) => {
              const isSel = r.id === selectedRoomId;
              const isHov = r.id === hover;
              return (
                <polygon
                  key={r.id}
                  points={r.poly.map((p) => p.join(',')).join(' ')}
                  fill={isSel ? (emptySet.has(r.id) ? `url(#hatch-${uid})` : accent) : isHov ? UNIT_FILL[r.unit] : 'transparent'}
                  fillOpacity={isSel ? 0.28 : isHov ? 0.2 : 0}
                  stroke={isSel ? accent : isHov ? '#2c2f33' : 'none'}
                  strokeWidth={isSel ? 0.42 : 0.2}
                  style={{ cursor: onRoomClick ? 'pointer' : 'default', transition: 'fill-opacity .15s' }}
                  onClick={() => onRoomClick?.(r.id)}
                  onPointerEnter={() => setHover(r.id)}
                  onPointerLeave={() => setHover((h) => (h === r.id ? null : h))}
                >
                  <title>{`${UNIT_META[r.unit].label} · ${r.name} · ${r.dims} · ${r.area} sft`}</title>
                </polygon>
              );
            })}
          </>
        ) : (
          <>
            {/* road & site hints */}
            <g opacity={0.9}>
              <rect x={VB.x} y={58.75} width={VB.w} height={4} fill="#d8d2c8" />
              <line x1={VB.x} y1={58.75} x2={VB.x + VB.w} y2={58.75} stroke="#b9b1a4" strokeWidth={0.1} />
              <line x1={VB.x} y1={59.1} x2={VB.x + VB.w} y2={59.1} stroke="#efe6d4" strokeWidth={0.16} strokeDasharray="1.6 1.8" />
              {!compact && (
                <text x={37} y={60.55} textAnchor="middle" fontSize={0.92} fontWeight={600} letterSpacing={0.22} fill="#9a8f7d" fontFamily="Manrope, sans-serif">
                  PROPOSED 20′-0″ WIDE ROAD (SOUTH)
                </text>
              )}
            </g>

            {/* rooms */}
            {ROOMS.map((r) => {
              const isSel = r.id === selectedRoomId;
              const isHov = r.id === hover;
              const col = UNIT_FILL[r.unit];
              const dimmed = focusUnit !== 'all' && r.unit !== focusUnit;
              return (
                <g key={r.id} opacity={dimmed ? 0.32 : 1}>
                  <polygon points={r.poly.map((p) => p.join(',')).join(' ')} fill={col} fillOpacity={isSel ? 0.34 : isHov ? 0.24 : r.outdoor ? 0.14 : 0.1} />
                  {emptySet.has(r.id) && (
                    <polygon points={r.poly.map((p) => p.join(',')).join(' ')} fill={`url(#hatch-${uid})`} pointerEvents="none" />
                  )}
                </g>
              );
            })}

            {/* structural walls */}
            <g opacity={0.94}>
              {PLAN.walls.map((w, i) => {
                const [x0, z0, x1, z1] = w.rect;
                const isShaft = w.kind === 'shaft';
                const isCol = w.kind === 'column';
                const dimmed = focusUnit !== 'all' && w.unit !== 'common' && w.unit !== focusUnit;
                return (
                  <rect
                    key={i}
                    x={x0}
                    y={z0}
                    width={Math.max(0.06, x1 - x0)}
                    height={Math.max(0.06, z1 - z0)}
                    fill={isShaft ? '#7d838a' : isCol ? '#4c5156' : w.kind === 'ext' ? '#26292c' : '#34383c'}
                    opacity={dimmed ? 0.3 : 1}
                  />
                );
              })}
            </g>

            {/* windows */}
            <g opacity={0.96}>
              {PLAN.windows.map((win) => {
                const [x0, z0, x1, z1] = win.rect;
                return (
                  <rect
                    key={win.id}
                    x={x0}
                    y={z0}
                    width={Math.max(0.08, x1 - x0)}
                    height={Math.max(0.08, z1 - z0)}
                    fill={win.type === 'patio' ? '#bfe2e8' : '#d7eef2'}
                    stroke="#2f6f7a"
                    strokeWidth={0.1}
                  />
                );
              })}
            </g>

            {/* lift door */}
            <rect x={PLAN.liftDoor.rect[0]} y={PLAN.liftDoor.rect[1]} width={PLAN.liftDoor.rect[2] - PLAN.liftDoor.rect[0]} height={PLAN.liftDoor.rect[3] - PLAN.liftDoor.rect[1]} fill="#aeb7bc" stroke="#4a5157" strokeWidth={0.12} />

            {/* balcony rails */}
            <g>
              {PLAN.rails.map((r, i) => (
                <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke="#7a5a3b" strokeWidth={0.22} strokeDasharray="0.55 0.32" strokeLinecap="round" />
              ))}
            </g>

            {/* doors (swing arcs + leaves) */}
            <g>
              {PLAN.doors.map((d) => (
                <DoorShape key={d.id} door={d} accent={accent} />
              ))}
            </g>

            {/* interactive room polygons on top */}
            <g>
              {ROOMS.map((r) => {
                const isSel = r.id === selectedRoomId;
                const isHov = r.id === hover;
                return (
                  <polygon
                    key={r.id}
                    points={r.poly.map((p) => p.join(',')).join(' ')}
                    fill="transparent"
                    stroke={isSel ? accent : isHov ? '#38332d' : 'none'}
                    strokeWidth={isSel ? 0.46 : 0.24}
                    strokeLinejoin="round"
                    style={{ cursor: onRoomClick ? 'pointer' : 'default' }}
                    onClick={() => onRoomClick?.(r.id)}
                    onPointerEnter={() => setHover(r.id)}
                    onPointerLeave={() => setHover((h) => (h === r.id ? null : h))}
                    role={onRoomClick ? 'button' : undefined}
                    tabIndex={onRoomClick && interactive ? 0 : undefined}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onRoomClick?.(r.id); }}
                  >
                    <title>{`${UNIT_META[r.unit].label} · ${r.name} · ${r.dims} · ${r.area} sft`}</title>
                  </polygon>
                );
              })}
            </g>

            {/* labels */}
            {showLabels && (
              <g pointerEvents="none" fontFamily="Manrope, sans-serif">
                {ROOMS.map((r) => {
                  const isSel = r.id === selectedRoomId;
                  const dimmed = focusUnit !== 'all' && r.unit !== focusUnit;
                  if (dimmed) return null;
                  if (compact && r.area < 44 && !isSel) return null;
                  if (!compact && r.id === 'lift' && r.area < 30) { /* still show lift label */ }
                  const size = compact ? (r.area < 40 ? 0.82 : 1.0) : r.area < 36 ? 0.82 : r.area < 78 ? 1.0 : 1.24;
                  const twoLine = !compact && r.area >= 78 && !isSel;
                  const short = r.name.length > 17 && r.area < 60 ? r.name.split(' ')[0] : r.name;
                  return (
                    <g key={r.id} opacity={r.outdoor ? 0.85 : 1}>
                      <text
                        x={r.label[0]}
                        y={r.label[1] + (twoLine ? -0.12 : 0.3)}
                        textAnchor="middle"
                        fontSize={size}
                        fontWeight={isSel ? 800 : 700}
                        fill={isSel ? '#7a3213' : '#2b2a27'}
                        stroke="#f4efe6"
                        strokeWidth={0.34}
                        paintOrder="stroke"
                        letterSpacing={0.03}
                      >
                        {compact ? short : r.name}
                      </text>
                      {!compact && twoLine && (
                        <text x={r.label[0]} y={r.label[1] + 1.15} textAnchor="middle" fontSize={0.76} fontWeight={600} fill="#6b6357" stroke="#f4efe6" strokeWidth={0.26} paintOrder="stroke">
                          {r.dims}
                        </text>
                      )}
                      {!compact && isSel && (
                        <text x={r.label[0]} y={r.label[1] + 1.5} textAnchor="middle" fontSize={0.86} fontWeight={700} fill="#7a3213" stroke="#f4efe6" strokeWidth={0.28} paintOrder="stroke">
                          {r.dims} · {Math.round(r.area)} sft
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            )}

            {/* compass */}
            <g transform="translate(73.4, 1.9)" fontFamily="Manrope, sans-serif">
              <circle r={1.55} fill="#fbf8f1" stroke="#9c9283" strokeWidth={0.1} />
              <path d="M0,-1.15 L0.5,0.55 L0,0.2 L-0.5,0.55 Z" fill="#2b2a27" />
              <text x={0} y={2.75} textAnchor="middle" fontSize={0.85} fontWeight={800} fill="#5b5448">N</text>
            </g>

            {/* scale bar */}
            {!compact && (
              <g transform="translate(1.2, 61.45)" fontFamily="Manrope, sans-serif">
                <line x1={0} y1={0} x2={10} y2={0} stroke="#5b5448" strokeWidth={0.14} />
                {[0, 5, 10].map((x) => (
                  <line key={x} x1={x} y1={-0.35} x2={x} y2={0.35} stroke="#5b5448" strokeWidth={0.14} />
                ))}
                <text x={5} y={-0.5} textAnchor="middle" fontSize={0.78} fontWeight={700} fill="#5b5448">10 ft</text>
              </g>
            )}
          </>
        )}

        {/* live walk marker */}
        {markerPose && (
          <g transform={`translate(${markerPose.x} ${markerPose.z})`} pointerEvents="none">
            <circle r={2.1} fill="#c0744d" opacity={0.22}>
              <animate attributeName="r" values="1.5;2.7;1.5" dur="2.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.32;0.06;0.32" dur="2.2s" repeatCount="indefinite" />
            </circle>
            <g transform={`rotate(${(markerPose.yaw * 180) / Math.PI})`} filter={`url(#soft-${uid})`}>
              <path d="M0,-2.15 L1.35,1.65 L0,0.9 L-1.35,1.65 Z" fill="#fffaf2" stroke="#c0744d" strokeWidth={0.4} strokeLinejoin="round" />
            </g>
          </g>
        )}
      </svg>

      {!compact && infoRoom && (
        <div className="plan-info">
          <i style={{ background: UNIT_META[infoRoom.unit].color }} />
          <div>
            <strong>{infoRoom.name}</strong>
            <span>{UNIT_META[infoRoom.unit].label} · {infoRoom.dims} · {Math.round(infoRoom.area)} sft{emptySet.has(infoRoom.id) ? ' · Empty' : ''}</span>
          </div>
        </div>
      )}
    </div>
  );
}
