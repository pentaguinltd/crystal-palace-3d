import { C, B, R, Cy, Sp, LampShade, LeafCluster, r3, darken, lighten, type Surf, type V3 } from './kit';

export interface ModelProps {
  w: number;
  d: number;
  h: number;
  color: string;
  sur: Surf;
  lampsOn: boolean;
}

/* ------------------------------------------------------------------ */
/* BEDS                                                                */
/* ------------------------------------------------------------------ */
export function BedModel({ w, d, color, sur, kind }: ModelProps & { kind: 'single' | 'double' | 'queen' | 'king' }) {
  const single = kind === 'single';
  const pillowCount = single ? 1 : w > 5.4 ? 3 : 2;
  const accent = single ? '#d2a24c' : kind === 'king' ? '#c0744d' : '#d2a24c';
  const headCol = darken(color, 0.16);
  const frame = C.walnut;
  const tufts = 5;
  return (
    <group>
      {/* legs + base */}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - 0.28), 0.22, sz * (d / 2 - 0.28)]} size={[0.26, 0.44, 0.26]} color={darken(frame, 0.15)} rough={0.55} />
      ))}
      <B pos={[0, 0.52, 0.05]} size={[w + 0.12, 0.42, d + 0.05]} color={frame} rough={0.55} />
      {/* headboard */}
      <R pos={[0, 1.85, -d / 2 + 0.16]} size={[w + 0.24, 3.1, 0.34]} radius={0.14} color={headCol} rough={sur.roughness} metal={sur.metalness} />
      {Array.from({ length: tufts }).map((_, i) => {
        const x = -w / 2 + 0.4 + (i * (w - 0.8)) / (tufts - 1);
        return <B key={i} pos={[x, 1.85, -d / 2 + 0.345]} size={[0.035, 2.55, 0.03]} color={darken(headCol, 0.18)} rough={0.8} cast={false} />;
      })}
      {/* mattress + linen */}
      <R pos={[0, 0.98, 0.18]} size={[w - 0.22, 0.74, d - 0.5]} radius={0.2} color={C.linen} rough={0.92} />
      {/* duvet */}
      <R pos={[0, 1.4, d * 0.14]} size={[w - 0.16, 0.26, d * 0.57]} radius={0.13} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[0, 1.54, -d * 0.08]} size={[w - 0.16, 0.14, 0.72]} radius={0.07} color={lighten(color, 0.16)} rough={sur.roughness} />
      <R pos={[0, 1.56, d * 0.36]} size={[w - 0.1, 0.18, 0.95]} radius={0.08} color={darken(color, 0.14)} rough={sur.roughness} />
      {/* bed runner for king */}
      {kind === 'king' && <R pos={[0, 1.56, d * 0.24]} size={[w - 0.1, 0.06, 0.55]} radius={0.03} color={C.brass} rough={0.55} metal={0.35} />}
      {/* pillows */}
      {Array.from({ length: pillowCount }).map((_, i) => {
        const x = (i - (pillowCount - 1) / 2) * (w - 0.65) / pillowCount;
        return (
          <R key={i} pos={[x, 1.52, -d / 2 + 0.95]} size={[(w - 0.6) / pillowCount - 0.12, 0.34, 1.3]} radius={0.16} color={C.cream} rough={0.92} rot={[-0.16, 0, 0]} />
        );
      })}
      {/* accent cushions */}
      <R pos={[single ? -0.35 : 0, 1.82, -d / 2 + 1.65]} size={[1.35, 0.55, 0.42]} radius={0.2} color={accent} rough={0.9} rot={[-0.32, 0.18, 0.08]} />
      {!single && <R pos={[w * 0.26, 1.78, -d / 2 + 1.62]} size={[1.1, 0.48, 0.38]} radius={0.18} color={lighten(color, 0.32)} rough={0.9} rot={[-0.3, -0.22, -0.06]} />}
    </group>
  );
}

export function BunkBedModel({ w, d, color, sur }: ModelProps) {
  const wood = C.oak;
  const post = 0.22;
  const levels = [0.95, 4.5];
  return (
    <group>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - post / 2), 3.2, sz * (d / 2 - post / 2)]} size={[post, 6.4, post]} color={wood} rough={0.55} />
      ))}
      {levels.map((y, li) => (
        <group key={li}>
          <B pos={[0, y - 0.42, 0]} size={[w - 0.1, 0.3, d - 0.1]} color={wood} rough={0.55} />
          <R pos={[0, y, 0.05]} size={[w - 0.45, 0.45, d - 0.5]} radius={0.14} color={C.linen} rough={0.92} />
          <R pos={[0, y + 0.3, d * 0.18]} size={[w - 0.4, 0.16, d * 0.5]} radius={0.08} color={color} rough={sur.roughness} />
          <R pos={[0, y + 0.42, -d / 2 + 0.65]} size={[w - 0.85, 0.26, 0.95]} radius={0.12} color={C.cream} rough={0.92} />
        </group>
      ))}
      {/* guard rails */}
      <B pos={[0, 5.6, d / 2 - 0.08]} size={[w - 0.2, 0.16, 0.12]} color={wood} rough={0.55} />
      <B pos={[0, 5.6, -d / 2 + 0.08]} size={[w - 0.2, 0.16, 0.12]} color={wood} rough={0.55} />
      {[-1.3, -0.4, 0.5, 1.3].map((x, i) => (
        <B key={i} pos={[x, 5.25, d / 2 - 0.08]} size={[0.1, 0.75, 0.1]} color={wood} rough={0.55} />
      ))}
      {/* ladder */}
      {[0.7, 1.15, 1.6, 2.05, 2.5].map((y, i) => (
        <B key={i} pos={[w / 2 + 0.06, y, -0.2]} size={[0.08, 0.09, 0.85]} color={wood} rough={0.55} />
      ))}
      <B pos={[w / 2 + 0.06, 1.9, -0.62]} size={[0.08, 3.7, 0.09]} color={wood} rough={0.55} />
      <B pos={[w / 2 + 0.06, 1.9, 0.22]} size={[0.08, 3.7, 0.09]} color={wood} rough={0.55} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* CASE GOODS                                                          */
/* ------------------------------------------------------------------ */
export function WardrobeModel({ w, d, h, color, sur }: ModelProps) {
  const body = darken(color, 0.42);
  const doors = w > 4.4 ? 3 : 2;
  const doorW = (w - 0.18) / doors;
  return (
    <group>
      <B pos={[0, 0.16, 0]} size={[w - 0.12, 0.32, d - 0.15]} color={darken(body, 0.25)} rough={0.7} />
      <B pos={[0, h / 2 + 0.1, 0]} size={[w, h - 0.28, d]} color={body} rough={0.6} />
      <B pos={[0, h - 0.2, 0]} size={[w + 0.08, 0.16, d + 0.06]} color={darken(color, 0.2)} rough={0.5} />
      {Array.from({ length: doors }).map((_, i) => {
        const x = -w / 2 + 0.09 + doorW * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, h / 2 + 0.1, d / 2 + 0.025]} size={[doorW - 0.06, h - 0.62, 0.06]} color={color} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[x, h / 2 + 0.1, d / 2 + 0.062]} size={[doorW - 0.42, h - 1.15, 0.02]} color={darken(color, 0.12)} rough={sur.roughness + 0.05} cast={false} />
            <B pos={[x + (i % 2 === 0 ? doorW / 2 - 0.14 : -(doorW / 2 - 0.14)), h / 2 + 0.28, d / 2 + 0.1]} size={[0.07, 1.25, 0.1]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      {doors >= 2 && <B pos={[0, h / 2 + 0.1, -d / 2 - 0.005]} size={[0.03, h - 0.55, 0.02]} color={darken(body, 0.3)} cast={false} />}
    </group>
  );
}

export function NightstandModel({ w, d, color, sur, lampsOn }: ModelProps) {
  return (
    <group>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - 0.15), 0.13, sz * (d / 2 - 0.15)]} size={[0.1, 0.26, 0.1]} color={C.charcoal} rough={0.4} metal={0.6} />
      ))}
      <B pos={[0, 0.86, 0]} size={[w * 0.88, 1.2, d * 0.86]} color={darken(color, 0.12)} rough={0.55} />
      <B pos={[0, 1.49, 0]} size={[w, 0.08, d]} color={color} rough={sur.roughness} metal={sur.metalness} />
      {[0.62, 1.1].map((y, i) => (
        <group key={i}>
          <B pos={[0, y, d * 0.43 + 0.015]} size={[w * 0.78, 0.34, 0.035]} color={color} rough={sur.roughness} />
          <Cy pos={[0, y, d * 0.43 + 0.07]} args={[0.055, 0.055, 0.06, 12]} color={C.brass} metal={0.85} rough={0.3} rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {/* lamp */}
      <Cy pos={[w * 0.16, 1.57, -d * 0.14]} args={[0.14, 0.2, 0.12, 16]} color={C.brass} metal={0.7} rough={0.35} />
      <Cy pos={[w * 0.16, 2.0, -d * 0.14]} args={[0.035, 0.045, 0.8, 10]} color={C.brass} metal={0.75} rough={0.3} />
      <LampShade pos={[w * 0.16, 2.5, -d * 0.14]} rTop={0.22} rBottom={0.36} h={0.52} lampsOn={lampsOn} />
      {/* book */}
      <B pos={[-w * 0.2, 1.56, 0.05]} size={[0.55, 0.07, 0.42]} color="#c0744d" rough={0.8} rot={[0, 0.25, 0]} />
    </group>
  );
}

export function DresserModel({ w, d, h, color, sur }: ModelProps) {
  const mirrorW = w * 0.62;
  return (
    <group>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - 0.2), 0.2, sz * (d / 2 - 0.2)]} size={[0.14, 0.4, 0.14]} color={C.brass} metal={0.75} rough={0.32} />
      ))}
      <B pos={[0, 1.4, 0]} size={[w, 2.0, d]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <B pos={[0, 2.49, 0]} size={[w + 0.06, 0.1, d + 0.05]} color={lighten(color, 0.2)} rough={0.45} />
      {[0, 1, 2].map((row) =>
        [0, 1].map((col) => {
          const x = (col - 0.5) * (w / 2 - 0.06);
          const y = 0.78 + row * 0.62;
          return (
            <group key={`${row}-${col}`}>
              <B pos={[x, y, d / 2 + 0.018]} size={[w / 2 - 0.16, 0.5, 0.035]} color={lighten(color, 0.06)} rough={sur.roughness} />
              <Cy pos={[x, y, d / 2 + 0.075]} args={[0.06, 0.06, 0.07, 12]} color={C.brass} metal={0.85} rough={0.3} rot={[Math.PI / 2, 0, 0]} />
            </group>
          );
        }),
      )}
      {/* mirror */}
      <B pos={[0, 4.0, -d / 2 + 0.12]} size={[mirrorW, 2.45, 0.15]} color={C.walnutDark} rough={0.5} />
      <B pos={[0, 4.0, -d / 2 + 0.21]} size={[mirrorW - 0.26, 2.19, 0.04]} color="#b9d4d8" rough={0.05} metal={0.92} />
      {/* decor */}
      <Cy pos={[-w * 0.3, 2.8, 0.08]} args={[0.16, 0.22, 0.52, 16]} color="#d7c3a6" rough={0.45} />
      <LeafCluster x={-w * 0.3} y={3.12} z={0.08} spread={0.28} count={6} size={0.22} seed={4} />
      <B pos={[w * 0.25, 2.58, 0.05]} size={[0.8, 0.08, 0.5]} color="#c0744d" rough={0.8} rot={[0, -0.2, 0]} />
    </group>
  );
}

export function BenchModel({ w, d, color, sur }: ModelProps) {
  return (
    <group>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - 0.22), 0.3, sz * (d / 2 - 0.2)]} size={[0.1, 0.6, 0.1]} color={C.brass} metal={0.75} rough={0.32} rot={[sx * 0.12, 0, 0]} />
      ))}
      <B pos={[0, 0.78, 0]} size={[w, 0.22, d]} color={C.walnut} rough={0.55} />
      <R pos={[0, 1.18, 0]} size={[w - 0.06, 0.62, d - 0.04]} radius={0.22} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[-w * 0.22, 1.45, 0]} size={[1.0, 0.42, 0.85]} radius={0.16} color={lighten(color, 0.35)} rough={0.9} rot={[0, 0.2, 0.04]} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SEATING                                                             */
/* ------------------------------------------------------------------ */
export function SofaModel({ w, d, color, sur, frameColor = C.walnut, seats, chaise }: ModelProps & { frameColor?: string; seats?: number; chaise?: boolean }) {
  const n = seats ?? (w > 6.2 ? 3 : 2);
  const armW = 0.52;
  const armH = 1.55;
  const innerW = w - armW * 2;
  const seatW = innerW / n;
  const legCol = frameColor === C.teak ? C.teak : C.walnutDark;
  const legH = frameColor === C.teak ? 0.28 : 0.22;
  return (
    <group>
      {/* feet */}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <Cy key={i} pos={[sx * (w / 2 - 0.32), legH / 2, sz * (d / 2 - 0.32)]} args={[0.09, 0.06, legH, 10]} color={legCol} rough={0.5} />
      ))}
      {/* base */}
      <R pos={[0, legH + 0.36, chaise ? d / 2 - 1.5 : 0]} size={[w, 0.78, chaise ? 3.0 : d]} radius={0.14} color={frameColor === C.teak ? frameColor : darken(color, 0.2)} rough={0.62} />
      {chaise && <B pos={[w / 2 - 0.95, legH + 0.36, d / 2 - 1.6]} size={[1.9, 0.62, d - 3.0 + 0.2]} color={frameColor === C.teak ? frameColor : darken(color, 0.2)} rough={0.62} />}
      {/* arms */}
      {[-1, 1].map((sx) => (
        <R key={sx} pos={[sx * (w / 2 - armW / 2), legH + 0.95, 0.02]} size={[armW, armH, d * 0.96]} radius={0.22} color={darken(color, 0.08)} rough={sur.roughness} metal={sur.metalness} />
      ))}
      {/* back */}
      <R pos={[0, legH + 1.35, d / 2 - 0.38]} size={[w - armW * 1.3, 2.25, 0.68]} radius={0.24} color={darken(color, 0.05)} rough={sur.roughness} metal={sur.metalness} />
      {/* back cushions */}
      {Array.from({ length: n }).map((_, i) => {
        const x = -innerW / 2 + seatW * (i + 0.5);
        return <R key={i} pos={[x, legH + 1.55, d / 2 - 0.85]} size={[seatW - 0.1, 1.55, 0.56]} radius={0.24} color={color} rough={sur.roughness} metal={sur.metalness} rot={[-0.12, 0, 0]} />;
      })}
      {/* seat cushions */}
      {Array.from({ length: n }).map((_, i) => {
        const x = -innerW / 2 + seatW * (i + 0.5);
        return <R key={i} pos={[x, legH + 0.83, -0.22]} size={[seatW - 0.08, 0.56, d * 0.66]} radius={0.2} color={lighten(color, 0.05)} rough={sur.roughness} metal={sur.metalness} />;
      })}
      {chaise && (
        <>
          <R pos={[w / 2 - 0.95, legH + 0.83, d / 2 - 1.45]} size={[1.82, 0.56, d - 2.6]} radius={0.2} color={color} rough={sur.roughness} metal={sur.metalness} />
          <R pos={[w / 2 - 0.95, legH + 1.55, d / 2 - 0.86]} size={[1.82, 1.5, 0.55]} radius={0.24} color={color} rough={sur.roughness} metal={sur.metalness} rot={[-0.12, 0, 0]} />
        </>
      )}
      {/* scatter cushions */}
      <R pos={[-w / 2 + armW + 0.45, legH + 1.5, d / 2 - 1.28]} size={[0.95, 0.95, 0.34]} radius={0.18} color="#d2a24c" rough={0.9} rot={[-0.25, 0.45, 0.16]} />
      <R pos={[w / 2 - armW - 0.45, legH + 1.5, d / 2 - 1.28]} size={[0.88, 0.88, 0.32]} radius={0.17} color={C.linen} rough={0.93} rot={[-0.22, -0.4, -0.1]} />
      {n >= 3 && <R pos={[0.2, legH + 1.45, d / 2 - 1.35]} size={[0.75, 0.75, 0.3]} radius={0.15} color="#8f9f86" rough={0.92} rot={[-0.2, 0.08, 0.05]} />}
    </group>
  );
}

export function ArmchairModel({ w, d, color, sur }: ModelProps) {
  const legH = 0.34;
  const frame = C.walnutDark;
  return (
    <group>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <Cy key={i} pos={[sx * (w / 2 - 0.28), legH / 2, sz * (d / 2 - 0.28)]} args={[0.085, 0.06, legH, 10]} color={frame} rough={0.5} rot={[sx * 0.13, 0, sz * -0.13]} />
      ))}
      {/* shell / base */}
      <R pos={[0, legH + 0.45, 0]} size={[w, 0.72, d]} radius={0.22} color={darken(color, 0.14)} rough={sur.roughness} metal={sur.metalness} />
      {/* arms */}
      {[-1, 1].map((sx) => (
        <R key={sx} pos={[sx * (w / 2 - 0.21), legH + 0.95, 0.06]} size={[0.42, 1.35, d * 0.9]} radius={0.19} color={color} rough={sur.roughness} metal={sur.metalness} />
      ))}
      {/* back */}
      <R pos={[0, legH + 1.3, d / 2 - 0.28]} size={[w - 0.2, 2.05, 0.5]} radius={0.22} color={color} rough={sur.roughness} metal={sur.metalness} rot={[-0.08, 0, 0]} />
      {/* seat cushion */}
      <R pos={[0, legH + 0.88, -0.15]} size={[w - 0.7, 0.5, d * 0.66]} radius={0.2} color={lighten(color, 0.06)} rough={sur.roughness} metal={sur.metalness} />
      {/* back cushion */}
      <R pos={[0, legH + 1.52, d / 2 - 0.68]} size={[w - 0.76, 1.14, 0.36]} radius={0.18} color={lighten(color, 0.03)} rough={sur.roughness} metal={sur.metalness} rot={[-0.16, 0, 0]} />
      {/* throw pillow */}
      <R pos={[0.06, legH + 1.36, d / 2 - 0.98]} size={[0.88, 0.82, 0.28]} radius={0.16} color={w > 3.0 ? '#efe6d4' : '#d2a24c'} rough={0.92} rot={[-0.28, 0.15, 0.12]} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* TABLES                                                              */
/* ------------------------------------------------------------------ */
export function CoffeeTableModel({ w, d, color, sur }: ModelProps) {
  const legX = w / 2 - 0.36, legZ = d / 2 - 0.3;
  return (
    <group>
      <R pos={[0, 1.0, 0]} size={[w, 0.16, d]} radius={0.07} color={color} rough={sur.roughness} metal={sur.metalness} />
      <B pos={[0, 0.38, 0]} size={[w - 0.6, 0.1, d - 0.5]} color={darken(color, 0.25)} rough={0.55} />
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * legX, 0.52, sz * legZ]} size={[0.16, 1.0, 0.16]} color={darken(color, 0.12)} rough={0.5} />
      ))}
      {/* styled tray and books */}
      <B pos={[-w * 0.16, 1.105, 0.04]} size={[1.35, 0.06, 0.86]} color={C.brass} rough={0.35} metal={0.65} />
      <B pos={[-w * 0.18, 1.2, 0.02]} size={[0.78, 0.1, 0.58]} color="#c0744d" rough={0.8} rot={[0, 0.14, 0]} />
      <B pos={[-w * 0.17, 1.29, 0.0]} size={[0.68, 0.08, 0.5]} color={C.cream} rough={0.8} rot={[0, -0.1, 0]} />
      <Cy pos={[w * 0.24, 1.2, -0.1]} args={[0.22, 0.16, 0.36, 18]} color="#e8ddca" rough={0.35} />
      <LeafCluster x={w * 0.24} y={1.45} z={-0.1} spread={0.2} count={5} size={0.2} seed={3} />
      <B pos={[0, 0.48, 0.12]} size={[1.1, 0.08, 0.8]} color="#2e4057" rough={0.75} rot={[0, 0.2, 0]} />
    </group>
  );
}

export function SideTableModel({ w, d, color, sur, lampsOn }: ModelProps) {
  const r = Math.min(w, d) / 2;
  return (
    <group>
      <Cy pos={[0, 0.06, 0]} args={[r * 0.62, r * 0.68, 0.1, 24]} color={darken(color, 0.2)} rough={0.45} />
      <Cy pos={[0, 0.75, 0]} args={[0.06, 0.06, 1.3, 12]} color={C.brass} metal={0.75} rough={0.3} />
      <Cy pos={[0, 1.43, 0]} args={[r * 0.92, r * 0.92, 0.1, 28]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <Cy pos={[0, 1.52, 0]} args={[r * 0.55, r * 0.62, 0.05, 24]} color={darken(color, 0.12)} rough={0.5} />
      {/* lamp */}
      <Cy pos={[0, 1.62, 0]} args={[0.12, 0.18, 0.16, 16]} color={C.brass} metal={0.8} rough={0.3} />
      <Cy pos={[0, 1.98, 0]} args={[0.035, 0.045, 0.62, 10]} color={C.brass} metal={0.8} rough={0.3} />
      <LampShade pos={[0, 2.42, 0]} rTop={0.22} rBottom={0.38} h={0.55} lampsOn={lampsOn} />
    </group>
  );
}

export function TVUnitModel({ w, d, color, sur }: ModelProps) {
  const tvW = w * 0.84;
  const tvH = 2.85;
  const screenZ = -d / 2 + 0.26;
  return (
    <group>
      {/* floating console */}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - 0.32), 0.28, sz * (d / 2 - 0.28)]} size={[0.1, 0.56, 0.1]} color={C.charcoal} rough={0.45} metal={0.5} />
      ))}
      <B pos={[0, 0.98, 0]} size={[w, 0.86, d * 0.88]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <B pos={[0, 1.45, 0]} size={[w + 0.08, 0.08, d * 0.94]} color={lighten(color, 0.15)} rough={0.45} />
      {[0, 1, 2].map((i) => {
        const dw = (w - 0.16) / 3;
        const x = -w / 2 + 0.08 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, 0.98, d * 0.44 + 0.02]} size={[dw - 0.08, 0.64, 0.04]} color={darken(color, 0.14)} rough={sur.roughness + 0.05} />
            <B pos={[x, 1.14, d * 0.44 + 0.06]} size={[dw * 0.4, 0.05, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      {/* TV */}
      <B pos={[0, 1.52, screenZ + 0.06]} size={[1.2, 0.1, 0.7]} color={C.charcoal} rough={0.4} />
      <B pos={[0, 3.0, screenZ]} size={[tvW, tvH, 0.1]} color="#0e1114" rough={0.32} metal={0.4} />
      <B pos={[0, 3.0, screenZ + 0.058]} size={[tvW - 0.22, tvH - 0.22, 0.02]} color={C.screen} rough={0.12} metal={0.55} emissive="#1d3a46" emissiveIntensity={0.35} />
      <B pos={[0, 3.0, screenZ + 0.074]} size={[tvW - 0.6, tvH - 0.95, 0.012]} color="#274d5b" rough={0.2} metal={0.4} emissive="#2d5c6c" emissiveIntensity={0.28} cast={false} />
      {/* soundbar */}
      <R pos={[0, 1.56, -d * 0.12]} size={[w * 0.5, 0.14, 0.22]} radius={0.05} color={C.charcoal} rough={0.5} />
      {/* decor */}
      <Cy pos={[-w * 0.36, 1.72, d * 0.1]} args={[0.16, 0.24, 0.52, 18]} color="#e8ddca" rough={0.4} />
      <LeafCluster x={-w * 0.36} y={2.02} z={d * 0.1} spread={0.25} count={6} size={0.2} seed={2} />
      <B pos={[w * 0.34, 1.56, d * 0.08]} size={[0.65, 0.1, 0.45]} color="#d2a24c" rough={0.8} rot={[0, -0.15, 0]} />
      <B pos={[w * 0.34, 1.65, d * 0.08]} size={[0.6, 0.08, 0.42]} color="#f1ebdf" rough={0.8} rot={[0, 0.1, 0]} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* DINING                                                              */
/* ------------------------------------------------------------------ */
function DiningChair({ x, z, rot, color, sur }: { x: number; z: number; rot: number; color: string; sur: Surf }) {
  return (
    <group position={[x, 0, z]} rotation={[0, -r3(rot), 0]}>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * 0.58, 0.74, sz * 0.56]} size={[0.1, 1.48, 0.1]} color={C.walnutDark} rough={0.55} />
      ))}
      <R pos={[0, 1.56, 0]} size={[1.46, 0.24, 1.46]} radius={0.11} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[0, 2.42, 0.72]} size={[1.46, 1.55, 0.2]} radius={0.1} color={color} rough={sur.roughness} metal={sur.metalness} rot={[-0.08, 0, 0]} />
      <B pos={[0, 2.42, 0.84]} size={[1.1, 1.15, 0.04]} color={darken(color, 0.15)} rough={0.85} cast={false} rot={[-0.08, 0, 0]} />
    </group>
  );
}

export function DiningSetModel({ w, d, color, sur, count }: ModelProps & { count: 4 | 6 | 8 }) {
  const tableW = w - 1.1;
  const tableD = count === 4 ? 2.5 : 2.7;
  const perSide = count / 2;
  const chairZ = tableD / 2 + 0.56;
  const topY = 2.5;
  const stoolX = Array.from({ length: perSide }).map((_, i) => {
    const span = tableW * 0.76;
    return perSide === 1 ? 0 : -span / 2 + (i * span) / (perSide - 1);
  });
  return (
    <group>
      {/* table */}
      <R pos={[0, topY, 0]} size={[tableW, 0.16, tableD]} radius={0.06} color={C.walnut} rough={0.42} />
      <B pos={[0, topY - 0.2, 0]} size={[tableW - 0.5, 0.24, tableD - 0.6]} color={C.walnutDark} rough={0.55} />
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <B pos={[sx * (tableW / 2 - 1.05), 1.2, 0]} size={[0.34, 2.25, tableD - 0.8]} color={darken(C.walnut, 0.08)} rough={0.5} />
          <B pos={[sx * (tableW / 2 - 1.05), 0.13, 0]} size={[0.95, 0.26, tableD - 0.4]} color={C.walnutDark} rough={0.5} />
        </group>
      ))}
      {/* plates + centrepiece */}
      {stoolX.map((x, i) => (
        <group key={i}>
          <Cy pos={[x, topY + 0.1, chairZ - tableD / 2 - 0.22]} args={[0.34, 0.34, 0.045, 22]} color={C.cream} rough={0.35} />
          <Cy pos={[x, topY + 0.1, -(chairZ - tableD / 2 - 0.22)]} args={[0.34, 0.34, 0.045, 22]} color={C.cream} rough={0.35} />
        </group>
      ))}
      <Cy pos={[0, topY + 0.18, 0]} args={[0.32, 0.22, 0.3, 20]} color={C.stone} rough={0.35} />
      <LeafCluster x={0} y={topY + 0.42} z={0} spread={0.38} count={7} size={0.26} seed={7} />
      {/* chairs */}
      {stoolX.map((x, i) => (
        <group key={i}>
          <DiningChair x={x} z={chairZ} rot={0} color={color} sur={sur} />
          <DiningChair x={x} z={-chairZ} rot={180} color={color} sur={sur} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* STORAGE / MEDIA                                                     */
/* ------------------------------------------------------------------ */
export function SideboardModel({ w, d, color, sur }: ModelProps) {
  const doors = 3;
  const slats = Math.floor((w - 0.28) * 9);
  return (
    <group>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <B key={i} pos={[sx * (w / 2 - 0.22), 0.22, sz * (d / 2 - 0.2)]} size={[0.09, 0.44, 0.09]} color={C.brass} metal={0.78} rough={0.3} rot={[sx * 0.1, 0, sz * -0.1]} />
      ))}
      <B pos={[0, 1.42, 0]} size={[w, 2.0, d]} color={darken(color, 0.1)} rough={sur.roughness} metal={sur.metalness} />
      <B pos={[0, 2.46, 0]} size={[w + 0.08, 0.1, d + 0.06]} color={lighten(color, 0.14)} rough={0.45} />
      {Array.from({ length: slats }).map((_, i) => {
        const sw = (w - 0.3) / slats;
        return <B key={i} pos={[-w / 2 + 0.15 + sw * (i + 0.5), 1.4, d / 2 + 0.025]} size={[sw * 0.58, 1.72, 0.055]} color={i % 5 === 0 ? color : lighten(color, 0.04)} rough={sur.roughness} cast={false} />;
      })}
      {Array.from({ length: doors - 1 }).map((_, i) => (
        <B key={i} pos={[-w / 2 + ((i + 1) * w) / doors, 1.4, d / 2 + 0.06]} size={[0.04, 1.84, 0.02]} color={darken(color, 0.35)} cast={false} />
      ))}
      {/* top styling */}
      <Cy pos={[-w * 0.28, 2.7, 0]} args={[0.14, 0.22, 0.44, 18]} color="#e8ddca" rough={0.4} />
      <LeafCluster x={-w * 0.28} y={2.98} z={0} spread={0.3} count={7} size={0.24} seed={9} />
      <B pos={[w * 0.22, 2.56, 0]} size={[0.85, 0.08, 0.55]} color="#2f4a3c" rough={0.75} rot={[0, 0.1, 0]} />
      <Cy pos={[w * 0.06, 2.68, 0.03]} args={[0.26, 0.18, 0.14, 18]} color={C.brass} metal={0.55} rough={0.35} />
    </group>
  );
}

export function BookshelfModel({ w, d, h, color, sur }: ModelProps) {
  const shelfCount = 5;
  const palette = ['#c0744d', '#3f6c6a', '#d2a24c', '#8f9f86', '#2e4057', '#e8ddca', '#68495e', '#9d4f35'];
  const shelves = Array.from({ length: shelfCount }).map((_, i) => 0.55 + (i * (h - 1.0)) / shelfCount);
  return (
    <group>
      <B pos={[0, h / 2, -d / 2 + 0.06]} size={[w, h, 0.12]} color={darken(color, 0.55)} rough={0.7} />
      {[-1, 1].map((sx) => (
        <B key={sx} pos={[sx * (w / 2 - 0.09), h / 2, 0]} size={[0.18, h, d]} color={color} rough={sur.roughness} metal={sur.metalness} />
      ))}
      {shelves.map((y, i) => (
        <B key={i} pos={[0, y, 0]} size={[w - 0.18, 0.13, d]} color={color} rough={sur.roughness} />
      ))}
      <B pos={[0, h - 0.08, 0]} size={[w + 0.04, 0.16, d + 0.04]} color={color} rough={sur.roughness} />
      {shelves.slice(0, -1).map((y, row) => {
        const items: JSX.Element[] = [];
        let cursor = -w / 2 + 0.26;
        let k = 0;
        while (cursor < w / 2 - 0.42) {
          const bw = 0.16 + ((row * 7 + k * 3) % 5) * 0.035;
          const bh = 0.75 + ((row * 5 + k * 11) % 7) * 0.065;
          const lean = (row + k) % 6 === 4;
          items.push(
            <B key={`${row}-${k}`} pos={[cursor + bw / 2, y + 0.065 + bh / 2, -d / 2 + 0.36]} size={[bw, bh, d * 0.56]} color={palette[(row * 3 + k * 5) % palette.length]} rough={0.82} rot={[0, 0, lean ? -0.18 : 0]} />,
          );
          cursor += bw + 0.025;
          k++;
          if (k % 6 === 0) {
            // gap with an object
            if (cursor < w / 2 - 0.62) {
              items.push(<Cy key={`v-${row}-${k}`} pos={[cursor + 0.2, y + 0.31, 0.0]} args={[0.1, 0.16, 0.36, 14]} color="#d7c3a6" rough={0.4} />);
              items.push(<LeafCluster key={`l-${row}-${k}`} x={cursor + 0.2} y={y + 0.54} z={0.0} spread={0.16} count={4} size={0.16} seed={row + k} />);
            }
            cursor += 0.5;
          }
        }
        return <group key={row}>{items}</group>;
      })}
    </group>
  );
}

export function ConsoleModel({ w, d, color, sur, lampsOn }: ModelProps) {
  return (
    <group>
      <B pos={[0, 2.42, 0]} size={[w, 0.13, d]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <B pos={[0, 1.93, 0]} size={[w * 0.86, 0.52, d * 0.84]} color={darken(color, 0.14)} rough={sur.roughness} />
      {[0, 1].map((i) => (
        <B key={i} pos={[(i - 0.5) * w * 0.42, 1.93, d * 0.42 + 0.02]} size={[w * 0.4, 0.36, 0.035]} color={color} rough={sur.roughness} />
      ))}
      <Cy pos={[0, 1.93, d * 0.42 + 0.065]} args={[0.055, 0.055, 0.24, 12]} color={C.brass} metal={0.85} rough={0.3} rot={[0, 0, Math.PI / 2]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <B key={`${sx}-${sz}`} pos={[sx * (w / 2 - 0.22), 1.17, sz * (d / 2 - 0.2)]} size={[0.08, 2.34, 0.08]} color={C.charcoal} rough={0.45} metal={0.5} />),
      )}
      <B pos={[0, 0.19, 0]} size={[w - 0.36, 0.07, d - 0.36]} color={darken(color, 0.2)} rough={0.55} />
      {/* decor */}
      <Cy pos={[-w * 0.25, 2.64, 0]} args={[0.26, 0.2, 0.2, 22]} color={C.brass} rough={0.4} metal={0.5} />
      <Sp pos={[-w * 0.25 + 0.12, 2.76, 0.02]} radius={0.16} color="#c0744d" rough={0.6} />
      <Cy pos={[w * 0.26, 2.7, -0.04]} args={[0.12, 0.18, 0.4, 16]} color="#e8ddca" rough={0.4} />
      <Cy pos={[w * 0.26, 3.08, -0.04]} args={[0.03, 0.04, 0.38, 10]} color={C.brass} metal={0.8} rough={0.3} />
      <LampShade pos={[w * 0.26, 3.38, -0.04]} rTop={0.2} rBottom={0.34} h={0.48} lampsOn={lampsOn} />
    </group>
  );
}

export function RugModel({ w, d, color }: ModelProps) {
  return (
    <group>
      <R pos={[0, 0.025, 0]} size={[w, 0.05, d]} radius={0.02} color={lighten(color, 0.25)} rough={0.96} cast={false} />
      <R pos={[0, 0.065, 0]} size={[w - 0.55, 0.035, d - 0.55]} radius={0.02} color={color} rough={0.97} cast={false} />
      <B pos={[0, 0.09, 0]} size={[w * 0.55, 0.02, 0.32]} color={darken(color, 0.14)} rough={0.96} cast={false} />
      <B pos={[0, 0.09, 0]} size={[0.32, 0.025, d * 0.55]} color={darken(color, 0.14)} rough={0.96} cast={false} />
      {[-1, 1].map((sx) => (
        <B key={sx} pos={[sx * (w / 2 - 0.28), 0.09, 0]} size={[0.1, 0.02, d - 0.8]} color={lighten(color, 0.5)} rough={0.95} cast={false} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* STUDY                                                               */
/* ------------------------------------------------------------------ */
export function DeskModel({ w, d, color, sur, lampsOn }: ModelProps) {
  return (
    <group>
      <R pos={[0, 2.34, 0]} size={[w, 0.14, d]} radius={0.05} color={color} rough={sur.roughness} metal={sur.metalness} />
      {/* pedestal right */}
      <B pos={[w / 2 - 0.72, 1.26, 0]} size={[1.25, 2.02, d - 0.24]} color={darken(color, 0.1)} rough={0.55} />
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <B pos={[w / 2 - 0.72, 0.56 + i * 0.6, d / 2 - 0.11]} size={[1.08, 0.5, 0.04]} color={color} rough={sur.roughness} />
          <B pos={[w / 2 - 0.72, 0.62 + i * 0.6, d / 2 - 0.065]} size={[0.38, 0.05, 0.05]} color={C.brass} metal={0.85} rough={0.3} />
        </group>
      ))}
      {[-1, 1].map((sz) => (
        <B key={sz} pos={[-w / 2 + 0.24, 0.9, sz * (d / 2 - 0.24)]} size={[0.12, 1.8, 0.12]} color={darken(color, 0.25)} rough={0.5} />
      ))}
      <B pos={[-w * 0.12, 1.95, -d / 2 + 0.14]} size={[w * 0.55, 0.5, 0.08]} color={darken(color, 0.15)} rough={0.55} />
      {/* laptop */}
      <B pos={[-w * 0.15, 2.44, 0.1]} size={[1.25, 0.05, 0.86]} color="#b7bcc0" rough={0.35} metal={0.65} />
      <B pos={[-w * 0.15, 2.88, -0.32]} size={[1.25, 0.84, 0.04]} color="#2a343c" rough={0.3} metal={0.4} rot={[-0.2, 0, 0]} />
      {/* notebook + lamp */}
      <B pos={[-w * 0.34, 2.44, 0.28]} size={[0.62, 0.05, 0.8]} color="#c0744d" rough={0.8} rot={[0, 0.16, 0]} />
      <Cy pos={[w * 0.36, 2.46, -d * 0.18]} args={[0.14, 0.19, 0.08, 16]} color={C.charcoal} rough={0.4} metal={0.4} />
      <Cy pos={[w * 0.36, 2.86, -d * 0.18]} args={[0.03, 0.03, 0.76, 10]} color={C.charcoal} rough={0.4} metal={0.5} />
      <Cy pos={[w * 0.31, 3.22, -d * 0.18]} args={[0.03, 0.03, 0.48, 10]} color={C.charcoal} rough={0.4} metal={0.5} rot={[0, 0, 1.0]} />
      <LampShade pos={[w * 0.24, 3.18, -d * 0.18]} rTop={0.13} rBottom={0.24} h={0.34} lampsOn={lampsOn} rot={[0, 0, 0.3]} />
      <Cy pos={[w * 0.3, 2.55, d * 0.1]} args={[0.11, 0.1, 0.28, 14]} color="#8f9f86" rough={0.4} />
    </group>
  );
}

export function StudyChairModel({ w, d, color, sur }: ModelProps) {
  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return <B key={i} pos={[Math.cos(a) * 0.48, 0.13, Math.sin(a) * 0.48]} size={[0.5, 0.11, 0.14]} color={C.charcoal} rough={0.4} metal={0.5} rot={[0, -a, 0]} />;
      })}
      <Cy pos={[0, 0.42, 0]} args={[0.07, 0.08, 0.7, 12]} color={C.chrome} rough={0.3} metal={0.8} />
      <R pos={[0, 1.33, 0]} size={[1.36, 0.3, 1.32]} radius={0.14} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[0, 2.25, 0.6]} size={[1.32, 1.45, 0.24]} radius={0.13} color={color} rough={sur.roughness} metal={sur.metalness} rot={[-0.12, 0, 0]} />
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <B pos={[sx * 0.76, 1.8, 0.08]} size={[0.1, 0.08, 0.82]} color={C.charcoal} rough={0.4} metal={0.4} />
          <B pos={[sx * 0.76, 1.55, 0.46]} size={[0.08, 0.5, 0.08]} color={C.charcoal} rough={0.4} metal={0.4} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* OUTDOOR + DECOR                                                     */
/* ------------------------------------------------------------------ */
export function BistroSetModel({ color, sur }: ModelProps) {
  return (
    <group>
      <Cy pos={[0, 0.07, 0]} args={[0.58, 0.62, 0.14, 24]} color={C.charcoal} rough={0.55} metal={0.35} />
      <Cy pos={[0, 1.2, 0]} args={[0.07, 0.1, 2.2, 12]} color={C.charcoal} rough={0.55} metal={0.35} />
      <Cy pos={[0, 2.38, 0]} args={[0.95, 0.95, 0.12, 30]} color={color} rough={0.42} />
      <Cy pos={[0, 2.5, 0.05]} args={[0.22, 0.3, 0.22, 18]} color="#c0744d" rough={0.5} />
      <LeafCluster x={0} y={2.72} z={0.05} spread={0.28} count={6} size={0.2} seed={5} />
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.12, 0, 0]} rotation={[0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([cx, cz], i) => (
            <B key={i} pos={[cx * 0.52, 0.72, cz * 0.52]} size={[0.09, 1.44, 0.09]} color={C.teak} rough={0.55} />
          ))}
          <R pos={[0, 1.54, 0]} size={[1.25, 0.22, 1.25]} radius={0.1} color={C.cream} rough={0.9} />
          <R pos={[0, 2.28, 0.56]} size={[1.25, 1.35, 0.2]} radius={0.1} color={color} rough={sur.roughness} rot={[-0.1, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

export function DeckChairModel({ w, d, color, sur }: ModelProps) {
  const wood = C.teak;
  return (
    <group>
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <B pos={[sx * (w / 2 - 0.16), 1.75, 0.42]} size={[0.16, 0.16, 2.0]} color={wood} rough={0.5} rot={[0.12, 0, 0]} />
          <B pos={[sx * (w / 2 - 0.16), 0.85, -d / 2 + 0.52]} size={[0.14, 1.7, 0.14]} color={wood} rough={0.5} />
          <B pos={[sx * (w / 2 - 0.16), 0.6, d / 2 - 0.5]} size={[0.14, 1.2, 0.14]} color={wood} rough={0.5} />
          <B pos={[sx * (w / 2 - 0.16), 1.7, -0.12]} size={[0.12, 0.12, 1.5]} color={wood} rough={0.5} />
        </group>
      ))}
      <B pos={[0, 0.82, 0.12]} size={[w - 0.28, 0.14, 2.0]} color={wood} rough={0.5} />
      <B pos={[0, 0.82, -d / 2 + 0.45]} size={[w - 0.28, 0.14, 0.42]} color={wood} rough={0.5} />
      <R pos={[0, 1.3, 0.05]} size={[w - 0.5, 0.34, 1.95]} radius={0.15} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[0, 2.08, d / 2 - 0.62]} size={[w - 0.5, 0.32, 1.9]} radius={0.15} color={color} rough={sur.roughness} metal={sur.metalness} rot={[-0.95, 0, 0]} />
      <R pos={[0.25, 1.7, d / 2 - 1.02]} size={[0.85, 0.78, 0.26]} radius={0.14} color={C.cream} rough={0.92} rot={[-0.8, 0.1, 0.1]} />
    </group>
  );
}

export function PlantModel({ w, color, tall, small, outdoorPlanter }: { w: number; color: string; tall?: boolean; small?: boolean; outdoorPlanter?: boolean }) {
  if (outdoorPlanter) {
    const len = Math.max(1.4, w - 0.3);
    const n = 5;
    return (
      <group>
        <R pos={[0, 0.62, 0]} size={[len, 1.12, 1.05]} radius={0.08} color={color} rough={0.6} />
        <B pos={[0, 1.19, 0]} size={[len - 0.16, 0.08, 0.9]} color={C.soil} rough={0.95} />
        {Array.from({ length: n }).map((_, i) => {
          const x = -len / 2 + 0.35 + (i * (len - 0.7)) / (n - 1);
          return (
            <group key={i}>
              <Cy pos={[x, 1.6, 0]} args={[0.035, 0.05, 0.9, 8]} color="#5f6f3f" rough={0.8} />
              <LeafCluster x={x} y={2.0 + (i % 2) * 0.22} z={0} spread={0.34} count={7} size={0.32} seed={i + 2} />
            </group>
          );
        })}
      </group>
    );
  }
  const potR = small ? 0.34 : w * 0.26;
  const potH = small ? 0.72 : 1.05;
  const trunkH = tall ? 3.6 : small ? 0.9 : 2.1;
  const crown = tall ? 0.75 : small ? 0.42 : 0.62;
  return (
    <group>
      <Cy pos={[0, potH / 2, 0]} args={[potR, potR * 0.78, potH, 22]} color={color} rough={0.6} />
      <Cy pos={[0, potH + 0.01, 0]} args={[potR * 0.9, potR * 0.9, 0.06, 22]} color={C.soil} rough={0.95} />
      <Cy pos={[0, potH + trunkH / 2, 0]} args={[0.07, 0.1, trunkH, 9]} color="#6d5a3e" rough={0.8} />
      <LeafCluster x={0} y={potH + trunkH} z={0} spread={crown} count={tall ? 12 : 9} size={tall ? 0.62 : small ? 0.3 : 0.48} seed={tall ? 11 : 6} />
      {!tall && <LeafCluster x={0.12} y={potH + trunkH * 0.72} z={-0.1} spread={crown * 0.65} count={6} size={small ? 0.24 : 0.38} seed={2} />}
    </group>
  );
}

export function FloorLampModel({ w, color, lampsOn }: ModelProps) {
  const r = Math.min(0.34, w * 0.25);
  return (
    <group>
      <Cy pos={[0, 0.06, 0]} args={[r, r * 1.15, 0.12, 24]} color={color} rough={0.35} metal={0.6} />
      <Cy pos={[0, 2.65, 0]} args={[0.045, 0.05, 5.2, 12]} color={C.brass} rough={0.32} metal={0.8} />
      <Cy pos={[0, 5.15, 0]} args={[0.26, 0.46, 0.64, 24]} color="#f4e8d0" rough={0.9} open emissive={lampsOn ? '#ffd28a' : undefined} emissiveIntensity={lampsOn ? 1.5 : 0} cast={false} />
      {lampsOn && <Sp pos={[0, 5.05, 0]} radius={0.17} color="#ffe3b0" emissive="#ffc875" emissiveIntensity={2.6} cast={false} />}
    </group>
  );
}

export function PendantModel({ color, sur, lampsOn }: ModelProps) {
  return (
    <group>
      <Cy pos={[0, 9.96, 0]} args={[0.26, 0.26, 0.08, 20]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <Cy pos={[0, 8.2, 0]} args={[0.035, 0.035, 3.5, 8]} color={C.charcoal} rough={0.4} metal={0.5} />
      <Cy pos={[0, 6.32, 0]} args={[0.3, 0.78, 0.62, 28]} color={color} rough={sur.roughness} metal={sur.metalness} open />
      <Cy pos={[0, 6.34, 0]} args={[0.28, 0.74, 0.58, 28]} color={lighten(color, 0.45)} rough={0.6} emissive={lampsOn ? '#ffd28a' : undefined} emissiveIntensity={lampsOn ? 0.8 : 0} cast={false} />
      <Sp pos={[0, 6.12, 0]} radius={0.2} color="#ffe3b2" emissive="#ffc875" emissiveIntensity={lampsOn ? 2.6 : 0.4} cast={false} />
    </group>
  );
}

export function MirrorModel({ w, d, h, color, sur }: ModelProps) {
  return (
    <group>
      <B pos={[0, 0.12, 0]} size={[w * 0.8, 0.2, d]} color={darken(color, 0.15)} rough={0.55} />
      <R pos={[0, 3.15, 0]} size={[w, h - 0.55, d * 0.5]} radius={0.3} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[0, 3.15, d * 0.16]} size={[w - 0.3, h - 0.88, 0.04]} radius={0.26} color="#b9d4d8" rough={0.04} metal={0.94} cast={false} />
      <B pos={[-w * 0.24, 3.35, d * 0.2]} size={[0.12, 3.2, 0.02]} color="#e9f3f4" rough={0.04} metal={0.6} cast={false} rot={[0, 0, -0.3]} />
    </group>
  );
}

export function ArtworkModel({ w, color, sur }: ModelProps) {
  const y0 = 4.45;
  return (
    <group>
      <B pos={[0, y0, 0]} size={[w, 2.7, 0.14]} color={C.walnutDark} rough={0.5} />
      <B pos={[0, y0, 0.08]} size={[w - 0.26, 2.44, 0.04]} color="#efe7d8" rough={0.9} cast={false} />
      <B pos={[-w * 0.18, y0 + 0.25, 0.12]} size={[w * 0.45, 1.45, 0.04]} color={color} rough={0.85} cast={false} />
      <B pos={[w * 0.15, y0 - 0.3, 0.125]} size={[w * 0.34, 1.2, 0.04]} color={darken(color, 0.35)} rough={0.85} cast={false} />
      <Cy pos={[w * 0.18, y0 + 0.48, 0.14]} args={[0.42, 0.42, 0.05, 28]} color="#d2a24c" rough={0.82} rot={[Math.PI / 2, 0, 0]} cast={false} />
      <B pos={[-w * 0.05, y0 - 0.72, 0.13]} size={[w * 0.36, 0.16, 0.04]} color="#22272b" rough={0.85} cast={false} rot={[0, 0, 0.18]} />
    </group>
  );
}

export function CurtainsModel({ w, color, sur, metal }: ModelProps & { metal?: number }) {
  void metal;
  const panels = [-1, 1];
  return (
    <group>
      <Cy pos={[0, 9.45, 0]} args={[0.05, 0.05, w + 0.3, 10]} color={C.brass} rough={0.35} metal={0.8} rot={[0, 0, Math.PI / 2]} />
      {panels.map((sx) => (
        <group key={sx} position={[sx * (w / 2 - 0.72), 0, 0]}>
          {[0, 1, 2, 3, 4].map((j) => (
            <R key={j} pos={[(j - 2) * 0.27, 4.78, j % 2 === 0 ? 0.07 : -0.05]} size={[0.26, 8.9, 0.16]} radius={0.1} color={j % 2 === 0 ? color : darken(color, 0.07)} rough={sur.roughness} metal={sur.metalness} />
          ))}
        </group>
      ))}
    </group>
  );
}
