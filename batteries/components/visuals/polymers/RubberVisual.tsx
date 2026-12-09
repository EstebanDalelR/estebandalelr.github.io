"use client";

import { motion } from "framer-motion";
import { C, Chip, Label, Reveal, Stage } from "../primitives";
import { Bars, Card, Table, Title } from "../blocks";

/* A wiggly coil between two crosslink points. */
function Coil({ x, y, len, amp, color }: { x: number; y: number; len: number; amp: number; color: string }) {
  const n = 8;
  const d = Array.from({ length: n }, (_, i) => `q ${len / n / 2} ${i % 2 ? amp : -amp} ${len / n} 0`).join(" ");
  return (
    <g>
      <path d={`M${x} ${y} ${d}`} fill="none" stroke={color} strokeWidth={3} />
      <circle cx={x} cy={y} r={7} fill={C.hot} />
      <circle cx={x + len} cy={y} r={7} fill={C.hot} />
    </g>
  );
}

function Strap({ x, len, label, temp, color }: { x: number; len: number; label: string; temp: string; color: string }) {
  return (
    <g>
      <rect x={x - 30} y={75} width={60} height={10} rx={3} fill={C.dim} />
      <motion.rect x={x - 8} y={85} width={16} rx={6} fill={color} initial={false} animate={{ height: len }} transition={{ duration: 1 }} />
      <motion.rect x={x - 22} width={44} height={30} rx={5} fill="#334155" initial={false} animate={{ y: 85 + len }} transition={{ duration: 1 }} />
      <Label x={x} y={60} size={14} weight={700} color={color}>
        {temp}
      </Label>
      <Label x={x} y={345} size={12} color={C.dim}>
        {label}
      </Label>
    </g>
  );
}

export default function RubberVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Rubber elasticity and polymer solutions">
      <Reveal show={is("entropy")}>
        <Title y={40}>Stretching costs entropy, not bond energy</Title>
        <Card x={30} y={70} w={260} h={190} show={is("entropy")} title="Relaxed" color={C.lithium} lines={[]} />
        <Coil x={70} y={170} len={180} amp={38} color={C.lithium} />
        <Label x={160} y={240} size={13} color={C.dim}>
          random coil: countless shapes
        </Label>
        <Card x={310} y={70} w={260} h={190} show={is("entropy")} delay={0.2} title="Stretched" color={C.hot} lines={[]} />
        <Coil x={330} y={170} len={220} amp={8} color={C.hot} />
        <Label x={440} y={240} size={13} color={C.dim}>
          straightened: few shapes, S ↓
        </Label>
        <Card
          x={60}
          y={285}
          w={480}
          h={140}
          show={is("entropy")}
          delay={0.5}
          title="Retractive force is entropic"
          color={C.accent}
          lines={["chains pull back to regain entropy", "modulus E rises with T (in kelvin)", "E ~ 1 / Mc: tighter network → stiffer"]}
          size={14}
        />
      </Reveal>

      <Reveal show={is("cold")}>
        <Title y={36}>Same load, different temperature</Title>
        <Strap x={90} len={120} temp="25 °C" label="stiffest rubber" color={C.hot} />
        <Strap x={230} len={160} temp="0 °C" label="softer" color={C.electron} />
        <Strap x={370} len={200} temp="−20 °C" label="softest: falls furthest" color={C.lfp} />
        <g>
          <rect x={480} y={75} width={60} height={10} rx={3} fill={C.dim} />
          <rect x={502} y={85} width={16} height={60} rx={2} fill="#94a3b8" />
          <path d="M498 150 l 8 8 l -6 6 l 10 6" stroke={C.hot} strokeWidth={3} fill="none" />
          <Label x={510} y={60} size={14} weight={700} color={C.dim}>
            −90 °C
          </Label>
          <Label x={510} y={200} size={12} color={C.hot}>
            below Tg:
          </Label>
          <Label x={510} y={216} size={12} color={C.hot}>
            glassy, snaps
          </Label>
        </g>
        <Chip x={300} y={380} text="E ~ T: cold rubber stretches more (opposite of metals)" w={430} />
        <Label x={300} y={420} size={13} color={C.dim}>
          crosslinked polyisoprene, Tg ≈ −70 °C
        </Label>
      </Reveal>

      <Reveal show={is("solubility")}>
        <Title y={40}>Best solvent = highest intrinsic viscosity</Title>
        <Table
          x={40}
          y={70}
          cols={[180, 110, 110, 120]}
          rows={[
            ["[η] (dl/g)", "BPA-PC", "PCZ", "PS"],
            ["CH₂Cl₂", "1.11", "1.18", "0.68"],
            ["CHCl₃", "1.39", "1.60", "0.80"],
            ["THF", "–", "1.21", "0.74"],
            ["toluene", "–", "0.86", "0.70"],
            ["tetrachloroethane", "1.54", "1.81", "0.84"],
          ]}
          show={is("solubility")}
          highlight={5}
          rowH={36}
          size={14}
        />
        <Card
          x={40}
          y={300}
          w={520}
          h={125}
          show={is("solubility")}
          delay={0.6}
          title="Why"
          color={C.accent}
          lines={["chains gain little mixing entropy → need ΔH_mix ≈ 0: like dissolves like", "good solvent swells the coil → more drag → higher [η]"]}
          size={14}
        />
      </Reveal>

      <Reveal show={is("lattice")}>
        <Title y={40}>Lattice model: why polymers rarely mix</Title>
        {[
          { x: 40, t: "small + small", v: "0.69", chain: [] as number[] },
          { x: 225, t: "polymer + solvent", v: "0.38", chain: [0, 1, 2, 3, 4, 9, 14, 13] },
          { x: 410, t: "polymer + polymer", v: "0.069", chain: [0, 1, 2, 3, 4, 9, 14, 13, 12, 11, 10, 5] },
        ].map((p, k) => (
          <g key={p.t}>
            {Array.from({ length: 25 }, (_, i) => {
              const filled = p.chain.length ? p.chain.includes(i) : [0, 2, 6, 8, 11, 13, 16, 19, 22, 24, 4, 17].includes(i);
              const other = k === 2 && !filled;
              return (
                <rect
                  key={i}
                  x={p.x + (i % 5) * 30}
                  y={70 + Math.floor(i / 5) * 30}
                  width={26}
                  height={26}
                  rx={4}
                  fill={filled ? C.lfp : other ? C.hot : "#1e293b"}
                  opacity={filled || other ? 0.75 : 1}
                />
              );
            })}
            <Label x={p.x + 72} y={240} size={13} weight={700}>
              {p.t}
            </Label>
            <Label x={p.x + 72} y={262} size={13} color={C.accent}>
              ΔS_mix / R = {p.v}
            </Label>
          </g>
        ))}
        <Card
          x={40}
          y={290}
          w={520}
          h={135}
          show={is("lattice")}
          delay={0.5}
          title="ΔH_mix = RTχ n₁ φ₂"
          color={C.accent}
          lines={["tied segments → tiny mixing entropy, so ΔH_mix must be ≈ 0", "χ < 0.5: good solvent · χ > 0.5: does not dissolve", "polymer blends seldom miscible → phase separate"]}
          size={13}
        />
      </Reveal>

      <Reveal show={is("swelling")}>
        <Title y={40}>Crosslinked? Measure swelling instead</Title>
        <Bars
          items={[
            { label: "solvent A", value: 1.3, color: C.dim },
            { label: "solvent B", value: 2.1, color: C.lfp },
            { label: "solvent C", value: 3.6, color: C.accent, note: "most compatible" },
          ]}
          x={160}
          y={90}
          w={300}
          gap={52}
          max={4}
          show={is("swelling")}
          format={(v) => `Q = ${v}`}
        />
        <Label x={300} y={260} size={13} color={C.dim}>
          swelling ratio Q = swollen mass / dry mass
        </Label>
        <Card
          x={60}
          y={290}
          w={480}
          h={130}
          show={is("swelling")}
          delay={0.5}
          title="Network can’t dissolve, only swell"
          color={C.hot}
          lines={["weigh a piece, soak it in each solvent, weigh again", "highest Q → best solvent", "tighter network (more crosslinks) → less swelling"]}
          size={14}
        />
      </Reveal>
    </Stage>
  );
}
