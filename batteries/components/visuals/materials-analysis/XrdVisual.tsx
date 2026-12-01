"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Card, Table, Title } from "../blocks";

/** Diffraction lecture 1: Bragg's law, crystallography, X-ray generation and set-ups. */

/* Cu X-ray tube spectrum: bremsstrahlung + Kα, Kβ lines (λ in Å). */
const sBox = { x: 330, y: 90, w: 230, h: 150 };
const ss = makeScale(sBox, [0.4, 2.0], [0, 10]);
const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
const SPEC: [number, number][] = Array.from({ length: 161 }, (_, i) => {
  const l = 0.42 + (i / 160) * 1.55;
  return [l, 2.4 * Math.max(0, (l - 0.42) / 0.3) * Math.exp(-(l - 0.42) / 0.35) + 9 * g(l, 1.5418, 0.012) + 3 * g(l, 1.3922, 0.012)];
});

/* Powder pattern of NaCl (Cu Kα1). */
const pBox = { x: 330, y: 110, w: 240, h: 150 };
const ps = makeScale(pBox, [20, 60], [0, 105]);
const NACL = [
  [27.3, 13],
  [31.7, 100],
  [45.4, 60],
  [53.8, 2],
  [56.4, 16],
];
const PATTERN: [number, number][] = Array.from({ length: 401 }, (_, i) => {
  const t = 20 + (i / 400) * 40;
  return [t, 3 + NACL.reduce((s, [c, h]) => s + h * g(t, c, 0.25), 0)];
});

function Planes({ show }: { show: boolean }) {
  const ys = [130, 190, 250];
  return (
    <g>
      {ys.map((y) => (
        <g key={y}>
          <line x1={60} x2={540} y1={y} y2={y} stroke={C.grid} strokeWidth={2} />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={80 + i * 56} cy={y} r={7} fill={C.zinc} />
          ))}
        </g>
      ))}
      {[0, 1].map((k) => {
        const y = ys[k];
        const x = 300;
        return (
          <motion.g key={k} initial={false} animate={{ opacity: show ? 1 : 0 }} transition={{ delay: show ? 0.3 + k * 0.4 : 0 }}>
            <line x1={x - 130} y1={y - 70 - k * 0} x2={x} y2={y} stroke={k ? C.hot : C.electron} strokeWidth={3} />
            <line x1={x} y1={y} x2={x + 130} y2={y - 70} stroke={k ? C.hot : C.electron} strokeWidth={3} markerEnd="url(#arrow)" />
          </motion.g>
        );
      })}
      <line x1={300} x2={300} y1={130} y2={190} stroke={C.dim} strokeDasharray="3 3" />
      <Label x={312} y={166} anchor="start" size={14} weight={700} color={C.accent}>
        d
      </Label>
      <Label x={220} y={124} size={13} color={C.electron}>
        θ
      </Label>
      <Label x={300} y={295} size={14} color={C.hot}>
        extra path = 2d sin θ
      </Label>
    </g>
  );
}

function Cube({ x, y, s, centre }: { x: number; y: number; s: number; centre: "P" | "C" | "I" | "F" }) {
  const o = s * 0.4;
  const front = [
    [x, y + o],
    [x + s, y + o],
    [x + s, y + o + s],
    [x, y + o + s],
  ];
  const back = front.map(([a, b]) => [a + o, b - o]);
  const pts = [...front, ...back];
  const extra: number[][] = [];
  const mid = (p: number[][]) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  if (centre === "I") extra.push(mid(pts));
  if (centre === "C") extra.push(mid([front[0], front[1], back[0], back[1]]), mid([front[2], front[3], back[2], back[3]]));
  if (centre === "F")
    extra.push(mid(front), mid(back), mid([front[0], front[3], back[0], back[3]]), mid([front[1], front[2], back[1], back[2]]), mid([front[0], front[1], back[0], back[1]]), mid([front[2], front[3], back[2], back[3]]));
  const edge = (a: number[], b: number[], k: number) => <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.dim} strokeWidth={1.5} />;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => edge(front[i], front[(i + 1) % 4], i))}
      {[0, 1, 2, 3].map((i) => edge(back[i], back[(i + 1) % 4], 4 + i))}
      {[0, 1, 2, 3].map((i) => edge(front[i], back[i], 8 + i))}
      {pts.map(([a, b], i) => (
        <circle key={i} cx={a} cy={b} r={5} fill={C.lfp} />
      ))}
      {extra.map(([a, b], i) => (
        <circle key={`e${i}`} cx={a} cy={b} r={5} fill={C.hot} />
      ))}
    </g>
  );
}

export default function XrdVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="X-ray diffraction basics">
      <Reveal show={is("bragg")}>
        <Title y={40}>Bragg’s law: 2d sin θ = nλ</Title>
        <Planes show={is("bragg")} />
        <Card x={30} y={320} w={265} h={105} show={is("bragg")} delay={0.6} title="In phase: peak" color={C.lithium} lines={["path difference = nλ", "constructive interference"]} />
        <Card x={305} y={320} w={265} h={105} show={is("bragg")} delay={0.8} title="Out of phase: nothing" color={C.hot} lines={["waves cancel", "λ ≈ 1 Å ≈ atomic spacing"]} />
      </Reveal>

      <Reveal show={is("unit-cell")}>
        <Title y={40}>The seven crystal systems</Title>
        <Table
          x={20}
          y={60}
          cols={[130, 270, 160]}
          rows={[
            ["system", "cell", "symmetry"],
            ["cubic", "a = b = c, α = β = γ = 90°", "4 three-fold"],
            ["hexagonal", "a = b ≠ c, γ = 120°", "1 six-fold"],
            ["trigonal", "a = b ≠ c, γ = 120°", "1 three-fold"],
            ["tetragonal", "a = b ≠ c, all 90°", "1 four-fold"],
            ["orthorhombic", "a ≠ b ≠ c, all 90°", "3 two-fold"],
            ["monoclinic", "a ≠ b ≠ c, β ≠ 90°", "1 two-fold"],
            ["triclinic", "nothing equal", "none"],
          ]}
          show={is("unit-cell")}
          rowH={40}
          size={13}
        />
        <Label x={300} y={400} size={13} color={C.dim}>
          unit cell: smallest repeat showing the full symmetry · a, b, c and α, β, γ
        </Label>
      </Reveal>

      <Reveal show={is("centring")}>
        <Title y={40}>Lattice centring and Z</Title>
        {(["P", "C", "I", "F"] as const).map((k, i) => (
          <g key={k}>
            <Cube x={45 + i * 140} y={80} s={80} centre={k} />
            <Label x={95 + i * 140} y={225} size={15} weight={700} color={C.accent}>
              {k}
            </Label>
            <Label x={95 + i * 140} y={248} size={12} color={C.dim}>
              {["primitive", "base centred", "body centred", "face centred"][i]}
            </Label>
            <Label x={95 + i * 140} y={272} size={13}>
              {["Z: any", "Z: × 2", "Z: × 2", "Z: × 4"][i]}
            </Label>
          </g>
        ))}
        <Card
          x={60}
          y={305}
          w={480}
          h={115}
          show={is("centring")}
          delay={0.5}
          title="+ symmetry elements → 230 space groups"
          color={C.lfp}
          lines={["rotation (2, 3, 4, 6; no 5), mirror, inversion", "glide planes, screw axes (2₁, 3₁ …)"]}
        />
      </Reveal>

      <Reveal show={is("miller")}>
        <Title y={40}>Miller indices (hkl)</Title>
        {[
          { l: "(100)", d: "M60 0 L60 80 L90 50 L90 -30 Z" },
          { l: "(110)", d: "M0 80 L60 0 L90 -30 L30 50 Z" },
          { l: "(200)", d: "M30 0 L30 80 L60 50 L60 -30 Z" },
          { l: "(111)", d: "M60 80 L0 80 L90 -30 Z" },
        ].map((p, i) => (
          <g key={p.l} transform={`translate(${45 + i * 140} 100)`}>
            <rect x={0} y={0} width={60} height={80} fill="none" stroke={C.dim} />
            <path d="M0 0 l30 -30 h60 v80 l-30 30" fill="none" stroke={C.dim} />
            <path d={p.d} fill={C.lfp} opacity={0.4} stroke={C.lfp} />
            <Label x={45} y={120} size={15} weight={700} color={C.accent}>
              {p.l}
            </Label>
          </g>
        ))}
        <Label x={300} y={270} size={14}>
          reciprocals of the axis intercepts · higher hkl → smaller d → higher 2θ
        </Label>
        <Chip x={300} y={320} text="cubic: 1/d² = (h² + k² + l²) / a²" color={C.electron} w={320} />
      </Reveal>

      <Reveal show={is("tube")}>
        <Title y={40}>Making X-rays: Cu tube</Title>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={150} cy={170} r={30 + k * 30} fill="none" stroke={C.grid} strokeWidth={2} />
        ))}
        <Label x={150} y={175} size={13} weight={700}>
          Cu
        </Label>
        <circle cx={180} cy={170} r={6} fill="none" stroke={C.hot} strokeWidth={2} />
        <Label x={196} y={160} size={11} anchor="start" color={C.hot}>
          1s hole
        </Label>
        <line x1={238} y1={160} x2={188} y2={168} stroke={C.electron} strokeWidth={2} markerEnd="url(#arrow-e)" />
        <Label x={250} y={145} anchor="start" size={12} color={C.electron}>
          2p → 1s: Kα
        </Label>
        <line x1={268} y1={180} x2={190} y2={172} stroke={C.lithium} strokeWidth={2} markerEnd="url(#arrow)" />
        <Label x={250} y={198} anchor="start" size={12} color={C.lithium}>
          3p → 1s: Kβ
        </Label>
        <Axes box={sBox} xLabel="λ (Å) →" yLabel="I" />
        <DrawPath d={ss.path(SPEC)} show={is("tube")} color={C.copper} width={2.5} />
        <Label x={ss.sx(1.54)} y={ss.sy(9.3) - 6} size={11} color={C.copper}>
          Kα 1.54
        </Label>
        <Label x={ss.sx(1.39) - 8} y={ss.sy(3.3) - 6} anchor="end" size={11} color={C.copper}>
          Kβ
        </Label>
        <Card
          x={60}
          y={290}
          w={480}
          h={135}
          show={is("tube")}
          delay={0.5}
          title="Minimum tube voltage"
          color={C.accent}
          lines={["Cu K edge λ = 1.38059 Å", "E = hc/λ = 12.398 keV·Å / 1.38059 Å ≈ 8.98 keV", "→ V_min ≈ 9 kV"]}
        />
      </Reveal>

      <Reveal show={is("mono")}>
        <Title y={40}>Monochromation</Title>
        {[
          { x: 90, t: "tube", l: ["Kα1, Kα2, Kβ", "+ white"] },
          { x: 300, t: "Ni filter", l: ["absorbs Kβ", "(Z − 1 or Z − 2)"] },
          { x: 510, t: "crystal", l: ["removes Kα2", "→ Kα1 1.5406 Å"] },
        ].map((p, i) => (
          <g key={p.t}>
            <rect x={p.x - 60} y={110} width={120} height={70} rx={10} fill="#111a2c" stroke={[C.copper, C.lithium, C.lfp][i]} />
            <Label x={p.x} y={140} size={14} weight={700} color={[C.copper, C.lithium, C.lfp][i]}>
              {p.t}
            </Label>
            {p.l.map((l, j) => (
              <Label key={j} x={p.x} y={205 + j * 18} size={12} color={C.dim}>
                {l}
              </Label>
            ))}
            {i < 2 && <line x1={p.x + 65} x2={p.x + 145} y1={145} y2={145} stroke={C.ink} strokeWidth={2} markerEnd="url(#arrow)" />}
          </g>
        ))}
        <Chip x={300} y={300} text="one wavelength → one 2θ per d" color={C.accent} w={300} />
      </Reveal>

      <Reveal show={is("synchrotron")}>
        <Title y={40}>Synchrotron radiation</Title>
        <circle cx={300} cy={200} r={120} fill="none" stroke={C.lfp} strokeWidth={6} opacity={0.6} />
        <motion.circle
          r={8}
          fill={C.electron}
          initial={false}
          animate={is("synchrotron") ? { cx: [420, 300, 180, 300, 420], cy: [200, 320, 200, 80, 200] } : { cx: 420, cy: 200 }}
          transition={{ duration: 3, repeat: is("synchrotron") ? Infinity : 0, ease: "linear" }}
        />
        {[45, 135, 225, 315].map((a) => {
          const r = (a * Math.PI) / 180;
          const x = 300 + 120 * Math.cos(r);
          const y = 200 + 120 * Math.sin(r);
          return (
            <g key={a}>
              <rect x={x - 12} y={y - 12} width={24} height={24} fill={C.hot} opacity={0.7} />
              <line x1={x} y1={y} x2={x + 70 * Math.sin(r)} y2={y - 70 * Math.cos(r)} stroke={C.electron} strokeWidth={2} markerEnd="url(#arrow-e)" />
            </g>
          );
        })}
        <Label x={300} y={205} size={13} color={C.dim}>
          storage ring
        </Label>
        <Label x={300} y={360} size={13} color={C.hot}>
          bending magnets: electrons curve → emit X-rays
        </Label>
        <Chip x={300} y={405} text="very bright, high resolution, tunable λ · MAX IV, Lund" color={C.accent} w={440} />
      </Reveal>

      <Reveal show={is("setup")}>
        <Title y={40}>Two lab geometries</Title>
        <rect x={110} y={190} width={80} height={10} fill={C.zinc} />
        <line x1={40} y1={110} x2={148} y2={188} stroke={C.copper} strokeWidth={3} markerEnd="url(#arrow)" />
        <line x1={152} y1={188} x2={260} y2={110} stroke={C.electron} strokeWidth={3} markerEnd="url(#arrow-e)" />
        <Label x={150} y={260} size={14} weight={700} color={C.lfp}>
          Bragg–Brentano
        </Label>
        <Label x={150} y={280} size={12} color={C.dim}>
          flat sample, θ–θ (reflection)
        </Label>
        <circle cx={450} cy={170} r={10} fill={C.zinc} />
        <line x1={330} y1={170} x2={438} y2={170} stroke={C.copper} strokeWidth={3} />
        {[-30, -15, 15, 30].map((a) => (
          <line key={a} x1={460} y1={170} x2={460 + 80 * Math.cos((a * Math.PI) / 180)} y2={170 + 80 * Math.sin((a * Math.PI) / 180)} stroke={C.electron} strokeWidth={2} />
        ))}
        <Label x={450} y={260} size={14} weight={700} color={C.lfp}>
          Debye–Scherrer
        </Label>
        <Label x={450} y={280} size={12} color={C.dim}>
          capillary, transmission
        </Label>
        <Card x={60} y={310} w={480} h={100} show={is("setup")} delay={0.5} title="Battery materials" color={C.accent} lines={["air-sensitive: seal powder in a capillary inside a glovebox"]} />
      </Reveal>

      <Reveal show={is("powder")}>
        <Title y={40}>Powder: cones, rings, a pattern</Title>
        {[30, 55, 80].map((r) => (
          <circle key={r} cx={160} cy={190} r={r} fill="none" stroke={C.lfp} strokeWidth={3} opacity={0.7} />
        ))}
        <circle cx={160} cy={190} r={6} fill={C.electron} />
        <Label x={160} y={300} size={13} color={C.dim}>
          Debye rings on a detector
        </Label>
        <Axes box={pBox} xLabel="2θ (°) →" yLabel="I" />
        <DrawPath d={ps.path(PATTERN)} show={is("powder")} color={C.lfp} width={2} dur={1.6} />
        <Label x={450} y={300} size={13} color={C.dim}>
          NaCl, Cu Kα₁
        </Label>
        <Card x={60} y={325} w={480} h={95} show={is("powder")} delay={0.6} title="Every crystallite orientation at once" color={C.accent} lines={["each set of planes → a cone at its own 2θ"]} />
      </Reveal>
    </Stage>
  );
}
