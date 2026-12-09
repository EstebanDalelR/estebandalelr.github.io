"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Bars, Card, Table, Title } from "../blocks";
import ThermalMore from "./ThermalMore";

/* log E vs T, T in °C, logE in log10(Pa). */
const mBox = { x: 80, y: 70, w: 440, h: 250 };
const ms = makeScale(mBox, [-100, 200], [3.4, 9.8]);

/** Smooth step from a to b centred at t0 with width w. */
const step = (t: number, t0: number, w: number) => 1 / (1 + Math.exp(-(t - t0) / w));
const curve = (f: (t: number) => number, from = -100, to = 200): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const t = from + ((to - from) * i) / 120;
    return [t, f(t)];
  });

const amorphous = (tg: number, flow: number) => (t: number) => 9.3 - 3 * step(t, tg, 5) - 2.5 * step(t, flow, 8);
const semi = (tg: number, tm: number) => (t: number) => 9.3 - 1.1 * step(t, tg, 5) - 3.4 * step(t, tm, 3);
const xlinked = (tg: number) => (t: number) => 9.3 - 2.7 * step(t, tg, 5) + 0.002 * Math.max(0, t - tg);

/* DSC heating trace (endo up): Tg step, cold crystallisation (down), melting (up). */
const dBox = { x: 70, y: 90, w: 460, h: 200 };
const ds = makeScale(dBox, [-20, 180], [-1.4, 1.6]);
const gauss = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
const dsc = (cold: number, melt: number, tgStep: number) => (t: number) =>
  0.1 * t * 0.004 + tgStep * step(t, 10, 2) - cold * gauss(t, 50, 6) + melt * gauss(t, 135, 7);

function Tick({ t, label, color }: { t: number; label: string; color: string }) {
  return (
    <g>
      <line x1={ms.sx(t)} x2={ms.sx(t)} y1={mBox.y + mBox.h} y2={mBox.y + 10} stroke={color} strokeDasharray="4 4" strokeWidth={1.5} />
      <Label x={ms.sx(t)} y={mBox.y + mBox.h + 18} size={12} weight={700} color={color}>
        {label}
      </Label>
    </g>
  );
}

function ModAxes() {
  return (
    <g>
      <Axes box={mBox} xLabel="temperature →" yLabel="log E" xLabelDy={40} />
      <Label x={mBox.x - 8} y={ms.sy(9.3) + 4} anchor="end" size={11} color={C.dim}>
        GPa
      </Label>
      <Label x={mBox.x - 8} y={ms.sy(6.3) + 4} anchor="end" size={11} color={C.dim}>
        MPa
      </Label>
      <line x1={ms.sx(20)} x2={ms.sx(20)} y1={mBox.y + mBox.h} y2={mBox.y} stroke={C.lithium} strokeOpacity={0.4} strokeWidth={8} />
      <Label x={ms.sx(20)} y={mBox.y - 2} size={11} color={C.lithium}>
        room T
      </Label>
    </g>
  );
}

export default function ThermalVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Thermal behaviour of polymers">
      <Reveal show={is("lamellae")}>
        <Title y={40}>Crystalline lamellae in an amorphous sea</Title>
        <rect x={60} y={70} width={480} height={250} rx={16} fill="#111a2c" stroke={C.grid} />
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect x={110 + k * 150} y={95} width={70} height={200} rx={6} fill={C.lfp} opacity={0.12} stroke={C.lfp} />
            {Array.from({ length: 8 }, (_, j) => (
              <path
                key={j}
                d={`M${118 + k * 150 + j * 7.5} 105 v 180 ${j < 7 ? `q 3.75 8 7.5 0` : ""}`}
                fill="none"
                stroke={C.lfp}
                strokeWidth={2}
              />
            ))}
          </g>
        ))}
        {[110, 170, 230, 280].map((y, i) => (
          <path key={y} d={`M65 ${y} q 15 ${i % 2 ? -20 : 20} 40 0 q 15 30 25 -5`} fill="none" stroke={C.hot} strokeWidth={2.5} />
        ))}
        {[130, 200, 260].map((y, i) => (
          <path key={y} d={`M180 ${y} q 30 ${i % 2 ? 30 : -30} 75 ${i % 2 ? -10 : 15}`} fill="none" stroke={C.electron} strokeWidth={2.5} />
        ))}
        {[150, 240].map((y, i) => (
          <path key={y} d={`M330 ${y} q 30 ${i % 2 ? -25 : 25} 75 5 M480 ${y} q 20 30 50 0`} fill="none" stroke={C.hot} strokeWidth={2.5} />
        ))}
        <Chip x={145} y={345} text="crystal lamella" color={C.lfp} w={130} />
        <Chip x={300} y={345} text="tie chain" color={C.electron} w={90} />
        <Chip x={455} y={345} text="amorphous: ends, kinks" color={C.hot} w={190} />
        <Label x={300} y={400} size={15} weight={700}>
          never 100 % crystalline → semi-crystalline
        </Label>
        <Label x={300} y={425} size={13} color={C.dim}>
          crystallinity depends on structure and processing
        </Label>
      </Reveal>

      <Reveal show={is("polyisoprene")}>
        <Title y={40}>Regular chains pack, kinked chains don’t</Title>
        <Card x={30} y={70} w={260} h={190} show={is("polyisoprene")} title="trans: gutta-percha" color={C.lfp} lines={["straight, regular chain", "packs → semi-crystalline", "hard, leathery at 20 °C"]} />
        <Card x={310} y={70} w={260} h={190} show={is("polyisoprene")} delay={0.2} title="cis: natural rubber" color={C.hot} lines={["kink at every C=C", "cannot pack → amorphous", "soft, rubbery at 20 °C"]} />
        <path d="M50 225 l 30 -14 l 30 14 l 30 -14 l 30 14 l 30 -14 l 30 14 l 30 -14" fill="none" stroke={C.lfp} strokeWidth={3.5} />
        <path d="M335 230 l 25 -18 l 25 5 l 10 22 l 25 -10 l 20 -20 l 25 8 l 5 25 l 30 -12" fill="none" stroke={C.hot} strokeWidth={3.5} />
        <Card
          x={60}
          y={290}
          w={480}
          h={135}
          show={is("polyisoprene")}
          delay={0.5}
          title="Plexiglas (PMMA), same logic"
          color={C.accent}
          lines={["atactic → no order → amorphous → transparent", "bulky –CH₃ and –COOCH₃ → stiff backbone", "Tg ≈ 105 °C → glassy, stiff and brittle at 20 °C"]}
          size={14}
        />
      </Reveal>

      <Reveal show={is("tg")}>
        <Title y={40}>Hinder backbone rotation → higher Tg</Title>
        <Bars
          items={[
            { label: "PDMS (–Si–O–)", value: 0, color: C.lithium, note: "−125 °C, flexible links" },
            { label: "polypropylene", value: 115, color: C.lfp, note: "−10 °C" },
            { label: "PVC (polar Cl)", value: 205, color: C.hot, note: "80 °C" },
            { label: "PMA", value: 135, color: C.lfp, note: "10 °C" },
            { label: "PMMA (+CH₃)", value: 230, color: C.hot, note: "105 °C" },
            { label: "polystyrene (ring)", value: 225, color: C.hot, note: "100 °C" },
            { label: "polycarbonate", value: 275, color: C.electron, note: "150 °C, rings in chain" },
          ]}
          x={190}
          y={70}
          w={260}
          gap={46}
          max={300}
          show={is("tg")}
          format={() => ""}
        />
        <Label x={300} y={410} size={13} color={C.dim}>
          raise Tg: bulky or rigid side groups, polar groups, rings in the backbone
        </Label>
        <Label x={300} y={430} size={13} color={C.dim}>
          lower Tg: flexible –O– or –Si–O– links, small side groups
        </Label>
      </Reveal>

      <Reveal show={is("modulus")}>
        <Title y={36}>Modulus vs temperature: amorphous</Title>
        <ModAxes />
        <DrawPath d={ms.path(curve(amorphous(40, 130)))} show={is("modulus")} color={C.accent} width={3.5} />
        <Tick t={40} label="Tg" color={C.electron} />
        <motion.g initial={false} animate={{ opacity: is("modulus") ? 1 : 0 }} transition={{ delay: is("modulus") ? 1 : 0 }}>
          <Label x={ms.sx(-40)} y={ms.sy(9.3) - 10} size={13} weight={700}>
            glassy
          </Label>
          <Label x={ms.sx(85)} y={ms.sy(6.3) - 10} size={13} weight={700}>
            rubbery plateau
          </Label>
          <Label x={ms.sx(178)} y={ms.sy(5.4)} size={13} weight={700}>
            flow
          </Label>
          <Label x={ms.sx(40) + 8} y={ms.sy(7.8)} anchor="start" size={12} color={C.dim}>
            ≈ 1000× drop
          </Label>
        </motion.g>
        <Label x={300} y={420} size={13} color={C.dim}>
          entanglements make the plateau; longer chains → longer plateau
        </Label>
      </Reveal>

      <Reveal show={is("modulus-semi")}>
        <Title y={36}>Semi-crystalline and crosslinked</Title>
        <ModAxes />
        <DrawPath d={ms.path(curve(amorphous(40, 130)))} show={is("modulus-semi")} color={C.dim} width={2} dash="5 5" />
        <DrawPath d={ms.path(curve(semi(40, 150)))} show={is("modulus-semi")} color={C.lfp} width={3.5} delay={0.2} />
        <DrawPath d={ms.path(curve(xlinked(40)))} show={is("modulus-semi")} color={C.hot} width={3.5} delay={0.5} />
        <Tick t={40} label="Tg" color={C.electron} />
        <Tick t={150} label="Tm" color={C.lfp} />
        <motion.g initial={false} animate={{ opacity: is("modulus-semi") ? 1 : 0 }} transition={{ delay: is("modulus-semi") ? 1.2 : 0 }}>
          <Label x={ms.sx(95)} y={ms.sy(8.2) - 8} size={13} weight={700} color={C.lfp}>
            leathery, until Tm
          </Label>
          <Label x={ms.sx(110)} y={ms.sy(6.8) - 10} size={13} weight={700} color={C.hot}>
            crosslinked: no flow
          </Label>
          <Label x={ms.sx(100)} y={ms.sy(5.0)} size={12} color={C.dim}>
            amorphous
          </Label>
        </motion.g>
        <Label x={300} y={420} size={13} color={C.dim}>
          more crosslinks → higher plateau; heated far enough it decomposes
        </Label>
      </Reveal>

      <Reveal show={is("three-polymers")}>
        <Title y={36}>2023 exam: three polymers at room temperature</Title>
        <ModAxes />
        <DrawPath d={ms.path(curve(semi(-60, 60)))} show={is("three-polymers")} color={C.lfp} width={3.5} />
        <DrawPath d={ms.path(curve(amorphous(-15, 90)))} show={is("three-polymers")} color={C.electron} width={3.5} delay={0.3} />
        <DrawPath d={ms.path(curve(amorphous(105, 175)))} show={is("three-polymers")} color={C.hot} width={3.5} delay={0.6} />
        <motion.g initial={false} animate={{ opacity: is("three-polymers") ? 1 : 0 }} transition={{ delay: is("three-polymers") ? 1.2 : 0 }}>
          <Label x={ms.sx(-55)} y={ms.sy(7.6)} anchor="start" size={12} weight={700} color={C.lfp}>
            PCL
          </Label>
          <Label x={ms.sx(55)} y={ms.sy(6.4) - 6} size={12} weight={700} color={C.electron}>
            PTMC
          </Label>
          <Label x={ms.sx(140)} y={ms.sy(9.3) - 8} size={12} weight={700} color={C.hot}>
            PMMA
          </Label>
        </motion.g>
        <Table
          x={30}
          y={350}
          cols={[90, 140, 310]}
          rows={[
            ["", "at 20 °C", "verdict"],
            ["PCL", "Tg < 20 < Tm", "tough, leathery: light loads"],
            ["PTMC", "above Tg, amorphous", "rubbery, but creeps: no load"],
            ["PMMA", "below Tg", "stiff glass: load-bearing"],
          ]}
          rowH={24}
          size={12}
          show={is("three-polymers")}
        />
      </Reveal>

      <Reveal show={is("dsc")}>
        <Title y={40}>Reading a DSC heating curve</Title>
        <Axes box={dBox} xLabel="temperature" yLabel="heat flow (endo ↑)" />
        <DrawPath d={ds.path(curve(dsc(1.1, 1.2, 0.35), -20, 180))} show={is("dsc")} color={C.accent} width={3} dur={1.6} />
        <motion.g initial={false} animate={{ opacity: is("dsc") ? 1 : 0 }} transition={{ delay: is("dsc") ? 1.4 : 0 }}>
          <Label x={ds.sx(10)} y={ds.sy(0.75)} size={13} weight={700} color={C.electron}>
            Tg: step (Cp ↑)
          </Label>
          <Label x={ds.sx(50)} y={ds.sy(-1.15)} size={13} weight={700} color={C.lfp}>
            cold crystallisation (exo)
          </Label>
          <Label x={ds.sx(118)} y={ds.sy(1.1)} anchor="end" size={13} weight={700} color={C.hot}>
            melting, Tm (endo)
          </Label>
        </motion.g>
        <Card
          x={70}
          y={320}
          w={460}
          h={105}
          show={is("dsc")}
          delay={0.8}
          title="Small Tg step?"
          color={C.electron}
          lines={["highly crystalline sample: only the amorphous fraction", "goes through the glass transition"]}
          size={14}
        />
      </Reveal>

      <Reveal show={is("cooling")}>
        <Title y={40}>Quenched vs slowly cooled</Title>
        <Axes box={dBox} xLabel="temperature (heating)" yLabel="heat flow (endo ↑)" />
        <DrawPath d={ds.path(curve(dsc(1.1, 1.2, 0.35), -20, 180))} show={is("cooling")} color={C.hot} width={3} dur={1.4} />
        <DrawPath d={ds.path(curve((t) => dsc(0.25, 1.2, 0.18)(t) - 0.6, -20, 180))} show={is("cooling")} color={C.lfp} width={3} dur={1.4} delay={0.4} />
        <motion.g initial={false} animate={{ opacity: is("cooling") ? 1 : 0 }} transition={{ delay: is("cooling") ? 1.4 : 0 }}>
          <Label x={ds.sx(85)} y={ds.sy(1.35)} anchor="end" size={13} weight={700} color={C.hot}>
            quenched: big cold-cryst. peak
          </Label>
          <Label x={ds.sx(85)} y={ds.sy(-1.3)} anchor="start" size={13} weight={700} color={C.lfp}>
            slow-cooled: crystallised already
          </Label>
        </motion.g>
        <Chip x={300} y={335} text="slow cooling: crystallisation exotherm appears in the cooling scan" color={C.lfp} w={470} />
        <Card
          x={80}
          y={360}
          w={440}
          h={70}
          show={is("cooling")}
          delay={0.8}
          title="Hard to dissolve"
          color={C.hot}
          lines={["crystals must melt first: ΔH_mix less favourable"]}
        />
      </Reveal>

      <Reveal show={is("pet")}>
        <Title y={40}>Is this PET bottle amorphous?</Title>
        <Table
          x={30}
          y={70}
          cols={[140, 190, 210]}
          rows={[
            ["Test", "amorphous", "semi-crystalline"],
            ["look", "clear", "hazy / white"],
            ["DSC", "cold-cryst. peak", "melting only"],
            ["density", "lower (1.33)", "higher (1.39+)"],
            ["XRD", "broad halo", "sharp peaks"],
          ]}
          show={is("pet")}
          rowH={36}
          size={14}
        />
        <Card
          x={30}
          y={265}
          w={260}
          h={160}
          show={is("pet")}
          delay={0.5}
          title="Keep it amorphous"
          color={C.lfp}
          lines={["quench the melt fast", "below Tg ≈ 75 °C", "PET crystallises slowly:", "chains freeze first"]}
          size={14}
        />
        <Card
          x={310}
          y={265}
          w={260}
          h={160}
          show={is("pet")}
          delay={0.7}
          title="Make it crystallise"
          color={C.hot}
          lines={["cool slowly", "or anneal between", "Tg and Tm (≈ 250 °C)", "chains have time to pack"]}
          size={14}
        />
      </Reveal>
      <ThermalMore visual={visual} />
    </Stage>
  );
}
