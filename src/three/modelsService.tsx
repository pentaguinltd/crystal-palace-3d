import { C, B, R, Cy, Sp, r3, darken, lighten, LeafCluster } from './kit';
import type { ModelProps } from './modelsSoft';

/* ================================================================== */
/* KITCHENS                                                            */
/* ================================================================== */
function KitchenBaseParts({ w, d, color, sur }: { w: number; d: number; color: string; sur: ModelProps['sur'] }) {
  const baseH = 2.78;
  const toe = 0.16;
  const topY = toe + baseH + 0.08; // top surface
  const thick = Math.min(2.12, d * 0.48);
  const runZ = -d / 2;
  const runZc = runZ + thick / 2;
  const retXc = -w / 2 + thick / 2;
  const retLen = d - thick;
  const retZc = runZ + thick + retLen / 2;
  const runDoors = Math.max(2, Math.round(w / 1.55));
  const retDoors = Math.max(1, Math.round(retLen / 1.55));
  const upperH = 2.2;
  const upperBottom = topY + 1.95;
  const upperBody = 1.34;
  const runUpperLen = w - thick - 0.16;
  const runUpperCx = -w / 2 + thick + 0.1 + runUpperLen / 2;
  const retUpperLen = Math.max(1.2, retLen - 0.2);
  const retUpperCz = runZ + thick + 0.12 + retUpperLen / 2;
  const lightOn = 0.65;
  return (
    <group>
      {/* toe kicks + base bodies */}
      <B pos={[0, toe / 2, runZc - 0.03]} size={[w - 0.14, toe, thick - 0.1]} color={C.charcoal} rough={0.7} />
      <B pos={[retXc - 0.02, toe / 2, retZc]} size={[thick - 0.1, toe, retLen - 0.05]} color={C.charcoal} rough={0.7} />
      <B pos={[0, toe + baseH / 2, runZc]} size={[w, baseH, thick]} color={darken(color, 0.25)} rough={0.6} />
      <B pos={[retXc, toe + baseH / 2, retZc]} size={[thick, baseH, retLen]} color={darken(color, 0.25)} rough={0.6} />
      {/* fronts - run */}
      {Array.from({ length: runDoors }).map((_, i) => {
        const dw = (w - 0.1) / runDoors;
        const x = -w / 2 + 0.05 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, toe + baseH / 2, runZ + thick + 0.026]} size={[dw - 0.07, baseH - 0.12, 0.055]} color={lighten(color, i % 2 ? 0.04 : 0.01)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[x, toe + baseH - 0.32, runZ + thick + 0.08]} size={[dw * 0.42, 0.06, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
            {i === Math.floor(runDoors / 2) && <B pos={[x, toe + baseH * 0.36, runZ + thick + 0.06]} size={[dw - 0.07, 0.03, 0.03]} color={darken(color, 0.22)} cast={false} />}
          </group>
        );
      })}
      {/* fronts - return */}
      {Array.from({ length: retDoors }).map((_, i) => {
        const dw = retLen / retDoors;
        const z = runZ + thick + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[retXc + thick / 2 + 0.026, toe + baseH / 2, z]} size={[0.055, baseH - 0.12, dw - 0.07]} color={lighten(color, i % 2 ? 0.01 : 0.04)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[retXc + thick / 2 + 0.08, toe + baseH - 0.32, z]} size={[0.05, 0.06, dw * 0.42]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      {/* counter tops */}
      <R pos={[0.04, topY - 0.08, runZc + 0.04]} size={[w + 0.1, 0.16, thick + 0.16]} radius={0.03} color={C.stone} rough={0.34} />
      <R pos={[retXc + 0.04, topY - 0.08, retZc - 0.02]} size={[thick + 0.16, 0.16, retLen + 0.1]} radius={0.03} color={C.stone} rough={0.34} />
      {/* backsplashes */}
      <B pos={[runUpperCx, (topY + upperBottom) / 2, runZ + 0.035]} size={[runUpperLen + 0.08, upperBottom - topY, 0.06]} color="#e9e4d8" rough={0.32} />
      <B pos={[-w / 2 + 0.035, (topY + upperBottom) / 2, retUpperCz]} size={[0.06, upperBottom - topY, retUpperLen + 0.08]} color="#e9e4d8" rough={0.32} />
      {/* upper cabinets - run */}
      <B pos={[runUpperCx, upperBottom + upperH / 2, runZ + upperBody / 2]} size={[runUpperLen, upperH, upperBody]} color={darken(color, 0.12)} rough={0.6} />
      {Array.from({ length: Math.max(2, Math.round(runUpperLen / 1.15)) }).map((_, i, arr) => {
        const n = arr.length;
        const dw = (runUpperLen - 0.08) / n;
        const x = runUpperCx - runUpperLen / 2 + 0.04 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, upperBottom + upperH / 2, runZ + upperBody + 0.026]} size={[dw - 0.06, upperH - 0.1, 0.05]} color={lighten(color, i % 2 ? 0.03 : 0.07)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[x, upperBottom + 0.24, runZ + upperBody + 0.075]} size={[dw * 0.38, 0.055, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      {/* upper cabinets - return */}
      <B pos={[-w / 2 + upperBody / 2, upperBottom + upperH / 2, retUpperCz]} size={[upperBody, upperH, retUpperLen]} color={darken(color, 0.12)} rough={0.6} />
      {Array.from({ length: Math.max(1, Math.round(retUpperLen / 1.1)) }).map((_, i, arr) => {
        const n = arr.length;
        const dw = (retUpperLen - 0.08) / n;
        const z = retUpperCz - retUpperLen / 2 + 0.04 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[-w / 2 + upperBody + 0.026, upperBottom + upperH / 2, z]} size={[0.05, upperH - 0.1, dw - 0.06]} color={lighten(color, i % 2 ? 0.03 : 0.07)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[-w / 2 + upperBody + 0.075, upperBottom + 0.24, z]} size={[0.05, 0.055, dw * 0.38]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      {/* under-cabinet lighting */}
      <B pos={[runUpperCx, upperBottom - 0.015, runZ + upperBody - 0.14]} size={[runUpperLen * 0.86, 0.03, 0.09]} color="#fff2d8" emissive="#ffd28a" emissiveIntensity={lightOn} cast={false} />
      <B pos={[-w / 2 + upperBody - 0.14, upperBottom - 0.015, retUpperCz]} size={[0.09, 0.03, retUpperLen * 0.84]} color="#fff2d8" emissive="#ffd28a" emissiveIntensity={lightOn} cast={false} />
      {/* sink on run */}
      <Sink x={w / 2 - Math.min(2.1, w * 0.26)} z={runZ + thick / 2 + 0.05} topY={topY} />
      {/* hob on return */}
      <Hob x={retXc + 0.02} z={retZc - retLen * 0.12} topY={topY} />
      {/* herb pot on counter */}
      <group position={[runUpperCx - runUpperLen * 0.12, topY, runZ + thick - 0.42]}>
        <Cy pos={[0, 0.17, 0]} args={[0.17, 0.22, 0.34, 16]} color="#dccdb4" rough={0.5} />
        <LeafCluster x={0} y={0.42} z={0} spread={0.24} count={6} size={0.2} seed={4} />
      </group>
    </group>
  );
}

function Sink({ x, z, topY }: { x: number; z: number; topY: number }) {
  return (
    <group position={[x, 0, z]}>
      <B pos={[0, topY + 0.012, 0]} size={[1.85, 0.035, 1.16]} color={C.steel} rough={0.28} metal={0.82} />
      <B pos={[0, topY + 0.034, 0]} size={[1.58, 0.022, 0.9]} color="#707a80" rough={0.22} metal={0.72} />
      <B pos={[0, topY - 0.06, 0]} size={[0.06, 0.16, 0.6]} color={C.chrome} rough={0.25} metal={0.85} />
      {/* faucet */}
      <Cy pos={[0, topY + 0.42, -0.5]} args={[0.05, 0.06, 0.82, 12]} color={C.chrome} rough={0.22} metal={0.9} />
      <B pos={[0, topY + 0.83, -0.22]} size={[0.1, 0.1, 0.62]} color={C.chrome} rough={0.22} metal={0.9} />
      <Cy pos={[0, topY + 0.74, 0.08]} args={[0.045, 0.045, 0.2, 10]} color={C.chrome} rough={0.22} metal={0.9} />
      <Cy pos={[0.23, topY + 0.24, -0.5]} args={[0.045, 0.045, 0.22, 10]} color={C.chrome} rough={0.25} metal={0.88} rot={[0, 0, 0.5]} />
      {/* soap bottle */}
      <Cy pos={[-1.0, topY + 0.13, -0.35]} args={[0.07, 0.08, 0.26, 12]} color="#8f9f86" rough={0.4} />
      <Cy pos={[-1.0, topY + 0.3, -0.35]} args={[0.025, 0.025, 0.1, 8]} color={C.charcoal} rough={0.4} />
    </group>
  );
}

function Hob({ x, z, topY }: { x: number; z: number; topY: number }) {
  return (
    <group position={[x, 0, z]}>
      <B pos={[0, topY + 0.014, 0]} size={[1.25, 0.03, 1.9]} color="#17191c" rough={0.16} metal={0.35} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Cy key={`${sx}-${sz}`} pos={[sx * 0.3, topY + 0.034, sz * 0.48]} args={[0.24, 0.24, 0.014, 20]} color="#363b41" rough={0.25} metal={0.55} />
        )),
      )}
      <Cy pos={[0.3, topY + 0.034, -0.48]} args={[0.16, 0.16, 0.016, 20]} color="#b8432e" rough={0.3} metal={0.2} emissive="#b8432e" emissiveIntensity={0.3} />
      {/* pot */}
      <Cy pos={[-0.3, topY + 0.23, 0.48]} args={[0.3, 0.28, 0.36, 24]} color={C.steel} rough={0.28} metal={0.8} />
      <Cy pos={[-0.3, topY + 0.42, 0.48]} args={[0.32, 0.32, 0.035, 24]} color={C.chrome} rough={0.22} metal={0.86} />
      <Cy pos={[-0.3, topY + 0.48, 0.48]} args={[0.07, 0.07, 0.1, 12]} color={C.charcoal} rough={0.4} />
      <B pos={[-0.66, topY + 0.3, 0.48]} size={[0.22, 0.07, 0.12]} color={C.charcoal} rough={0.45} />
      <B pos={[0.08, topY + 0.3, 0.48]} size={[0.22, 0.07, 0.12]} color={C.charcoal} rough={0.45} />
    </group>
  );
}

export function KitchenLModel({ w, d, color, sur }: ModelProps) {
  return (
    <group>
      <KitchenBaseParts w={w} d={d} color={color} sur={sur} />
    </group>
  );
}

export function KitchenCounterModel({ w, d, color, sur }: ModelProps) {
  const baseH = 2.78;
  const toe = 0.16;
  const topY = toe + baseH + 0.08;
  const runZ = -d / 2;
  const uBody = 1.3;
  const uBottom = topY + 1.95;
  const uLen = w - 0.1;
  const doors = Math.max(2, Math.round(w / 1.25));
  return (
    <group>
      <B pos={[0, toe / 2, -0.02]} size={[w - 0.12, toe, d - 0.1]} color={C.charcoal} rough={0.7} />
      <B pos={[0, toe + baseH / 2, 0]} size={[w, baseH, d]} color={darken(color, 0.25)} rough={0.6} />
      {Array.from({ length: doors }).map((_, i) => {
        const dw = (w - 0.08) / doors;
        const x = -w / 2 + 0.04 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, toe + baseH / 2, d / 2 + 0.026]} size={[dw - 0.06, baseH - 0.1, 0.055]} color={lighten(color, i % 2 ? 0.04 : 0.01)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[x, toe + baseH - 0.32, d / 2 + 0.08]} size={[dw * 0.42, 0.06, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
            {i === 1 && <B pos={[x, toe + baseH * 0.64, d / 2 + 0.06]} size={[dw - 0.06, 0.03, 0.03]} color={darken(color, 0.2)} cast={false} />}
          </group>
        );
      })}
      <R pos={[0, topY - 0.08, 0.03]} size={[w + 0.08, 0.16, d + 0.14]} radius={0.03} color={C.stone} rough={0.34} />
      <B pos={[0, (topY + uBottom) / 2, runZ + 0.035]} size={[uLen, uBottom - topY, 0.06]} color="#e9e4d8" rough={0.32} />
      <B pos={[0, uBottom + 1.1, runZ + uBody / 2]} size={[uLen, 2.2, uBody]} color={darken(color, 0.12)} rough={0.6} />
      {Array.from({ length: Math.max(2, Math.round(uLen / 1.1)) }).map((_, i, arr) => {
        const n = arr.length;
        const dw = (uLen - 0.08) / n;
        const x = -uLen / 2 + 0.04 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, uBottom + 1.1, runZ + uBody + 0.026]} size={[dw - 0.06, 2.1, 0.05]} color={lighten(color, i % 2 ? 0.03 : 0.07)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[x, uBottom + 0.24, runZ + uBody + 0.075]} size={[dw * 0.38, 0.055, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      <B pos={[0, uBottom - 0.015, runZ + uBody - 0.14]} size={[uLen * 0.86, 0.03, 0.09]} color="#fff2d8" emissive="#ffd28a" emissiveIntensity={0.65} cast={false} />
      <Sink x={w * 0.17} z={0.06} topY={topY} />
      <Hob x={-w * 0.22} z={0.02} topY={topY} />
    </group>
  );
}

export function KitchenIslandModel({ w, d, color, sur }: ModelProps) {
  const bodyH = 2.75;
  return (
    <group>
      <B pos={[0, 0.09, 0]} size={[w - 0.24, 0.18, d - 0.24]} color={C.charcoal} rough={0.7} />
      <B pos={[0, 0.18 + bodyH / 2, 0]} size={[w, bodyH, d]} color={darken(color, 0.22)} rough={0.6} />
      {[-1, 1].map((sz) => (
        <group key={sz}>
          {Array.from({ length: 3 }).map((_, i) => {
            const dw = (w - 0.1) / 3;
            const x = -w / 2 + 0.05 + dw * (i + 0.5);
            return (
              <group key={i}>
                <B pos={[x, 0.18 + bodyH / 2, sz * (d / 2 + 0.026)]} size={[dw - 0.07, bodyH - 0.12, 0.055]} color={lighten(color, i % 2 ? 0.05 : 0.02)} rough={sur.roughness} />
                <B pos={[x, 0.18 + bodyH - 0.34, sz * (d / 2 + 0.08)]} size={[dw * 0.4, 0.055, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
              </group>
            );
          })}
        </group>
      ))}
      <R pos={[0, 0.18 + bodyH + 0.09, 0]} size={[w + 0.18, 0.18, d + 0.16]} radius={0.04} color={C.stone} rough={0.32} />
      {/* styling */}
      <Cy pos={[-w * 0.22, 0.18 + bodyH + 0.3, 0]} args={[0.36, 0.26, 0.18, 24]} color="#e8ddca" rough={0.4} />
      <Sp pos={[-w * 0.25, 0.18 + bodyH + 0.48, 0.06]} radius={0.17} color="#c0744d" rough={0.55} />
      <Sp pos={[-w * 0.12, 0.18 + bodyH + 0.46, -0.05]} radius={0.16} color="#d2a24c" rough={0.55} />
      <Sp pos={[-w * 0.19, 0.18 + bodyH + 0.62, 0.01]} radius={0.15} color="#7fa063" rough={0.6} />
      <group position={[w * 0.26, 0.18 + bodyH + 0.18, 0.02]}>
        <Cy pos={[0, 0.16, 0]} args={[0.15, 0.19, 0.32, 16]} color="#dccdb4" rough={0.5} />
        <LeafCluster x={0} y={0.42} z={0} spread={0.24} count={6} size={0.2} seed={7} />
      </group>
    </group>
  );
}

export function FridgeModel({ w, d, h, color, sur }: ModelProps) {
  const front = d / 2 + 0.03;
  return (
    <group>
      <B pos={[0, h / 2 + 0.04, 0]} size={[w, h - 0.08, d]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <B pos={[0, 0.05, 0]} size={[w - 0.1, 0.1, d - 0.1]} color={C.charcoal} rough={0.6} />
      {/* French doors */}
      {[-1, 1].map((sx) => (
        <B key={sx} pos={[sx * (w / 4 - 0.01), h * 0.71 + 0.2, front]} size={[w / 2 - 0.05, h * 0.48, 0.06]} color={lighten(color, 0.06)} rough={sur.roughness} metal={sur.metalness} />
      ))}
      <B pos={[0, h * 0.31 + 0.05, front]} size={[w - 0.08, h * 0.36, 0.06]} color={lighten(color, 0.04)} rough={sur.roughness} metal={sur.metalness} />
      {/* handles */}
      {[-1, 1].map((sx) => (
        <B key={sx} pos={[sx * 0.15, h * 0.68 + 0.15, front + 0.07]} size={[0.055, 1.6, 0.08]} color={C.chrome} rough={0.25} metal={0.88} />
      ))}
      <B pos={[0, h * 0.44, front + 0.07]} size={[w * 0.5, 0.055, 0.08]} color={C.chrome} rough={0.25} metal={0.88} />
      {/* digital display */}
      <B pos={[-w * 0.2, h * 0.72 + 0.18, front + 0.04]} size={[0.34, 0.22, 0.02]} color="#10161a" rough={0.2} emissive="#4b9fb4" emissiveIntensity={0.5} />
      {/* water dispenser */}
      <B pos={[-w * 0.22, h * 0.6, front + 0.045]} size={[0.36, 0.5, 0.03]} color={darken(color, 0.35)} rough={0.4} metal={0.4} />
    </group>
  );
}

export function TallPantryModel({ w, d, color, sur }: ModelProps) {
  return (
    <group>
      <B pos={[0, 0.08, 0]} size={[w - 0.08, 0.16, d - 0.08]} color={C.charcoal} rough={0.7} />
      <B pos={[0, 3.7, 0]} size={[w, 7.4, d]} color={darken(color, 0.25)} rough={0.6} />
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <B pos={[sx * w * 0.235, 3.74, d / 2 + 0.03]} size={[w / 2 - 0.06, 7.05, 0.06]} color={lighten(color, 0.03)} rough={sur.roughness} metal={sur.metalness} />
          <B pos={[sx * w * 0.235, 3.6, d / 2 + 0.07]} size={[w / 2 - 0.28, 6.45, 0.02]} color={darken(color, 0.06)} rough={sur.roughness + 0.05} cast={false} />
          <B pos={[sx * 0.07, 3.5, d / 2 + 0.105]} size={[0.055, 1.5, 0.08]} color={C.brass} rough={0.3} metal={0.85} />
        </group>
      ))}
      <B pos={[0, 3.74, d / 2 + 0.04]} size={[0.035, 7.05, 0.04]} color={darken(color, 0.35)} cast={false} />
    </group>
  );
}

export function WasherModel({ w, d, color, sur }: ModelProps) {
  return (
    <group>
      {[0, 1].map((i) => (
        <group key={i} position={[0, 0, 0]}>
          <B pos={[0, 0.78 + i * 2.95, 0]} size={[w, 2.88, d]} color={color} rough={sur.roughness} metal={sur.metalness} />
          <Cy pos={[0, 0.78 + i * 2.95, d / 2 + 0.02]} args={[0.66, 0.66, 0.08, 28]} color={C.charcoal} rough={0.35} rot={[Math.PI / 2, 0, 0]} />
          <Cy pos={[0, 0.78 + i * 2.95, d / 2 + 0.065]} args={[0.48, 0.48, 0.05, 28]} color="#5e7c92" rough={0.12} metal={0.55} rot={[Math.PI / 2, 0, 0]} />
          <B pos={[0, 2.02 + i * 2.95, d / 2 + 0.03]} size={[w - 0.16, 0.28, 0.05]} color={lighten(color, 0.06)} rough={sur.roughness} metal={sur.metalness} />
          <B pos={[w * 0.26, 2.02 + i * 2.95, d / 2 + 0.065]} size={[0.28, 0.16, 0.02]} color="#10161a" emissive="#60a5b8" emissiveIntensity={0.45} />
          <Cy pos={[w * 0.26, 0.78 + i * 2.95, d / 2 + 0.04]} args={[0.12, 0.12, 0.05, 16]} color={C.chrome} metal={0.85} rough={0.25} rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

/* ================================================================== */
/* BATHROOM FIXTURES                                                   */
/* ================================================================== */
export function ToiletModel({ color }: ModelProps) {
  return (
    <group>
      {/* cistern */}
      <R pos={[0, 1.98, -0.82]} size={[1.38, 1.55, 0.56]} radius={0.12} color={color} rough={0.22} />
      <B pos={[0, 2.77, -0.82]} size={[1.2, 0.06, 0.44]} color={C.porcelain} rough={0.2} />
      <Cy pos={[0, 2.82, -0.82]} args={[0.14, 0.14, 0.04, 18]} color={C.chrome} rough={0.22} metal={0.88} />
      {/* bowl + pedestal */}
      <Cy pos={[0, 0.28, 0.08]} args={[0.34, 0.46, 0.56, 22]} color={color} rough={0.22} />
      <R pos={[0, 0.78, 0.14]} size={[1.12, 0.72, 1.55]} radius={0.34} color={color} rough={0.22} />
      <R pos={[0, 1.2, 0.22]} size={[1.18, 0.12, 1.58]} radius={0.24} color={color} rough={0.2} />
      <R pos={[0, 1.3, 0.22]} size={[1.08, 0.07, 1.46]} radius={0.2} color={lighten(color, 0.04)} rough={0.18} />
      {/* hinges */}
      <B pos={[0, 1.27, -0.52]} size={[0.42, 0.08, 0.12]} color={C.chrome} metal={0.85} rough={0.25} />
    </group>
  );
}

export function VanityModel({ w, d, color, sur, compact }: ModelProps & { compact?: boolean }) {
  const cabinetH = 2.3;
  const topY = 2.64;
  const doors = w > 2.8 ? 2 : 1;
  const mirrorH = compact ? 2.2 : 2.45;
  const mirrorY = topY + 0.4 + mirrorH / 2;
  return (
    <group>
      {/* floating cabinet */}
      <B pos={[0, 0.52, 0]} size={[w - 0.1, 0.3, d - 0.2]} color={darken(color, 0.35)} rough={0.65} />
      <B pos={[0, 0.68 + cabinetH / 2, 0]} size={[w, cabinetH, d * 0.92]} color={color} rough={sur.roughness} metal={sur.metalness} />
      <R pos={[0, topY - 0.06, 0.02]} size={[w + 0.08, 0.13, d + 0.02]} radius={0.03} color={C.quartz} rough={0.22} />
      {Array.from({ length: doors }).map((_, i) => {
        const dw = w / doors;
        const x = -w / 2 + dw * (i + 0.5);
        return (
          <group key={i}>
            <B pos={[x, 0.68 + cabinetH / 2, d * 0.46 + 0.025]} size={[dw - 0.07, cabinetH - 0.1, 0.05]} color={lighten(color, i % 2 ? 0.04 : 0.01)} rough={sur.roughness} metal={sur.metalness} />
            <B pos={[x + (i === 0 ? dw / 2 - 0.13 : -(dw / 2 - 0.13)), 0.68 + cabinetH - 0.32, d * 0.46 + 0.075]} size={[0.05, 0.42, 0.05]} color={C.brass} rough={0.3} metal={0.85} />
          </group>
        );
      })}
      {/* countertop basin */}
      <Cy pos={[0, topY + 0.065, 0.06]} args={[0.56, 0.44, 0.16, 26]} color={C.porcelain} rough={0.16} />
      <Cy pos={[0, topY + 0.14, 0.06]} args={[0.45, 0.45, 0.035, 26]} color="#d4dcdc" rough={0.15} />
      {/* wall tap */}
      <Cy pos={[0, topY + 0.35, -d / 2 + 0.24]} args={[0.045, 0.052, 0.62, 12]} color={C.chrome} rough={0.2} metal={0.9} />
      <B pos={[0, topY + 0.64, -d / 2 + 0.52]} size={[0.09, 0.09, 0.62]} color={C.chrome} rough={0.2} metal={0.9} />
      <Cy pos={[0, topY + 0.55, -d / 2 + 0.84]} args={[0.04, 0.04, 0.15, 10]} color={C.chrome} rough={0.2} metal={0.9} />
      <Cy pos={[0.24, topY + 0.24, -d / 2 + 0.24]} args={[0.04, 0.04, 0.2, 10]} color={C.chrome} rough={0.22} metal={0.88} rot={[0, 0, 0.6]} />
      {/* mirror */}
      <B pos={[0, mirrorY, -d / 2 + 0.045]} size={[w * 0.8, mirrorH, 0.09]} color={C.walnutDark} rough={0.5} />
      <B pos={[0, mirrorY, -d / 2 + 0.1]} size={[w * 0.8 - 0.2, mirrorH - 0.2, 0.035]} color="#b8d6da" rough={0.04} metal={0.95} />
      <B pos={[-w * 0.2, mirrorY + 0.25, -d / 2 + 0.125]} size={[0.1, mirrorH - 0.5, 0.015]} color="#e6f1f2" rough={0.04} metal={0.5} cast={false} rot={[0, 0, -0.35]} />
      {/* accessories */}
      <Cy pos={[w * 0.28, topY + 0.11, -0.12]} args={[0.09, 0.09, 0.22, 14]} color="#d7c3a6" rough={0.4} />
      <Cy pos={[w * 0.28, topY + 0.27, -0.12]} args={[0.025, 0.025, 0.12, 8]} color={C.charcoal} rough={0.4} />
      <Cy pos={[-w * 0.32, topY + 0.12, -0.08]} args={[0.1, 0.13, 0.24, 14]} color="#7f9f95" rough={0.4} />
      <LeafCluster x={-w * 0.32} y={topY + 0.34} z={-0.08} spread={0.2} count={5} size={0.17} seed={3} />
    </group>
  );
}

export function ShowerModel({ w, d, h }: ModelProps) {
  const glassH = h - 0.45;
  const frontZ = d / 2 - 0.05;
  const rightX = w / 2 - 0.05;
  return (
    <group>
      {/* tray */}
      <R pos={[0, 0.12, 0]} size={[w, 0.24, d]} radius={0.06} color={C.porcelain} rough={0.25} />
      <B pos={[0, 0.25, 0]} size={[w - 0.3, 0.04, d - 0.3]} color="#e3e7e5" rough={0.35} />
      <Cy pos={[0, 0.275, 0]} args={[0.1, 0.1, 0.02, 18]} color={C.chrome} rough={0.25} metal={0.85} />
      {/* tiled walls (back + left side) */}
      {[0.9, 1.95, 3.0, 4.05, 5.1, 6.15].map((y, i) => (
        <group key={i}>
          <B pos={[0, y, -d / 2 + 0.05]} size={[w, 0.98, 0.1]} color={i % 2 ? '#ddd6c8' : '#e9e3d8'} rough={0.28} />
          <B pos={[-w / 2 + 0.05, y, 0]} size={[0.1, 0.98, d]} color={i % 2 ? '#e9e3d8' : '#ddd6c8'} rough={0.28} />
        </group>
      ))}
      {/* niche shelf */}
      <B pos={[0, 4.2, -d / 2 + 0.115]} size={[1.2, 0.08, 0.06]} color={C.walnut} rough={0.5} />
      <Cy pos={[-0.25, 4.42, -d / 2 + 0.19]} args={[0.1, 0.11, 0.3, 14]} color="#7f9f95" rough={0.4} />
      <Cy pos={[0.26, 4.39, -d / 2 + 0.19]} args={[0.09, 0.09, 0.24, 14]} color="#e8ddca" rough={0.4} />
      {/* glass front and side */}
      <B pos={[0, 0.3 + glassH / 2, frontZ]} size={[w, glassH, 0.035]} color={C.glass} rough={0.04} metal={0.25} transparent opacity={0.22} cast={false} />
      <B pos={[rightX, 0.3 + glassH / 2, 0]} size={[0.035, glassH, d]} color={C.glass} rough={0.04} metal={0.25} transparent opacity={0.22} cast={false} />
      {/* frames */}
      <B pos={[0, 0.34, frontZ]} size={[w, 0.08, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[0, h - 0.12, frontZ]} size={[w, 0.08, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      {[-1, 1].map((sx) => (
        <B key={sx} pos={[sx * (w / 2 - 0.04), 0.3 + glassH / 2, frontZ]} size={[0.07, glassH, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      ))}
      <B pos={[0, h - 0.12, 0]} size={[w, 0.08, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[rightX, h - 0.12, 0]} size={[0.07, 0.08, d]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[rightX, 0.34, 0]} size={[0.07, 0.08, d]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[rightX, 0.3 + glassH / 2, -d / 2 + 0.04]} size={[0.07, glassH, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[rightX, 0.3 + glassH / 2, d / 2 - 0.04]} size={[0.07, glassH, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      {/* door division + handle */}
      <B pos={[w * 0.14, 0.3 + glassH / 2, frontZ]} size={[0.055, glassH, 0.065]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[w * 0.14 + 0.14, 3.6, frontZ + 0.075]} size={[0.055, 1.55, 0.055]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[w * 0.14 + 0.07, 4.3, frontZ + 0.045]} size={[0.14, 0.055, 0.055]} color={C.chrome} rough={0.25} metal={0.88} />
      <B pos={[w * 0.14 + 0.07, 2.9, frontZ + 0.045]} size={[0.14, 0.055, 0.055]} color={C.chrome} rough={0.25} metal={0.88} />
      {/* rain shower */}
      <Cy pos={[0, 6.75, -d / 2 + 0.38]} args={[0.045, 0.045, 1.05, 12]} color={C.chrome} rough={0.2} metal={0.9} rot={[Math.PI / 2, 0, 0]} />
      <Cy pos={[0, 6.32, -d / 2 + 0.88]} args={[0.42, 0.42, 0.07, 26]} color={C.chrome} rough={0.2} metal={0.9} />
      <Cy pos={[0, 6.27, -d / 2 + 0.88]} args={[0.35, 0.35, 0.02, 26]} color="#e9eef0" rough={0.3} metal={0.4} />
      {/* hand shower + mixer */}
      <B pos={[w / 2 - 0.14, 4.1, -d / 2 + 0.06]} size={[0.07, 0.07, 0.07]} color={C.chrome} rough={0.25} metal={0.88} />
      <Cy pos={[-w * 0.2, 3.75, -d / 2 + 0.22]} args={[0.055, 0.055, 0.42, 12]} color={C.chrome} rough={0.2} metal={0.9} rot={[0, 0, Math.PI / 2]} />
      <B pos={[-w * 0.2, 4.25, -d / 2 + 0.16]} size={[0.9, 0.09, 0.08]} color={C.chrome} rough={0.22} metal={0.9} />
      <B pos={[w * 0.2, 3.2, frontZ - 0.02]} size={[w * 0.38, 0.045, 0.05]} color={C.chrome} rough={0.25} metal={0.88} />
    </group>
  );
}

export function BathtubModel({ w, d, color }: ModelProps) {
  return (
    <group>
      <R pos={[0, 0.82, 0]} size={[w, 1.58, d]} radius={0.5} color={color} rough={0.22} />
      <R pos={[0, 1.56, 0]} size={[w - 0.55, 0.16, d - 0.55]} radius={0.28} color="#d3e3e5" rough={0.08} metal={0.05} />
      <R pos={[0, 1.61, 0]} size={[w - 1.05, 0.08, d - 1.02]} radius={0.22} color={C.water} rough={0.06} metal={0.15} transparent opacity={0.8} cast={false} />
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <Cy key={i} pos={[sx * (w / 2 - 0.5), 0.12, sz * (d / 2 - 0.5)]} args={[0.09, 0.06, 0.24, 12]} color={C.brass} rough={0.3} metal={0.82} />
      ))}
      {/* floor tap */}
      <Cy pos={[w / 2 - 0.4, 1.2, -d / 2 + 0.18]} args={[0.055, 0.065, 2.0, 12]} color={C.chrome} rough={0.22} metal={0.9} />
      <B pos={[w / 2 - 0.4, 2.2, -d / 2 + 0.52]} size={[0.1, 0.1, 0.85]} color={C.chrome} rough={0.22} metal={0.9} />
      <Cy pos={[w / 2 - 0.4, 2.08, -d / 2 + 0.93]} args={[0.045, 0.045, 0.22, 10]} color={C.chrome} rough={0.22} metal={0.9} />
      {/* tray + candle */}
      <B pos={[-w * 0.24, 1.63, 0.1]} size={[1.45, 0.05, 0.7]} color={C.teak} rough={0.55} />
      <Cy pos={[-w * 0.28, 1.78, 0.1]} args={[0.09, 0.1, 0.26, 14]} color="#e8ddca" rough={0.5} />
      <Cy pos={[-w * 0.17, 1.72, 0.08]} args={[0.12, 0.14, 0.14, 14]} color="#c0744d" rough={0.45} />
    </group>
  );
}
