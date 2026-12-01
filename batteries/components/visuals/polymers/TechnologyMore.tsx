"use client";

import { motion } from "framer-motion";
import { C, Chip, Label, Reveal } from "../primitives";
import { Card, Table, Title } from "../blocks";

/** Lecture F9 (additives and processing) steps for the technology chapter. */

function Screw({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <rect x={x} y={y - 22} width={w} height={44} rx={6} fill="#1e293b" stroke={C.dim} />
      {Array.from({ length: Math.floor(w / 22) }, (_, i) => (
        <line key={i} x1={x + 10 + i * 22} y1={y - 16} x2={x + 22 + i * 22} y2={y + 16} stroke={C.copper} strokeWidth={3} />
      ))}
    </g>
  );
}

export default function TechnologyMore({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <g>
      <Reveal show={is("additives")}>
        <Title y={40}>Plastic = polymer + additives</Title>
        {[
          { t: "plasticiser", c: C.electron },
          { t: "antioxidant", c: C.lithium },
          { t: "UV stabiliser", c: C.hot },
          { t: "dye, pigment", c: C.anion },
          { t: "crosslinker", c: C.copper },
          { t: "filler", c: C.dim },
        ].map((p, i) => (
          <Chip key={p.t} x={100 + (i % 3) * 200} y={80 + Math.floor(i / 3) * 40} text={p.t} color={p.c} w={150} />
        ))}
        <Screw x={110} y={200} w={330} />
        <Label x={90} y={170} size={12} color={C.dim}>
          polymer + additives
        </Label>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={470 + (i % 3) * 22} y={185 + Math.floor(i / 3) * 18} width={14} height={10} rx={3} fill={C.lfp} />
        ))}
        <Label x={500} y={240} size={12} color={C.dim}>
          pellets
        </Label>
        <Label x={275} y={245} size={12} color={C.dim}>
          compounding extruder
        </Label>
        <Card x={30} y={275} w={260} h={145} show={is("additives")} delay={0.4} title="UV stabiliser" color={C.hot} lines={["hydroxybenzophenone,", "benzotriazole: absorb UV,", "release it as heat", "(carbon black, TiO₂ too)"]} />
        <Card x={310} y={275} w={260} h={145} show={is("additives")} delay={0.6} title="They must stay in" color={C.electron} lines={["plasticiser migrates out", "→ 50-year-old lamp cord", "turns brittle and cracks", "ozone cracks old tyres"]} />
      </Reveal>

      <Reveal show={is("strategies")}>
        <Title y={40}>How can it be shaped?</Title>
        <Table
          x={30}
          y={65}
          cols={[180, 360]}
          rows={[
            ["route", "when"],
            ["melt", "thermoplastic, stable above Tm"],
            ["above Tg", "amorphous sheet: thermoforming"],
            ["solution", "decomposes before melting"],
            ["monomer / prepolymer", "crosslinked: react in the mould"],
          ]}
          show={is("strategies")}
          rowH={40}
        />
        <Card x={30} y={280} w={260} h={140} show={is("strategies")} delay={0.5} title="Molar mass trade-off" color={C.electron} lines={["higher M: stronger part", "but η₀ ~ M³·⁴:", "much harder to process"]} />
        <Card x={310} y={280} w={260} h={140} show={is("strategies")} delay={0.7} title="Also decide" color={C.lfp} lines={["shape of the object", "solubility, crosslinks", "lab, pilot or factory scale"]} />
      </Reveal>

      <Reveal show={is("injection")}>
        <Title y={40}>Injection moulding: LEGO from ABS</Title>
        <path d="M90 90 l 30 40 h -60 z" fill="#1e293b" stroke={C.dim} />
        <Label x={90} y={80} size={12} color={C.dim}>
          hopper
        </Label>
        <Screw x={60} y={160} w={270} />
        <motion.rect
          x={60}
          y={144}
          height={32}
          fill={C.hot}
          opacity={0.35}
          initial={false}
          animate={{ width: is("injection") ? 270 : 0 }}
          transition={{ duration: 1.5, repeat: is("injection") ? Infinity : 0, repeatDelay: 1 }}
        />
        <rect x={350} y={110} width={40} height={100} fill="#334155" />
        <rect x={392} y={110} width={40} height={100} fill="#334155" />
        <rect x={378} y={135} width={28} height={50} fill={C.lfp} opacity={0.8} />
        <Label x={392} y={235} size={12} color={C.dim}>
          cooled steel mould
        </Label>
        <rect x={470} y={140} width={80} height={45} rx={4} fill={C.hot} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={476 + i * 18} y={128} width={14} height={12} rx={3} fill={C.hot} />
        ))}
        <Card x={30} y={265} w={260} h={155} show={is("injection")} delay={0.4} title="Cycle: seconds" color={C.lfp} lines={["melt → inject → hold", "cool → open → eject", "costly mould:", "pays off at large volumes"]} />
        <Card x={310} y={265} w={260} h={155} show={is("injection")} delay={0.6} title="Skin and core" color={C.electron} lines={["melt freezes on cold wall", "→ oriented skin", "slower-cooled core:", "less orientation"]} />
      </Reveal>

      <Reveal show={is("moulding")}>
        <Title y={40}>Casting, compression and transfer moulding</Title>
        {[
          { t: "Casting", c: C.lfp, l: ["pour monomer/resin", "polymerise in mould", "thick PMMA sheet"] },
          { t: "Compression", c: C.hot, l: ["charge between two", "heated halves", "thermosets, rubber"] },
          { t: "Transfer", c: C.electron, l: ["heat charge in pot,", "push into closed mould", "parts with inserts"] },
        ].map((p, i) => (
          <g key={p.t}>
            <rect x={60 + i * 190} y={90} width={100} height={20} fill="#334155" />
            <rect x={60 + i * 190} y={160} width={100} height={20} fill="#334155" />
            <rect x={80 + i * 190} y={113} width={60} height={44} fill={p.c} opacity={0.6} />
            {i > 0 && <line x1={110 + i * 190} x2={110 + i * 190} y1={60} y2={86} stroke={C.ink} strokeWidth={2} markerEnd="url(#arrow)" />}
            <Card x={25 + i * 190} y={210} w={170} h={140} title={p.t} color={p.c} lines={p.l} show={is("moulding")} delay={i * 0.2} />
          </g>
        ))}
        <Chip x={300} y={390} text="PEX pipe: extruded first, crosslinked afterwards" color={C.accent} w={420} />
      </Reveal>

      <Reveal show={is("blowing")}>
        <Title y={40}>Shaping with air and vacuum</Title>
        <path d="M60 150 q 60 70 120 0" fill={C.lfp} opacity={0.3} stroke={C.lfp} strokeWidth={3} />
        <line x1={60} x2={180} y1={150} y2={150} stroke={C.dim} strokeDasharray="4 4" />
        <Label x={120} y={240} size={13} weight={700} color={C.lfp}>
          thermoforming
        </Label>
        <path d="M265 200 v -60 q 0 -30 15 -40 h 20 q 15 10 15 40 v 60 z" fill={C.hot} opacity={0.3} stroke={C.hot} strokeWidth={3} />
        <rect x={280} y={150} width={20} height={40} rx={8} fill={C.hot} />
        <Label x={290} y={240} size={13} weight={700} color={C.hot}>
          stretch-blow (PET)
        </Label>
        <ellipse cx={470} cy={120} rx={60} ry={50} fill="none" stroke={C.lithium} strokeWidth={3} />
        <path d="M440 210 v -45 M500 210 v -45" stroke={C.lithium} strokeWidth={3} />
        <Label x={470} y={240} size={13} weight={700} color={C.lithium}>
          film blowing (LDPE)
        </Label>
        <Card x={20} y={270} w={180} h={150} show={is("blowing")} delay={0.2} title="Sheet > Tg" color={C.lfp} lines={["vacuum onto mould", "cups, trays,", "blister packs"]} />
        <Card x={210} y={270} w={180} h={150} show={is("blowing")} delay={0.4} title="Preform" color={C.hot} lines={["stretched + blown", "chains oriented", "→ strong, clear"]} />
        <Card x={400} y={270} w={180} h={150} show={is("blowing")} delay={0.6} title="Bubble" color={C.lithium} lines={["tube inflated", "stretched both ways", "bags, cling film"]} />
      </Reveal>

      <Reveal show={is("spinning")}>
        <Title y={40}>Spinning fibres</Title>
        <rect x={90} y={80} width={140} height={30} rx={4} fill="#334155" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={110 + i * 25} x2={130 + i * 6} y1={112} y2={230} stroke={C.lfp} strokeWidth={2} />
        ))}
        <Label x={160} y={250} size={13} weight={700} color={C.lfp}>
          melt spinning
        </Label>
        <rect x={370} y={80} width={140} height={30} rx={4} fill="#334155" />
        <rect x={350} y={150} width={180} height={70} rx={6} fill={C.lfp} opacity={0.15} stroke={C.lfp} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${390 + i * 25} 112 q ${i % 2 ? 4 : -4} 50 0 100`} stroke={C.hot} strokeWidth={2} fill="none" />
        ))}
        <Label x={440} y={240} size={12} color={C.dim}>
          coagulation bath
        </Label>
        <Label x={440} y={258} size={13} weight={700} color={C.hot}>
          solution spinning
        </Label>
        <Card x={30} y={280} w={260} h={140} show={is("spinning")} delay={0.3} title="Melt" color={C.lfp} lines={["fast", "uniform round fibres", "polyester, nylon"]} />
        <Card x={310} y={280} w={260} h={140} show={is("spinning")} delay={0.5} title="Solution" color={C.hot} lines={["polymer decomposes before Tm", "slow coagulation preferred", "shrinks; uneven cross-section"]} />
        <Label x={300} y={440} size={12} color={C.dim}>
          then drawing aligns chains → strong fibre
        </Label>
      </Reveal>

      <Reveal show={is("foams")}>
        <Title y={40}>Expanded polymers</Title>
        <rect x={60} y={80} width={220} height={140} rx={8} fill="#111a2c" stroke={C.lfp} />
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={i} cx={85 + (i % 6) * 34} cy={105 + Math.floor(i / 6) * 42} r={16} fill="none" stroke={C.lfp} strokeWidth={2} />
        ))}
        <Label x={170} y={240} size={13} weight={700} color={C.lfp}>
          EPS: pentane beads, steam
        </Label>
        <rect x={320} y={80} width={220} height={140} rx={8} fill="#111a2c" stroke={C.electron} />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={345 + (i % 5) * 44 + (i % 2) * 6} cy={105 + Math.floor(i / 5) * 45} r={12 + (i % 3) * 4} fill="none" stroke={C.electron} strokeWidth={2} />
        ))}
        <Label x={430} y={240} size={13} weight={700} color={C.electron}>
          PU foam
        </Label>
        <Label x={300} y={285} size={15}>
          R–NCO + H₂O → R–NH₂ + CO₂ ↑
        </Label>
        <Label x={300} y={310} size={13} color={C.dim}>
          CO₂ blows bubbles while the network sets
        </Label>
        <Card x={30} y={330} w={260} h={95} show={is("foams")} delay={0.4} title="Open cells" color={C.lithium} lines={["soft sponges, mattresses"]} />
        <Card x={310} y={330} w={260} h={95} show={is("foams")} delay={0.6} title="Closed cells" color={C.hot} lines={["rigid insulation boards"]} />
      </Reveal>
    </g>
  );
}
