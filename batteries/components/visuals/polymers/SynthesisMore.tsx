"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, makeScale } from "../primitives";
import { Card, Table, Title } from "../blocks";

/** Lecture F3–F4 steps for the synthesis chapter: ionic, living, ROP, Ziegler–Natta, copolymers, 3D printing. */

/* Xn vs conversion for the three mechanisms. */
const xBox = { x: 90, y: 80, w: 420, h: 220 };
const xs = makeScale(xBox, [0, 1], [0, 1.05]);
const STEP: [number, number][] = Array.from({ length: 60 }, (_, i) => {
  const p = (i / 59) * 0.985;
  return [p, Math.min(1, (1 / (1 - p) - 1) / 66)];
});
const FRP: [number, number][] = [
  [0.01, 0.72],
  [0.5, 0.74],
  [0.98, 0.76],
];
const LIVING: [number, number][] = [
  [0, 0],
  [0.98, 0.98],
];

function Seq({ y, seq, label, show, delay = 0 }: { y: number; seq: string; label: string; show: boolean; delay?: number }) {
  return (
    <motion.g initial={false} animate={{ opacity: show ? 1 : 0 }} transition={{ delay: show ? delay : 0 }}>
      <Label x={40} y={y + 5} anchor="start" size={14} weight={700}>
        {label}
      </Label>
      {seq.split("").map((m, i) => (
        <circle key={i} cx={262 + i * 21} cy={y} r={9} fill={m === "A" ? C.lfp : C.hot} />
      ))}
    </motion.g>
  );
}

export default function SynthesisMore({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <g>
      <Reveal show={is("ionic")}>
        <Title y={40}>Radical, cation or anion?</Title>
        {[
          { t: "Radical  ~C•", c: C.electron, l: ["most vinyl monomers", "MMA, styrene, VC"] },
          { t: "Anionic  ~C⁻", c: C.lfp, l: ["R withdraws electrons", "–CN, –COOR", "acrylonitrile"] },
          { t: "Cationic  ~C⁺", c: C.hot, l: ["R donates electrons", "–OR, alkyl", "vinyl ether, isobutylene"] },
        ].map((p, i) => (
          <Card key={p.t} x={25 + i * 190} y={75} w={170} h={160} title={p.t} color={p.c} lines={p.l} show={is("ionic")} delay={i * 0.2} />
        ))}
        <Label x={300} y={280} size={15}>
          CH₂=CH–R : the side group R stabilises the chain end
        </Label>
        <Chip x={300} y={325} text="styrene: all three" color={C.accent} w={200} />
        <Label x={300} y={385} size={13} color={C.dim}>
          solvent, temperature and pressure also matter
        </Label>
      </Reveal>

      <Reveal show={is("living")}>
        <Title y={40}>Living: no termination, no transfer</Title>
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <circle cx={70} cy={95 + k * 40} r={9} fill={C.electron} />
            <motion.line
              x1={80}
              y1={95 + k * 40}
              y2={95 + k * 40}
              stroke={C.lfp}
              strokeWidth={6}
              strokeLinecap="round"
              initial={false}
              animate={{ x2: is("living") ? 400 : 80 }}
              transition={{ duration: 2, delay: is("living") ? 0.3 : 0 }}
            />
            <motion.circle cy={95 + k * 40} r={7} fill={C.hot} initial={false} animate={{ cx: is("living") ? 410 : 90 }} transition={{ duration: 2, delay: is("living") ? 0.3 : 0 }} />
          </g>
        ))}
        <Label x={480} y={150} size={13} color={C.dim}>
          all start together,
        </Label>
        <Label x={480} y={168} size={13} color={C.dim}>
          all grow equally
        </Label>
        <Chip x={480} y={210} text="Đ ≈ 1" color={C.lithium} w={90} />
        <Card x={40} y={310} w={250} h={110} show={is("living")} delay={0.6} title="Requires" color={C.lfp} lines={["fast initiation", "no transfer, no termination", "very pure, dry (often anionic)"]} />
        <Card x={310} y={310} w={250} h={110} show={is("living")} delay={0.8} title="Gives" color={C.lithium} lines={["Xn set by [M]₀/[I]₀", "add monomer B → block", "end with a terminating agent"]} />
      </Reveal>

      <Reveal show={is("three-curves")}>
        <Title y={40}>Chain length vs conversion</Title>
        <Axes box={xBox} xLabel="conversion p → 100 %" yLabel="Xn" />
        <DrawPath d={xs.path(STEP)} show={is("three-curves")} color={C.lfp} width={3.5} />
        <DrawPath d={xs.path(FRP)} show={is("three-curves")} color={C.hot} width={3.5} delay={0.4} />
        <DrawPath d={xs.path(LIVING)} show={is("three-curves")} color={C.lithium} width={3.5} delay={0.8} />
        <Label x={xs.sx(0.68)} y={xs.sy(0.08)} size={14} weight={700} color={C.lfp}>
          step growth
        </Label>
        <Label x={xs.sx(0.22)} y={xs.sy(0.8)} size={14} weight={700} color={C.hot}>
          free radical
        </Label>
        <Label x={xs.sx(0.62)} y={xs.sy(0.5)} size={14} weight={700} color={C.lithium}>
          living
        </Label>
        <Label x={300} y={350} size={13} color={C.dim}>
          step: only at the very end · radical: long at once · living: straight line
        </Label>
        <Label x={300} y={380} size={13} color={C.dim}>
          (only reacted monomers count towards Xn)
        </Label>
      </Reveal>

      <Reveal show={is("rop")}>
        <Title y={40}>Ring-opening polymerisation</Title>
        <polygon points="110,110 150,90 190,110 190,150 150,170 110,150" fill="none" stroke={C.lfp} strokeWidth={3} />
        <Label x={150} y={135} size={13} weight={700} color={C.lfp}>
          ε-CL
        </Label>
        <Label x={150} y={200} size={12} color={C.dim}>
          cyclic ester (lactone)
        </Label>
        <line x1={215} y1={130} x2={300} y2={130} stroke={C.ink} strokeWidth={2} markerEnd="url(#arrow)" />
        <Label x={258} y={118} size={12} color={C.dim}>
          RO⁻ / Sn cat.
        </Label>
        <path d="M320 130 l 25 -12 l 25 12 l 25 -12 l 25 12 l 25 -12 l 25 12 l 25 -12" fill="none" stroke={C.lfp} strokeWidth={3} />
        <Label x={420} y={170} size={13} weight={700} color={C.lfp}>
          polycaprolactone
        </Label>
        <Label x={420} y={190} size={12} color={C.dim}>
          –[O–(CH₂)₅–C(=O)]ₙ– … O⁻ end opens next ring
        </Label>
        <Table
          x={40}
          y={240}
          cols={[150, 190, 180]}
          rows={[
            ["", "ring opening", "polycondensation"],
            ["growth", "chain", "step"],
            ["by-product", "none", "H₂O, must be removed"],
            ["high M", "easier", "needs p → 1"],
          ]}
          show={is("rop")}
          rowH={34}
        />
        <Label x={300} y={400} size={13} color={C.dim}>
          driven by enthalpy (ring strain) · biodegradable: sutures, implants
        </Label>
      </Reveal>

      <Reveal show={is("ziegler")}>
        <Title y={40}>Ziegler–Natta: stereospecific insertion</Title>
        <circle cx={130} cy={150} r={30} fill="#1e293b" stroke={C.copper} strokeWidth={3} />
        <Label x={130} y={155} size={15} weight={700} color={C.copper}>
          Ti
        </Label>
        <path d="M160 150 l 28 -12 l 28 12 l 28 -12 l 28 12 l 28 -12" fill="none" stroke={C.lfp} strokeWidth={3} />
        {[188, 244, 300].map((x) => (
          <line key={x} x1={x} y1={138} x2={x} y2={112} stroke={C.hot} strokeWidth={3} />
        ))}
        <Label x={250} y={98} size={12} color={C.hot}>
          CH₃ all on one side
        </Label>
        <Label x={130} y={205} size={12} color={C.dim}>
          TiCl₄ + AlR₃
        </Label>
        <Label x={420} y={150} size={14} color={C.ink}>
          monomer inserts into Ti–C
        </Label>
        <Chip x={300} y={250} text="Nobel Prize in Chemistry, 1963" color={C.electron} w={300} />
        <Card x={40} y={290} w={250} h={130} show={is("ziegler")} delay={0.4} title="Isotactic PP" color={C.lithium} lines={["regular → partly crystalline", "stiff, high Tm", "linear HDPE too"]} />
        <Card x={310} y={290} w={250} h={130} show={is("ziegler")} delay={0.6} title="Note" color={C.dim} lines={["no catalyst left in chain", "high molar mass", "broad distribution"]} />
      </Reveal>

      <Reveal show={is("copolymers")}>
        <Title y={40}>Copolymers: reactivity ratios set the sequence</Title>
        <Seq y={95} label="random  r₁ = r₂ = 1" seq="ABBABAAABBAB" show={is("copolymers")} />
        <Seq y={140} label="alternating  r₁ = r₂ = 0" seq="ABABABABABAB" show={is("copolymers")} delay={0.2} />
        <Seq y={185} label="blocky  r₁, r₂ > 1" seq="AAAAAABBBBBB" show={is("copolymers")} delay={0.4} />
        <motion.g initial={false} animate={{ opacity: is("copolymers") ? 1 : 0 }} transition={{ delay: is("copolymers") ? 0.6 : 0 }}>
          <Label x={40} y={235} anchor="start" size={14} weight={700}>
            graft
          </Label>
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={262 + i * 21} cy={230} r={9} fill={C.lfp} />
          ))}
          {[304, 388, 472].map((x) =>
            [1, 2, 3].map((j) => <circle key={`${x}${j}`} cx={x} cy={230 + j * 16} r={7} fill={C.hot} />),
          )}
        </motion.g>
        <Label x={300} y={315} size={14}>
          r₁ = k₁₁ / k₁₂ : does chain end 1 prefer monomer 1?
        </Label>
        <Card x={60} y={340} w={480} h={85} show={is("copolymers")} delay={0.8} title="Why copolymerise?" color={C.accent} lines={["combine properties: PS brittle → PS + butadiene: impact resistant"]} />
      </Reveal>

      <Reveal show={is("printing")}>
        <Title y={40}>Polymers in 3D printing</Title>
        <Card
          x={25}
          y={70}
          w={270}
          h={200}
          show={is("printing")}
          title="Melt: FDM, SLS"
          color={C.lfp}
          lines={["filament melted, or powder fused", "needs a ready-made thermoplastic", "with a high Tm", "PC, PEEK, ULTEM, nylon, ABS", "(mostly made by step growth)"]}
        />
        <Card
          x={305}
          y={70}
          w={270}
          h={200}
          show={is("printing")}
          delay={0.2}
          title="Cure: SLA, DLP, jetting"
          color={C.hot}
          lines={["liquid resin cured by light", "acrylates, epoxies", "free radical chain growth:", "network at low conversion", "→ thermoset part"]}
        />
        <Card
          x={60}
          y={295}
          w={480}
          h={120}
          show={is("printing")}
          delay={0.4}
          title="Why not step growth for photocuring?"
          color={C.accent}
          lines={["needs ~full conversion before it solidifies; poor kinetic control", "mono-acrylates = reactive diluents: lower resin viscosity"]}
        />
      </Reveal>
    </g>
  );
}
