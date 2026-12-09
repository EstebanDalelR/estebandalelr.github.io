"use client";

import { motion } from "framer-motion";
import { Axes, C, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Card, Title } from "../blocks";

/* Stress–strain: brittle glass, ductile semi-crystalline (yield, neck, draw, harden), elastomer. */
const sBox = { x: 80, y: 75, w: 440, h: 220 };
const ss = makeScale(sBox, [0, 100], [0, 100]);
const BRITTLE: [number, number][] = [
  [0, 0],
  [4, 72],
  [5, 78],
];
const DUCTILE: [number, number][] = [
  [0, 0],
  [6, 48],
  [9, 52],
  [12, 40],
  [20, 38],
  [55, 39],
  [68, 48],
  [74, 60],
];
const RUBBER: [number, number][] = Array.from({ length: 30 }, (_, i) => {
  const e = (i / 29) * 98;
  return [e, 2 + 0.05 * e + 0.00002 * e ** 3];
});

/* Creep: strain vs time under constant stress. */
const cBox = { x: 70, y: 80, w: 220, h: 160 };
const cs = makeScale(cBox, [0, 10], [0, 10]);
const CREEP: [number, number][] = [[0, 0], [0.4, 0], [0.4, 4], ...Array.from({ length: 20 }, (_, i): [number, number] => [0.4 + (i / 19) * 9.4, 4 + 4 * (1 - Math.exp(-(i / 19) * 3))])];
const rBox = { x: 340, y: 80, w: 220, h: 160 };
const rs = makeScale(rBox, [0, 10], [0, 10]);
const RELAX: [number, number][] = [[0, 0], [0.4, 0], [0.4, 9], ...Array.from({ length: 20 }, (_, i): [number, number] => [0.4 + (i / 19) * 9.4, 3 + 6 * Math.exp(-(i / 19) * 3)])];

/** A short wavy chain segment. */
function Wave({ x, y, len, color, dy = 0 }: { x: number; y: number; len: number; color: string; dy?: number }) {
  const n = Math.max(2, Math.round(len / 20));
  const d = `M${x} ${y} ` + Array.from({ length: n }, (_, i) => `q ${len / n / 2} ${i % 2 ? 9 : -9} ${len / n} ${dy / n}`).join(" ");
  return <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />;
}

export default function MechanicalVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Mechanical properties of polymers">
      <Reveal show={is("tensile")}>
        <Title y={40}>Stress–strain: three kinds of polymer</Title>
        <Axes box={sBox} xLabel="strain →" yLabel="stress" />
        <DrawPath d={ss.path(BRITTLE)} show={is("tensile")} color={C.hot} width={3.5} />
        <DrawPath d={ss.path(DUCTILE)} show={is("tensile")} color={C.lfp} width={3.5} delay={0.4} dur={1.8} />
        <DrawPath d={ss.path(RUBBER)} show={is("tensile")} color={C.lithium} width={3.5} delay={0.8} />
        <Label x={ss.sx(6)} y={ss.sy(82)} anchor="start" size={13} weight={700} color={C.hot}>
          brittle glass (PMMA, PS) ✕
        </Label>
        <Label x={ss.sx(38)} y={ss.sy(58)} size={13} weight={700} color={C.lfp}>
          semi-crystalline (PE): yield, neck, draw
        </Label>
        <Label x={ss.sx(62)} y={ss.sy(22)} size={13} weight={700} color={C.lithium}>
          elastomer
        </Label>
        <Card x={30} y={325} w={260} h={100} show={is("tensile")} delay={0.6} title="More crystallinity" color={C.lfp} lines={["higher modulus", "higher yield strength"]} />
        <Card x={310} y={325} w={260} h={100} show={is("tensile")} delay={0.8} title="Higher molar mass" color={C.electron} lines={["more entanglements", "stronger, tougher"]} />
      </Reveal>

      <Reveal show={is("temperature")}>
        <Title y={40}>Temperature changes the curve</Title>
        {[
          { t: "T ≪ Tg", c: C.hot, l: ["brittle", "stiff, little strain"] },
          { t: "T < Tg", c: C.electron, l: ["yields, draws", "ductile"] },
          { t: "T ≈ Tg and above", c: C.lithium, l: ["soft, rubbery", "large strain"] },
        ].map((p, i) => (
          <Card key={p.t} x={25 + i * 190} y={70} w={170} h={110} title={p.t} color={p.c} lines={p.l} show={is("temperature")} delay={i * 0.2} />
        ))}
        <rect x={140} y={215} width={320} height={60} rx={30} fill="#1e293b" stroke={C.dim} />
        <circle cx={300} cy={245} r={22} fill="none" stroke={C.hot} strokeWidth={6} />
        <Label x={300} y={300} size={14} weight={700} color={C.hot}>
          Challenger, 1986: booster joint O-ring
        </Label>
        <Card
          x={60}
          y={320}
          w={480}
          h={105}
          show={is("temperature")}
          delay={0.6}
          title="Cold launch morning"
          color={C.accent}
          lines={["cold rubber lost its elasticity, recovered too slowly", "joint not sealed → hot gas escaped"]}
        />
      </Reveal>

      <Reveal show={is("creep")}>
        <Title y={40}>Viscoelastic: creep and stress relaxation</Title>
        <Axes box={cBox} xLabel="time →" yLabel="strain" />
        <DrawPath d={cs.path(CREEP)} show={is("creep")} color={C.lfp} width={3.5} />
        <Label x={180} y={280} size={13} weight={700} color={C.lfp}>
          creep: constant stress
        </Label>
        <Axes box={rBox} xLabel="time →" yLabel="stress" />
        <DrawPath d={rs.path(RELAX)} show={is("creep")} color={C.hot} width={3.5} delay={0.3} />
        <Label x={450} y={280} size={13} weight={700} color={C.hot}>
          relaxation: constant strain
        </Label>
        <Card
          x={60}
          y={305}
          w={480}
          h={120}
          show={is("creep")}
          delay={0.6}
          title="Chains slowly slide and rearrange"
          color={C.accent}
          lines={["faster when warmer, closer to Tg; clips and screws loosen", "design with the modulus at the real T and load time"]}
        />
      </Reveal>

      <Reveal show={is("necking")}>
        <Title y={40}>Necking and cold drawing</Title>
        <path d="M60 110 h 140 q 30 0 40 20 h 120 q 10 -20 40 -20 h 140 v 80 h -140 q -30 0 -40 -20 h -120 q -10 20 -40 20 h -140 z" fill="#1e293b" stroke={C.dim} />
        {[0, 1, 2, 3, 4].map((k) => (
          <path key={k} d={`M${80 + k * 22} 120 v 60 q 5 6 10 0 v -60`} fill="none" stroke={C.lfp} strokeWidth={2} />
        ))}
        {[0, 1, 2].map((k) => (
          <line key={k} x1={245} x2={355} y1={140 + k * 10} y2={140 + k * 10} stroke={C.lithium} strokeWidth={3} />
        ))}
        <Label x={130} y={215} size={12} color={C.dim}>
          folded lamellae
        </Label>
        <Label x={300} y={215} size={12} color={C.lithium}>
          neck: chains aligned
        </Label>
        <motion.g initial={false} animate={{ x: is("necking") ? 40 : 0 }} transition={{ duration: 2, repeat: is("necking") ? Infinity : 0, repeatType: "reverse" }}>
          <line x1={370} x2={420} y1={95} y2={95} stroke={C.electron} strokeWidth={2} markerEnd="url(#arrow-e)" />
          <Label x={395} y={88} size={12} color={C.electron}>
            neck travels
          </Label>
        </motion.g>
        <Card x={30} y={260} w={260} h={150} show={is("necking")} delay={0.4} title="In the neck" color={C.lithium} lines={["lamellae break into blocks", "chains unfold, line up", "strain hardening at the end"]} />
        <Card x={310} y={260} w={260} h={150} show={is("necking")} delay={0.6} title="Used for" color={C.lfp} lines={["fibre drawing:", "polyester, nylon", "strong oriented films"]} />
      </Reveal>

      <Reveal show={is("reptation")}>
        <Title y={40}>Reptation: a snake in a tube</Title>
        <path d="M80 200 C 150 80, 250 300, 330 170 S 480 120, 520 220" fill="none" stroke={C.grid} strokeWidth={34} strokeLinecap="round" />
        <motion.path
          d="M80 200 C 150 80, 250 300, 330 170 S 480 120, 520 220"
          fill="none"
          stroke={C.lfp}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray="300 900"
          initial={false}
          animate={{ strokeDashoffset: is("reptation") ? [0, -500, 0] : 0 }}
          transition={{ duration: 6, repeat: is("reptation") ? Infinity : 0 }}
        />
        {[
          [140, 250],
          [230, 120],
          [300, 290],
          [420, 90],
          [470, 270],
          [360, 230],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={7} fill={C.dim} />
        ))}
        <Label x={300} y={60} size={13} color={C.dim}>
          neighbours (dots) block sideways motion
        </Label>
        <Card x={30} y={320} w={260} h={105} show={is("reptation")} delay={0.4} title="Escape time grows with M" color={C.electron} lines={["→ melt viscosity η₀ ~ M³·⁴", "above the entanglement mass"]} />
        <Card x={310} y={320} w={260} h={105} show={is("reptation")} delay={0.6} title="Welding" color={C.lithium} lines={["above Tg, ends cross the interface", "3D-printed layers fuse"]} />
      </Reveal>

      <Reveal show={is("ptmc")}>
        <Title y={40}>Exam: poly(trimethylene carbonate) vs molar mass</Title>
        {[
          { t: "< 2000 g/mol", c: C.electron, l: ["viscous liquid", "like honey", "no entanglements"], x: 25 },
          { t: "intermediate", c: C.lfp, l: ["viscoelastic", "some entanglement", ""], x: 215 },
          { t: "> 100 000 g/mol", c: C.lithium, l: ["stable rubber", "entanglements =", "temporary crosslinks"], x: 405 },
        ].map((p, i) => (
          <Card key={p.t} x={p.x} y={70} w={170} h={130} title={p.t} color={p.c} lines={p.l} show={is("ptmc")} delay={i * 0.2} />
        ))}
        {[0, 1, 2].map((k) => (
          <Wave key={k} x={40 + k * 45} y={225 + (k % 2) * 22} len={40} color={C.electron} />
        ))}
        {[0, 1, 2].map((k) => (
          <Wave key={k} x={405} y={222 + k * 14} len={150} dy={k === 1 ? -8 : 8} color={C.lithium} />
        ))}
        <Label x={110} y={278} size={11} color={C.dim}>
          short: slide past
        </Label>
        <Label x={480} y={278} size={11} color={C.dim}>
          long: entangled
        </Label>
        <Card
          x={40}
          y={285}
          w={520}
          h={140}
          show={is("ptmc")}
          delay={0.6}
          title="What it tells you"
          color={C.accent}
          lines={["rubbery at 20 °C → Tg below room T, chains are random coils", "longer chains entangle; stretched chains strain-crystallise", "→ crystals act as extra crosslinks and reinforce"]}
        />
      </Reveal>

      <Reveal show={is("tpe")}>
        <Title y={40}>Thermoplastic elastomer: SBS</Title>
        {[
          [150, 140],
          [430, 140],
          [290, 270],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={34} fill={C.hot} opacity={0.25} stroke={C.hot} />
        ))}
        {[
          "M150 140 C 220 60, 330 220, 430 140",
          "M150 140 C 180 230, 240 300, 290 270",
          "M430 140 C 410 230, 350 300, 290 270",
          "M150 140 C 250 160, 330 100, 430 140",
        ].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={C.lithium} strokeWidth={3} />
        ))}
        <Label x={150} y={90} size={12} color={C.hot}>
          glassy PS domain
        </Label>
        <Label x={290} y={200} size={12} color={C.lithium}>
          rubbery butadiene
        </Label>
        <Card x={30} y={325} w={260} h={100} show={is("tpe")} delay={0.4} title="Below Tg(PS) ≈ 100 °C" color={C.lithium} lines={["domains = physical crosslinks", "elastic like rubber"]} />
        <Card x={310} y={325} w={260} h={100} show={is("tpe")} delay={0.6} title="Above it" color={C.hot} lines={["domains soften → melt, mould", "recyclable; TPU works alike"]} />
      </Reveal>

      <Reveal show={is("shape-memory")}>
        <Title y={40}>Shape-memory polymers</Title>
        {[
          { x: 70, t: "permanent", d: "M30 0 h 60" },
          { x: 230, t: "heat > Ttrans, deform", d: "M30 0 q 30 -50 60 0" },
          { x: 390, t: "cool: shape frozen", d: "M30 0 q 30 -50 60 0" },
        ].map((p, i) => (
          <motion.g key={i} initial={false} animate={{ opacity: is("shape-memory") ? 1 : 0 }} transition={{ delay: is("shape-memory") ? i * 0.4 : 0 }}>
            <path d={p.d} transform={`translate(${p.x} 160)`} fill="none" stroke={i === 1 ? C.hot : C.lfp} strokeWidth={8} strokeLinecap="round" />
            <Label x={p.x + 60} y={200} size={12} color={C.dim}>
              {p.t}
            </Label>
            {i < 2 && <line x1={p.x + 115} x2={p.x + 145} y1={150} y2={150} stroke={C.ink} strokeWidth={2} markerEnd="url(#arrow)" />}
          </motion.g>
        ))}
        <Label x={300} y={250} size={13} color={C.electron}>
          reheat → network pulls it back to the permanent shape
        </Label>
        <Card
          x={60}
          y={285}
          w={480}
          h={130}
          show={is("shape-memory")}
          delay={0.8}
          title="Network stores shape · Tg or Tm is the switch"
          color={C.accent}
          lines={["heat-shrink tubing, shape-memory foams", "medical devices, drug delivery"]}
        />
      </Reveal>
    </Stage>
  );
}
