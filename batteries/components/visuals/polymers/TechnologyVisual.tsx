"use client";

import { motion } from "framer-motion";
import { C, Chip, Label, Reveal, Stage } from "../primitives";
import { Card, Table, Title } from "../blocks";
import TechnologyMore from "./TechnologyMore";

function Chain({ y, x = 70, len = 460, color, branches = 0 }: { y: number; x?: number; len?: number; color: string; branches?: number }) {
  const seg = 30;
  const n = Math.floor(len / seg);
  const d = `M${x} ${y} ` + Array.from({ length: n }, (_, i) => `l ${seg} ${i % 2 ? -8 : 8}`).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={3} />
      {Array.from({ length: branches }, (_, i) => {
        const bx = x + 40 + (i * (len - 80)) / Math.max(branches - 1, 1);
        return <path key={i} d={`M${bx} ${y} l ${i % 2 ? 14 : -14} ${i % 2 ? -26 : 26} l 18 ${i % 2 ? -10 : 10}`} fill="none" stroke={color} strokeWidth={2.5} />;
      })}
    </g>
  );
}

export default function TechnologyVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Polymer processing and sustainability">
      <Reveal show={is("plastics")}>
        <Title y={40}>Shaped as a melt, or cured in the mould</Title>
        <Card
          x={30}
          y={70}
          w={260}
          h={220}
          show={is("plastics")}
          title="Thermoplastic"
          color={C.lfp}
          lines={["linear or branched chains", "heat → shape → cool", "remelt, recycle", "extrusion, injection moulding", "PE, PP, PET, PC"]}
          size={14}
        />
        <Card
          x={310}
          y={70}
          w={260}
          h={220}
          show={is("plastics")}
          delay={0.2}
          title="Thermoset"
          color={C.hot}
          lines={["liquid resin / prepolymer", "shape → cure (heat, catalyst)", "network: permanent shape", "compression, RIM, lay-up", "epoxy, Bakelite, vinyl ester"]}
          size={14}
        />
        <Card
          x={60}
          y={310}
          w={480}
          h={115}
          show={is("plastics")}
          delay={0.5}
          title="Can PE be a thermoset? Yes: PEX"
          color={C.electron}
          lines={["crosslink with peroxide, silane or radiation", "PET (linear) vs vinyl ester (C=C groups → crosslinks)"]}
          size={14}
        />
      </Reveal>

      <Reveal show={is("vulcanisation")}>
        <Title y={40}>Vulcanisation: sulfur bridges</Title>
        {[110, 190, 270].map((y) => (
          <path key={y} d={`M60 ${y} q 40 -18 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0`} fill="none" stroke={C.electron} strokeWidth={3.5} />
        ))}
        {[
          [140, 110],
          [300, 110],
          [460, 110],
          [220, 190],
          [380, 190],
        ].map(([x, y], i) => (
          <motion.g key={i} initial={false} animate={{ opacity: is("vulcanisation") ? 1 : 0 }} transition={{ delay: is("vulcanisation") ? 0.4 + i * 0.15 : 0 }}>
            <line x1={x} x2={x} y1={y + 4} y2={y + 76} stroke={C.lithium} strokeWidth={4} strokeDasharray="8 4" />
            <Label x={x + 14} y={y + 44} anchor="start" size={12} weight={700} color={C.lithium}>
              Sₓ
            </Label>
          </motion.g>
        ))}
        <Label x={300} y={305} size={13} color={C.dim}>
          natural rubber + sulfur + accelerator + ZnO, heated (Goodyear, 1839)
        </Label>
        <Card x={30} y={325} w={260} h={105} show={is("vulcanisation")} delay={0.6} title="Raw rubber" color={C.dim} lines={["sticky, flows / creeps", "soft warm, stiff cold"]} />
        <Card x={310} y={325} w={260} h={105} show={is("vulcanisation")} delay={0.8} title="Vulcanised" color={C.lithium} lines={["elastic recovery, strong", "wear resistant, wide T range"]} />
      </Reveal>

      <Reveal show={is("pe-grades")}>
        <Title y={40}>Branches decide the polyethylene</Title>
        <Label x={70} y={85} anchor="start" size={15} weight={700} color={C.lfp}>
          LDPE: branched
        </Label>
        <Chain y={115} color={C.lfp} branches={7} />
        <Label x={70} y={185} anchor="start" size={15} weight={700} color={C.hot}>
          HDPE: linear
        </Label>
        {[210, 226, 242].map((y) => (
          <Chain key={y} y={y} color={C.hot} />
        ))}
        <Table
          x={40}
          y={275}
          cols={[140, 190, 190]}
          rows={[
            ["", "LDPE", "HDPE"],
            ["crystallinity", "low, ~45 %", "high, ~75 %"],
            ["density", "0.91–0.93", "0.94–0.97"],
            ["use", "bags, films", "bottles, bins, boards"],
          ]}
          show={is("pe-grades")}
          rowH={32}
          size={13}
        />
        <Chip x={300} y={420} text="microwave: PP (Tm ≈ 165 °C) beats PE (110–135 °C)" color={C.electron} w={420} />
      </Reveal>

      <Reveal show={is("methods")}>
        <Title y={40}>Choose the method from the shape</Title>
        <Table
          x={20}
          y={65}
          cols={[150, 220, 190]}
          rows={[
            ["Method", "makes", "note"],
            ["extrusion", "pipes, profiles, blown film", "continuous"],
            ["injection moulding", "complex 3D parts", "fast; costly mould"],
            ["blow moulding", "bottles (PET: stretch-blow)", "hollow parts"],
            ["calendering", "sheets, films", "heated rolls"],
            ["solvent casting", "thin, even films", "slow, uses solvent"],
            ["compression", "thermosets, rubber", "cure in mould"],
          ]}
          show={is("methods")}
          rowH={38}
          size={13}
        />
        <Card
          x={60}
          y={340}
          w={480}
          h={90}
          show={is("methods")}
          delay={0.6}
          title="2021: polycarbonate mouthpiece"
          color={C.accent}
          lines={["injection moulding: one step, cheap at scale, any colour", "vs brass turned on a lathe and plated"]}
        />
      </Reveal>

      <Reveal show={is("calendering")}>
        <Title y={40}>Calendering vs solvent casting</Title>
        {[
          [110, 120],
          [180, 170],
          [250, 120],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={32} fill="#1e293b" stroke={C.copper} strokeWidth={3} />
            <circle cx={x} cy={y} r={6} fill={C.copper} />
            <path d={`M${x + 18} ${y - 22} a 28 28 0 0 ${i % 2 ? 0 : 1} 10 14`} fill="none" stroke={C.copper} strokeWidth={2} markerEnd="url(#arrow)" />
          </g>
        ))}
        <path d="M60 85 q 20 50 50 67 l 70 18 l 70 -18 l 60 -5" fill="none" stroke={C.lfp} strokeWidth={5} />
        <Label x={190} y={225} size={13} color={C.dim}>
          heated rolls → continuous sheet
        </Label>
        <rect x={360} y={140} width={200} height={14} rx={4} fill={C.lfp} opacity={0.6} />
        <rect x={360} y={154} width={200} height={10} rx={2} fill="#334155" />
        {[380, 420, 460, 500, 540].map((x) => (
          <path key={x} d={`M${x} 130 q 6 -12 0 -24`} stroke={C.dim} fill="none" strokeWidth={2} />
        ))}
        <Label x={460} y={190} size={13} color={C.dim}>
          solution spread, solvent evaporates
        </Label>
        <Card
          x={20}
          y={250}
          w={275}
          h={180}
          show={is("calendering")}
          delay={0.4}
          title="Calendering"
          color={C.copper}
          lines={["stiff, highly filled melts OK", "→ stone paper (80 % CaCO₃ in PE)", "wide sheets, high speed", "but chains stretched + cooled fast:", "orientation frozen in → shrinks"]}
        />
        <Card
          x={305}
          y={250}
          w={275}
          h={180}
          show={is("calendering")}
          delay={0.6}
          title="Solvent casting"
          color={C.lfp}
          lines={["chains relax as solvent leaves", "→ low shrinkage, very thin", "works for high-M polymer", "(melt far too viscous, η ~ M³·⁴)", "→ premium, stronger PVC film"]}
        />
      </Reveal>

      <Reveal show={is("tyres")}>
        <Title y={40}>Crumb rubber from old tyres</Title>
        <circle cx={150} cy={170} r={85} fill="#1e293b" stroke="#0b1220" strokeWidth={24} />
        <circle cx={150} cy={170} r={85} fill="none" stroke={C.dim} strokeWidth={2} strokeDasharray="10 6" />
        <circle cx={150} cy={170} r={40} fill="#111a2c" stroke={C.dim} />
        <line x1={250} y1={170} x2={300} y2={170} stroke={C.ink} strokeWidth={2} markerEnd="url(#arrow)" />
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} x={320 + (i % 8) * 28} y={130 + Math.floor(i / 8) * 28 + (i % 3) * 4} width={12} height={10} rx={2} fill="#334155" />
        ))}
        <Label x={420} y={240} size={13} color={C.dim}>
          infill for artificial turf
        </Label>
        <Card
          x={20}
          y={275}
          w={275}
          h={155}
          show={is("tyres")}
          delay={0.4}
          title="Why it looks good"
          color={C.lithium}
          lines={["vulcanised: cannot be remelted", "composite: rubbers, carbon black,", "steel, textile → hard to recycle", "reuse beats burning or landfill"]}
        />
        <Card
          x={305}
          y={275}
          w={275}
          h={155}
          show={is("tyres")}
          delay={0.6}
          title="Why it is a problem"
          color={C.hot}
          lines={["spreads as microplastics", "leaches zinc, PAHs, additives", "exposure for players", "EU phasing out loose infill"]}
        />
      </Reveal>

      <Reveal show={is("pvc-ptfe")}>
        <Title y={40}>The halogen problem</Title>
        <Card
          x={30}
          y={70}
          w={260}
          h={200}
          show={is("pvc-ptfe")}
          title="PVC  –[CH₂–CHCl]ₙ–"
          color={C.lithium}
          lines={["vinyl chloride: carcinogen", "phthalate plasticisers leach", "heavy-metal stabilisers (old)", "burning → HCl, dioxins", "contaminates recycling streams"]}
        />
        <Card
          x={310}
          y={70}
          w={260}
          h={200}
          show={is("pvc-ptfe")}
          delay={0.2}
          title="PTFE  –[CF₂–CF₂]ₙ–"
          color={C.hot}
          lines={["a PFAS: never breaks down", "made with fluorinated", "surfactants (PFOA)", "now found in water worldwide", "hard to process or recycle"]}
        />
        <Card
          x={60}
          y={290}
          w={480}
          h={140}
          show={is("pvc-ptfe")}
          delay={0.5}
          title="Solutions"
          color={C.accent}
          lines={["safer plasticisers, Ca/Zn stabilisers; collect and recycle PVC", "PFAS-free production aids", "replace: PE/PP pipes and films, PET, silicone or ceramic coatings"]}
          size={14}
        />
      </Reveal>
      <TechnologyMore visual={visual} />
    </Stage>
  );
}
