"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Card, Table, Title } from "../blocks";
import SynthesisMore from "./SynthesisMore";

/* Molar mass vs conversion: step growth only shoots up at the end, chain growth is high from the start. */
const gBox = { x: 90, y: 80, w: 420, h: 240 };
const gs = makeScale(gBox, [0, 1], [0, 1.05]);
const STEP: [number, number][] = Array.from({ length: 60 }, (_, i) => {
  const p = (i / 59) * 0.985;
  return [p, Math.min(1, (1 / (1 - p) - 1) / 66)];
});
const CHAIN: [number, number][] = [
  [0.01, 0.8],
  [0.3, 0.82],
  [0.6, 0.83],
  [0.98, 0.85],
];

/* Carothers: Xn = 1/(1-p), drawn up to p = 0.99. */
const cBox = { x: 90, y: 80, w: 420, h: 230 };
const cs = makeScale(cBox, [0, 1], [0, 105]);
const CAR: [number, number][] = Array.from({ length: 80 }, (_, i) => {
  const p = (i / 79) * 0.99;
  return [p, 1 / (1 - p)];
});

/* Ceiling temperature: ΔG = ΔH − TΔS with both negative. */
const tBox = { x: 90, y: 80, w: 420, h: 230 };
const ts = makeScale(tBox, [0, 600], [-80, 40]);
const DH = -55; // kJ/mol
const DS = -0.11; // kJ/(mol K)
const TC = DH / DS;

function Radical({ x, y, label, color = C.electron }: { x: number; y: number; label: string; color?: string }) {
  return (
    <g>
      <rect x={x - 46} y={y - 18} width={92} height={36} rx={10} fill="#111a2c" stroke={color} />
      <Label x={x} y={y + 5} size={13} weight={700}>
        {label}
      </Label>
    </g>
  );
}

export default function SynthesisVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Polymer synthesis">
      <Reveal show={is("growth")}>
        <Title y={40}>Molar mass vs conversion</Title>
        <Axes box={gBox} xLabel="conversion → 100 %" yLabel="molar mass" />
        <DrawPath d={gs.path(STEP)} show={is("growth")} color={C.lfp} width={3.5} />
        <DrawPath d={gs.path(CHAIN)} show={is("growth")} color={C.hot} width={3.5} delay={0.4} />
        <Label x={gs.sx(0.62)} y={gs.sy(0.1)} size={14} weight={700} color={C.lfp}>
          step growth
        </Label>
        <Label x={gs.sx(0.45)} y={gs.sy(0.9)} size={14} weight={700} color={C.hot}>
          chain growth
        </Label>
        <Label x={gs.sx(0)} y={gBox.y + gBox.h + 20} size={12} color={C.dim}>
          0
        </Label>
        <Card x={40} y={355} w={250} h={80} show={is("growth")} delay={0.6} title="Step" color={C.lfp} lines={["any two ends react", "high M only at > 98 %"]} />
        <Card x={310} y={355} w={250} h={80} show={is("growth")} delay={0.8} title="Chain" color={C.hot} lines={["monomer adds to active end", "high M from the start"]} />
      </Reveal>

      <Reveal show={is("carothers")}>
        <Title y={40}>Carothers: Xn = 1 / (1 − p)</Title>
        <Axes box={cBox} xLabel="extent of reaction p" yLabel="Xn" />
        <DrawPath d={cs.path(CAR)} show={is("carothers")} color={C.lfp} width={3.5} />
        {[
          [0.9, 10],
          [0.99, 100],
        ].map(([p, x]) => (
          <motion.g key={p} initial={false} animate={{ opacity: is("carothers") ? 1 : 0 }} transition={{ delay: is("carothers") ? 1 : 0 }}>
            <circle cx={cs.sx(p)} cy={cs.sy(x)} r={6} fill={C.electron} />
            <Label x={cs.sx(p) - 10} y={cs.sy(x) - 10} anchor="end" size={13} weight={700} color={C.electron}>
              p = {p} → Xn = {x}
            </Label>
          </motion.g>
        ))}
        <Label x={300} y={355} size={15} weight={700}>
          High M in polycondensation needs:
        </Label>
        {["p → 1", "exact 1 : 1 ratio", "pure monomers", "remove H₂O (vacuum)"].map((t, i) => (
          <Chip key={t} x={[95, 225, 360, 505][i]} y={395} text={t} w={[90, 140, 125, 160][i]} />
        ))}
      </Reveal>

      <Reveal show={is("frp")}>
        <Title y={40}>Free radical polymerisation of MMA</Title>
        {[
          { t: "1 Initiation", c: C.electron, a: "R–R → 2 R•", b: "R• + CH₂=C(CH₃)COOCH₃", r: "→ R–CH₂–C•(CH₃)COOCH₃", p: "monomer radical" },
          { t: "2 Propagation", c: C.lfp, a: "R–(M)ₙ• + M", b: "→ R–(M)ₙ₊₁•", r: "radical stays at the tip", p: "growing chain" },
          { t: "3 Termination", c: C.hot, a: "~M• + •M~ → ~M–M~", b: "or ~M–H + ~M=", r: "combination / disproportionation", p: "dead polymer" },
        ].map((s, i) => (
          <motion.g key={s.t} initial={false} animate={{ opacity: is("frp") ? 1 : 0 }} transition={{ delay: is("frp") ? i * 0.35 : 0 }}>
            <rect x={30} y={70 + i * 120} width={540} height={106} rx={12} fill="#111a2c" stroke={s.c} strokeOpacity={0.7} />
            <Label x={50} y={98 + i * 120} anchor="start" size={16} weight={700} color={s.c}>
              {s.t}
            </Label>
            <Label x={550} y={98 + i * 120} anchor="end" size={13} color={C.dim}>
              product: {s.p}
            </Label>
            <Label x={50} y={126 + i * 120} anchor="start" size={14}>
              {s.a}
            </Label>
            <Label x={50} y={148 + i * 120} anchor="start" size={14}>
              {s.b} {s.r.startsWith("→") ? s.r : ""}
            </Label>
            {!s.r.startsWith("→") && (
              <Label x={550} y={148 + i * 120} anchor="end" size={12} color={C.dim}>
                {s.r}
              </Label>
            )}
          </motion.g>
        ))}
      </Reveal>

      <Reveal show={is("frp-control")}>
        <Title y={40}>What sets the chain length?</Title>
        <Label x={300} y={72} size={13} color={C.dim}>
          rate of propagation vs rate of termination
        </Label>
        <Table
          x={40}
          y={95}
          cols={[200, 160, 160]}
          rows={[
            ["Change", "radicals", "chain length"],
            ["more initiator", "more", "shorter ↓"],
            ["higher temperature", "more", "shorter ↓"],
            ["chain transfer agent", "transferred", "shorter ↓"],
            ["impurities", "lost", "shorter ↓"],
            ["little initiator, pure", "few", "longer ↑"],
          ]}
          show={is("frp-control")}
          highlight={5}
          rowH={40}
          size={14}
        />
        <Chip x={300} y={360} text="many ways to lower M, few to raise it" color={C.hot} w={320} />
        <Label x={300} y={405} size={13} color={C.dim}>
          not like living polymerisation, where M = [monomer] / [initiator] × M₀
        </Label>
      </Reveal>

      <Reveal show={is("ceiling")}>
        <Title y={40}>Enthalpy pays, entropy charges</Title>
        <Axes box={tBox} xLabel="temperature (K)" yLabel="ΔG_p (kJ/mol)" />
        <line x1={tBox.x} x2={tBox.x + tBox.w} y1={ts.sy(0)} y2={ts.sy(0)} stroke={C.grid} strokeWidth={1.5} strokeDasharray="4 4" />
        <DrawPath
          d={ts.path([
            [0, DH],
            [600, DH - 600 * DS],
          ])}
          show={is("ceiling")}
          color={C.accent}
          width={3.5}
        />
        <motion.g initial={false} animate={{ opacity: is("ceiling") ? 1 : 0 }} transition={{ delay: is("ceiling") ? 1 : 0 }}>
          <circle cx={ts.sx(TC)} cy={ts.sy(0)} r={7} fill={C.hot} />
          <Label x={ts.sx(TC)} y={ts.sy(0) - 14} size={14} weight={700} color={C.hot}>
            ceiling Tc
          </Label>
          <Label x={ts.sx(150)} y={ts.sy(-60)} size={13} color={C.lithium}>
            ΔG &lt; 0: polymerises
          </Label>
          <Label x={ts.sx(560)} y={ts.sy(30)} anchor="end" size={13} color={C.hot}>
            ΔG &gt; 0: unzips
          </Label>
        </motion.g>
        <Card x={40} y={345} w={250} h={85} show={is("ceiling")} delay={0.5} title="ΔH < 0" color={C.lithium} lines={["π bond → stronger σ bond", "releases heat"]} />
        <Card x={310} y={345} w={250} h={85} show={is("ceiling")} delay={0.7} title="ΔS < 0" color={C.hot} lines={["many monomers → one chain", "−TΔS grows with T"]} />
      </Reveal>

      <Reveal show={is("heat")}>
        <Title y={40}>Too hot in bulk? Add water.</Title>
        <rect x={50} y={80} width={220} height={200} rx={16} fill="#111a2c" stroke={C.hot} />
        <rect x={60} y={150} width={200} height={120} rx={10} fill={C.hot} opacity={0.35} />
        <Label x={160} y={110} size={16} weight={700} color={C.hot}>
          Bulk
        </Label>
        <Label x={160} y={200} size={13}>
          thick, viscous mass
        </Label>
        <Label x={160} y={222} size={13}>
          heat trapped
        </Label>
        <Label x={160} y={244} size={13}>
          gel effect: rate ↑
        </Label>
        <rect x={330} y={80} width={220} height={200} rx={16} fill="#111a2c" stroke={C.lfp} />
        <rect x={340} y={150} width={200} height={120} rx={10} fill={C.lfp} opacity={0.18} />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={360 + (i % 7) * 27} cy={180 + Math.floor(i / 7) * 45 + (i % 2) * 10} r={9} fill={C.hot} opacity={0.75} />
        ))}
        <Label x={440} y={110} size={16} weight={700} color={C.lfp}>
          Suspension / emulsion
        </Label>
        <line x1={280} y1={180} x2={320} y2={180} stroke={C.ink} strokeWidth={2} markerEnd="url(#arrow)" />
        <Card
          x={60}
          y={305}
          w={480}
          h={120}
          show={is("heat")}
          delay={0.5}
          title="Why water helps"
          color={C.lfp}
          lines={["high heat capacity, stays low viscosity", "small droplets: large surface to lose heat", "or dilute with solvent: solution polymerisation"]}
        />
      </Reveal>

      <Reveal show={is("networks")}>
        <Title y={40}>Monomer with two double bonds → network</Title>
        <Radical x={150} y={95} label="MMA" color={C.lfp} />
        <Label x={150} y={135} size={12} color={C.dim}>
          one C=C: chain
        </Label>
        <Label x={300} y={100} size={20} weight={700}>
          +
        </Label>
        <rect x={360} y={77} width={180} height={36} rx={10} fill="#111a2c" stroke={C.hot} />
        <Label x={450} y={100} size={13} weight={700}>
          EGDMA
        </Label>
        <Label x={450} y={135} size={12} color={C.dim}>
          C=C at both ends: crosslink
        </Label>
        {[175, 245, 315].map((y) => (
          <path key={y} d={`M70 ${y} q 30 -14 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} fill="none" stroke={C.lfp} strokeWidth={3.5} />
        ))}
        {[
          [130, 175],
          [250, 245],
          [370, 175],
          [490, 245],
          [190, 245],
          [430, 245],
        ].map(([x, y], i) => (
          <motion.line
            key={i}
            x1={x}
            x2={x}
            y1={y + 3}
            y2={y + 67}
            stroke={C.hot}
            strokeWidth={5}
            initial={false}
            animate={{ pathLength: is("networks") ? 1 : 0 }}
            transition={{ delay: is("networks") ? 0.4 + i * 0.12 : 0 }}
          />
        ))}
        <Card
          x={60}
          y={350}
          w={480}
          h={85}
          show={is("networks")}
          delay={0.9}
          title="One giant molecule"
          color={C.hot}
          lines={["cannot dissolve (only swells), cannot melt (decomposes)", "find monomers: cut back every bond the polymerisation made"]}
        />
      </Reveal>
      <SynthesisMore visual={visual} />
    </Stage>
  );
}
