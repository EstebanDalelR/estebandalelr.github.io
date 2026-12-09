"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, makeScale } from "../primitives";
import { Bars, Card, Table, Title } from "../blocks";

/** Lectures F5–F6 (morphology) steps for the thermal chapter. */

/* Flory–Fox: Tg = Tg∞ − K/Mn. */
const fBox = { x: 90, y: 80, w: 420, h: 210 };
const fs = makeScale(fBox, [0, 100], [0, 110]);
const FF: [number, number][] = Array.from({ length: 60 }, (_, i) => {
  const m = 2 + (i / 59) * 98;
  return [m, Math.max(0, 100 - 180 / m)];
});

/* Fox: 1/Tg = w1/Tg1 + w2/Tg2 between −60 °C and −15 °C (PCL and PTMC). */
const xBox = { x: 90, y: 80, w: 420, h: 200 };
const xsc = makeScale(xBox, [0, 1], [-75, -5]);
const T1 = 213; // K
const T2 = 258; // K
const FOX: [number, number][] = Array.from({ length: 41 }, (_, i) => {
  const w2 = i / 40;
  return [w2, 1 / ((1 - w2) / T1 + w2 / T2) - 273];
});

/* DSC heating trace for the crystallinity calculation. */
const dBox = { x: 70, y: 80, w: 460, h: 180 };
const ds = makeScale(dBox, [-80, 100], [-1, 1.4]);
const g = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
const TRACE: [number, number][] = Array.from({ length: 121 }, (_, i) => {
  const t = -80 + (180 * i) / 120;
  return [t, 0.2 / (1 + Math.exp(-(t + 60) / 2)) + 1.1 * g(t, 58, 5)];
});

export default function ThermalMore({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <g>
      <Reveal show={is("spherulites")}>
        <Title y={40}>Spherulites: lamellae growing from a nucleus</Title>
        {[
          [170, 190, 110],
          [400, 170, 120],
          [300, 320, 70],
        ].map(([cx, cy, r], k) => (
          <g key={k}>
            <circle cx={cx} cy={cy} r={r} fill={C.lfp} opacity={0.06} stroke={C.lfp} strokeOpacity={0.5} />
            {Array.from({ length: 16 }, (_, j) => {
              const a = (j / 16) * Math.PI * 2;
              return (
                <motion.line
                  key={j}
                  x1={cx}
                  y1={cy}
                  stroke={C.lfp}
                  strokeWidth={2}
                  initial={false}
                  animate={{ x2: cx + (is("spherulites") ? r - 6 : 0) * Math.cos(a), y2: cy + (is("spherulites") ? r - 6 : 0) * Math.sin(a) }}
                  transition={{ duration: 1.6, delay: is("spherulites") ? k * 0.3 : 0 }}
                />
              );
            })}
            <circle cx={cx} cy={cy} r={5} fill={C.electron} />
          </g>
        ))}
        <Label x={480} y={300} size={13} color={C.dim}>
          nucleus · radiating lamellae
        </Label>
        <Label x={480} y={318} size={13} color={C.dim}>
          amorphous chains between
        </Label>
        <Chip x={300} y={425} text="many small spherulites → tougher, clearer" color={C.lithium} w={380} />
      </Reveal>

      <Reveal show={is("tg-backbone")}>
        <Title y={40}>Tg: backbone flexibility and tacticity</Title>
        <Bars
          items={[
            { label: "PE", value: 0, color: C.lfp },
            { label: "PDMS", value: 2, color: C.lfp },
            { label: "PEO", value: 58, color: C.lfp },
            { label: "PPO (rings)", value: 208, color: C.hot },
            { label: "poly(p-xylylene)", value: 405, color: C.hot },
          ]}
          x={170}
          y={65}
          w={300}
          gap={36}
          max={405}
          show={is("tg-backbone")}
          format={(v) => `${v - 125 > 0 ? "" : "−"}${Math.abs(v - 125)} °C`}
        />
        <Table
          x={110}
          y={265}
          cols={[140, 120, 120]}
          rows={[
            ["PMMA", "tacticity", "Tg"],
            ["", "isotactic", "45 °C"],
            ["", "atactic", "105 °C"],
            ["", "syndiotactic", "115 °C"],
          ]}
          show={is("tg-backbone")}
          rowH={30}
        />
        <Label x={300} y={400} size={13} color={C.dim}>
          long flexible side chains: internal plasticiser → lower Tg
        </Label>
      </Reveal>

      <Reveal show={is("flory-fox")}>
        <Title y={40}>Flory–Fox: chain ends lower Tg</Title>
        <Axes box={fBox} xLabel="Mn →" yLabel="Tg" />
        <DrawPath d={fs.path(FF)} show={is("flory-fox")} color={C.lfp} width={3.5} />
        <line x1={fBox.x} x2={fBox.x + fBox.w} y1={fs.sy(100)} y2={fs.sy(100)} stroke={C.dim} strokeDasharray="5 5" />
        <Label x={fBox.x + fBox.w - 4} y={fs.sy(100) - 8} anchor="end" size={13} color={C.dim}>
          Tg,∞
        </Label>
        <Label x={300} y={335} size={15}>
          Tg = Tg,∞ − K / Mn
        </Label>
        <Label x={300} y={370} size={13} color={C.dim}>
          ends bring free volume · more ends (short or branched) → lower Tg
        </Label>
      </Reveal>

      <Reveal show={is("fox")}>
        <Title y={40}>Fox equation: one Tg for a random copolymer</Title>
        <Axes box={xBox} xLabel="weight fraction TMC →" yLabel="Tg (°C)" />
        <DrawPath d={xsc.path(FOX)} show={is("fox")} color={C.lithium} width={3.5} />
        <Label x={xsc.sx(0) + 10} y={xsc.sy(-60) + 18} anchor="start" size={12} color={C.dim}>
          PCL −60
        </Label>
        <Label x={xsc.sx(1) - 4} y={xsc.sy(-15) - 10} anchor="end" size={12} color={C.dim}>
          PTMC −15
        </Label>
        <Label x={300} y={330} size={15}>
          1/Tg = w₁/Tg,₁ + w₂/Tg,₂   (in kelvin)
        </Label>
        <Chip x={300} y={375} text="two Tg values → two phases (blocks, immiscible blend)" color={C.hot} w={440} />
      </Reveal>

      <Reveal show={is("plasticisers")}>
        <Title y={40}>Plasticisers: free volume between chains</Title>
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M60 ${90 + k * 26} q 30 -10 60 0 t 60 0 t 60 0`} fill="none" stroke={C.lfp} strokeWidth={3} />
        ))}
        <Label x={150} y={210} size={13} color={C.dim}>
          rigid PVC: chains packed
        </Label>
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M350 ${80 + k * 38} q 30 -10 60 0 t 60 0 t 60 0`} fill="none" stroke={C.lfp} strokeWidth={3} />
        ))}
        {[
          [380, 99],
          [450, 137],
          [510, 99],
          [400, 175],
          [490, 175],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={7} fill={C.electron} />
        ))}
        <Label x={440} y={225} size={13} color={C.dim}>
          + phthalate: Tg ↓, soft, flexible
        </Label>
        <Card x={30} y={250} w={260} h={170} show={is("plasticisers")} delay={0.3} title="But they leave" color={C.hot} lines={["not bonded → migrate out", "plastic turns brittle again", "endocrine disruptors"]} />
        <Card
          x={310}
          y={250}
          w={260}
          h={170}
          show={is("plasticisers")}
          delay={0.5}
          title="EU RoHS (2015/863)"
          color={C.accent}
          lines={["DEHP, BBP, DBP, DIBP", "max 0.1 wt %", "+ Pb, Hg, Cd, Cr(VI),", "PBB, PBDE"]}
        />
      </Reveal>

      <Reveal show={is("crystallinity")}>
        <Title y={40}>Crystallinity from DSC</Title>
        <Axes box={dBox} xLabel="T (°C) →" yLabel="heat flow (endo ↑)" />
        <DrawPath d={ds.path(TRACE)} show={is("crystallinity")} color={C.lfp} width={3} />
        <path
          d={ds.path(TRACE.filter(([t]) => t > 44 && t < 72)) + "Z"}
          fill={C.lfp}
          opacity={0.25}
        />
        <Label x={ds.sx(58) + 30} y={ds.sy(1.1)} anchor="start" size={13} color={C.lfp}>
          ΔHm = 70 J/g
        </Label>
        <Label x={ds.sx(-60)} y={ds.sy(0.2) - 14} size={12} color={C.dim}>
          Tg
        </Label>
        <Label x={300} y={320} size={16}>
          Xc = (ΔHm − ΔHcc) / ΔHm⁰
        </Label>
        <Chip x={300} y={365} text="PCL: ΔHm⁰ ≈ 139 J/g → Xc ≈ 70/139 ≈ 50 %" color={C.lithium} w={400} />
        <Label x={300} y={405} size={13} color={C.dim}>
          subtract cold crystallisation: those crystals formed during the scan
        </Label>
      </Reveal>

      <Reveal show={is("crystal-factors")}>
        <Title y={40}>What sets crystallinity and Tm?</Title>
        <Table
          x={30}
          y={70}
          cols={[180, 360]}
          rows={[
            ["factor", "effect"],
            ["regularity", "comonomer breaks order: Xc, Tm ↓ → amorphous"],
            ["molar mass", "Tm rises with M, then levels off"],
            ["interactions", "H-bonds (nylon), flat rings (PET): Tm ↑"],
            ["cooling rate", "fast quench → less crystalline"],
          ]}
          show={is("crystal-factors")}
          rowH={38}
        />
        <Card x={30} y={290} w={260} h={130} show={is("crystal-factors")} delay={0.5} title="More crystalline" color={C.lfp} lines={["stiffer, stronger", "better barrier", "higher solvent resistance"]} />
        <Card x={310} y={290} w={260} h={130} show={is("crystal-factors")} delay={0.7} title="But" color={C.hot} lines={["less tough", "hazy, not transparent", "fibre drawing aligns chains"]} />
      </Reveal>
    </g>
  );
}
