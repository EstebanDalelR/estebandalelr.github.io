"use client";

import { motion } from "framer-motion";
import { C, Chip, Label, Reveal, Stage } from "../primitives";
import { Card, Title } from "../blocks";

const BEADS = 22;
const bead = (i: number) => {
  const t = i / (BEADS - 1);
  return { x: 50 + t * 500, y: 220 + Math.sin(t * Math.PI * 3) * 60 };
};

const EXAMPLES = [
  { t: "plastics", c: C.lfp },
  { t: "rubber", c: C.electron },
  { t: "cellulose", c: C.lithium },
  { t: "proteins", c: C.anion },
  { t: "electrode binder", c: C.copper },
];

export default function IntroVisual({ visual }: { visual: string }) {
  const chain = visual === "chain";
  const road = visual === "roadmap";
  const exam = visual === "exam";
  return (
    <Stage label="A polymer is a chain of repeating units">
      <Reveal show={chain}>
        <Title>One molecule, thousands of units</Title>
        <polyline
          points={Array.from({ length: BEADS }, (_, i) => `${bead(i).x},${bead(i).y}`).join(" ")}
          fill="none"
          stroke={C.dim}
          strokeWidth={3}
        />
        {Array.from({ length: BEADS }, (_, i) => {
          const p = bead(i);
          return (
            <motion.circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={11}
              fill={C.accent}
              stroke="#0b1220"
              strokeWidth={2}
              initial={false}
              animate={{ scale: chain ? 1 : 0 }}
              transition={{ delay: chain ? i * 0.04 : 0 }}
            />
          );
        })}
        <Chip x={bead(3).x + 20} y={bead(3).y + 40} text="one monomer unit" w={140} />
        <circle cx={bead(3).x} cy={bead(3).y} r={17} fill="none" stroke={C.electron} strokeWidth={2} />
        <Label x={300} y={360} size={14} color={C.dim}>
          length and chemistry of the chain decide the material
        </Label>
        {EXAMPLES.map((e, i) => (
          <Chip key={e.t} x={[70, 165, 265, 365, 495][i]} y={405} text={e.t} color={e.c} w={e.t.length * 8 + 22} />
        ))}
      </Reveal>

      <Reveal show={road}>
        <Title>Nine lectures, one story</Title>
        {[
          { t: "F1–F2", s: "organic chemistry, polymer basics, Mn, Mw", c: C.lfp },
          { t: "F3–F4", s: "polymerisation: step, chain, living, ROP", c: C.lithium },
          { t: "F5–F6", s: "morphology: Tg, crystals, solutions", c: C.electron },
          { t: "F7", s: "mechanical properties, viscoelasticity", c: C.hot },
          { t: "F8", s: "properties, applications, selection", c: C.anion },
          { t: "F9", s: "additives and processing", c: C.copper },
        ].map((p, i) => (
          <motion.g key={p.t} initial={false} animate={{ opacity: road ? 1 : 0 }} transition={{ delay: road ? i * 0.12 : 0 }}>
            <rect x={60} y={70 + i * 50} width={480} height={40} rx={10} fill="#111a2c" stroke={p.c} strokeOpacity={0.7} />
            <Label x={110} y={95 + i * 50} size={15} weight={700} color={p.c}>
              {p.t}
            </Label>
            <Label x={170} y={95 + i * 50} anchor="start" size={14}>
              {p.s}
            </Label>
          </motion.g>
        ))}
        <Label x={300} y={395} size={14} color={C.dim}>
          the chemistry of the bead → how it packs, carries load and is shaped
        </Label>
      </Reveal>
      <Reveal show={exam}>
        <Title>The exam: three parts, 50 % in each</Title>
        {[
          { t: "1 Polymer chemistry", c: C.lfp, l: ["step vs chain growth", "free radical steps", "high molar mass", "heat, ceiling T"] },
          { t: "2 Polymer physics", c: C.electron, l: ["Tg vs structure", "log E vs T sketches", "DSC curves", "rubber elasticity"] },
          { t: "3 Polymer technology", c: C.hot, l: ["thermoplastic / thermoset", "vulcanisation", "processing method", "sustainability"] },
        ].map((p, i) => (
          <Card key={p.t} x={25 + i * 190} y={80} w={170} h={200} title={p.t} color={p.c} lines={p.l} show={exam} delay={i * 0.2} size={13} />
        ))}
        <Chip x={300} y={325} text="every answer needs a molecular “why”" w={320} />
        <Label x={300} y={375} size={14} color={C.dim}>
          built from the 2023, 2022 and 2021 exams; 2023 weighs most
        </Label>
      </Reveal>
    </Stage>
  );
}
