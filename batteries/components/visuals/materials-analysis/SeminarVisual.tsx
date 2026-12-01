"use client";

import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Card, Title } from "../blocks";

/** Thermal and thermomechanical analysis seminar problems. */

const step = (t: number, t0: number, w: number) => 1 / (1 + Math.exp(-(t - t0) / w));
const g = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
const range = (a: number, b: number, n = 120) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/* Ammonium perchlorate: TGA (top) and DSC (bottom), T in °C. */
const tBox = { x: 80, y: 70, w: 420, h: 110 };
const ts = makeScale(tBox, [150, 500], [0, 105]);
const dBox = { x: 80, y: 205, w: 420, h: 110 };
const dsc = makeScale(dBox, [150, 500], [-1.2, 1.4]);
const AP_TGA = range(150, 500).map((t): [number, number] => [t, 100 - 30 * step(t, 300, 8) - 70 * step(t, 430, 8)]);
const AP_DSC = range(150, 500).map((t): [number, number] => [t, -0.8 * g(t, 243, 4) + 0.5 * g(t, 300, 10) + 1.1 * g(t, 430, 10)]);
const AP_CAT = range(150, 500).map((t): [number, number] => [t, -0.8 * g(t, 243, 4) + 1.3 * g(t, 330, 8)]);

/* Electrolyte in three containers: mass vs T. */
const eBox = { x: 80, y: 75, w: 420, h: 170 };
const es = makeScale(eBox, [25, 350], [0, 105]);
const OPEN = range(25, 350).map((t): [number, number] => [t, 100 - 85 * step(t, 90, 12) - 15 * step(t, 200, 15)]);
const PIN = range(25, 350).map((t): [number, number] => [t, 100 - 85 * step(t, 160, 14) - 15 * step(t, 240, 15)]);
const SEALED = range(25, 350).map((t): [number, number] => [t, 99.5 + 0.4 * Math.sin(t / 15)]);

/* Rheology: log G', G'' vs log frequency. */
const rBox = { x: 70, y: 80, w: 220, h: 170 };
const rs = makeScale(rBox, [-1, 2], [0, 5]);
const r2Box = { x: 340, y: 80, w: 220, h: 170 };
const r2 = makeScale(r2Box, [-1, 2], [0, 5]);
const line = (a: number, b: number): [number, number][] => [
  [-1, a],
  [2, a + 3 * b],
];

/* Block copolymer: log G' and G'' vs T from 25 to 60 °C. */
const bBox = { x: 90, y: 80, w: 420, h: 190 };
const bs = makeScale(bBox, [25, 65], [1, 8]);
const GP = range(25, 65).map((t): [number, number] => [t, 7.2 - 4.5 * step(t, 52, 1.5)]);
const GPP = range(25, 65).map((t): [number, number] => [t, 6.2 - 3.0 * step(t, 52, 1.5)]);

export default function SeminarVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Thermal analysis seminar">
      <Reveal show={is("perchlorate")}>
        <Title y={36}>Ammonium perchlorate: TGA and DSC</Title>
        <Axes box={tBox} xLabel="" yLabel="mass %" />
        <DrawPath d={ts.path(AP_TGA)} show={is("perchlorate")} color={C.lfp} width={3} />
        <Axes box={dBox} xLabel="T (°C) →" yLabel="heat flow (exo ↑)" />
        <DrawPath d={dsc.path(AP_DSC)} show={is("perchlorate")} color={C.hot} width={3} delay={0.3} />
        <DrawPath d={dsc.path(AP_CAT)} show={is("perchlorate")} color={C.lithium} width={2.5} delay={0.8} dash="6 4" />
        <line x1={ts.sx(243)} x2={ts.sx(243)} y1={tBox.y} y2={dBox.y + dBox.h} stroke={C.electron} strokeDasharray="4 4" />
        <Label x={ts.sx(243) + 6} y={dsc.sy(-0.8) + 4} anchor="start" size={12} color={C.electron}>
          ~240 °C endo, no mass loss
        </Label>
        <Label x={dsc.sx(345)} y={dsc.sy(1.3)} size={12} color={C.lithium}>
          + Cu–Cr–O catalyst
        </Label>
        <Card x={30} y={345} w={265} h={85} show={is("perchlorate")} delay={0.4} title="First peak" color={C.electron} lines={["orthorhombic → cubic", "solid-state phase transition"]} />
        <Card x={305} y={345} w={265} h={85} show={is("perchlorate")} delay={0.6} title="Catalyst" color={C.lithium} lines={["decomposes lower T, sharper", "one larger exotherm"]} />
      </Reveal>

      <Reveal show={is("crucibles")}>
        <Title y={40}>Electrolyte TGA: the container decides</Title>
        <Axes box={eBox} xLabel="T (°C) →" yLabel="mass %" />
        <DrawPath d={es.path(OPEN)} show={is("crucibles")} color={C.hot} width={3} />
        <DrawPath d={es.path(PIN)} show={is("crucibles")} color={C.electron} width={3} delay={0.3} />
        <DrawPath d={es.path(SEALED)} show={is("crucibles")} color={C.lithium} width={3} delay={0.6} />
        <Label x={es.sx(70)} y={es.sy(30)} size={12} weight={700} color={C.hot}>
          open pan
        </Label>
        <Label x={es.sx(215)} y={es.sy(45)} size={12} weight={700} color={C.electron}>
          partly closed
        </Label>
        <Label x={es.sx(260)} y={es.sy(100) - 10} size={12} weight={700} color={C.lithium}>
          sealed high-pressure steel
        </Label>
        <Card x={30} y={290} w={265} h={140} show={is("crucibles")} delay={0.5} title="TGA" color={C.hot} lines={["mass loss = evaporation of", "DMC / EC: set by the pan", "sealed: flat; wiggles are", "artefacts (buoyancy)"]} />
        <Card x={305} y={290} w={265} h={140} show={is("crucibles")} delay={0.7} title="DSC" color={C.lithium} lines={["open pans: endo (evaporation)", "sealed: liquid stays →", "LiPF₆ + solvents react", "→ exothermic peak"]} />
      </Reveal>

      <Reveal show={is("slurry")}>
        <Title y={40}>Slurry rheology: elastic or viscous?</Title>
        <Axes box={rBox} xLabel="log ω →" yLabel="log G" />
        <DrawPath d={rs.path(line(3.3, 0.08))} show={is("slurry")} color={C.lfp} width={3} />
        <DrawPath d={rs.path(line(2.3, 0.12))} show={is("slurry")} color={C.hot} width={3} delay={0.2} />
        <Label x={180} y={302} size={13} weight={700}>
          G′ &gt; G″: elastic, gel
        </Label>
        <Axes box={r2Box} xLabel="log ω →" yLabel="log G" />
        <DrawPath d={r2.path(line(0.8, 0.7))} show={is("slurry")} color={C.lfp} width={3} delay={0.4} />
        <DrawPath d={r2.path(line(2.0, 0.45))} show={is("slurry")} color={C.hot} width={3} delay={0.6} />
        <Label x={450} y={302} size={13} weight={700}>
          G″ &gt; G′: viscous, flows
        </Label>
        <Chip x={200} y={332} text="G′ storage" color={C.lfp} w={120} />
        <Chip x={400} y={332} text="G″ loss" color={C.hot} w={120} />
        <Card x={60} y={355} w={480} h={75} show={is("slurry")} delay={0.6} title="Small Si particles: more surface → network" color={C.accent} lines={["coating: flow under the blade, no settling afterwards"]} />
      </Reveal>

      <Reveal show={is("block-copolymer")}>
        <Title y={40}>Block copolymer electrolyte, 25 → 60 °C</Title>
        <Axes box={bBox} xLabel="T (°C) →" yLabel="log G" />
        <DrawPath d={bs.path(GP)} show={is("block-copolymer")} color={C.lfp} width={3.5} />
        <DrawPath d={bs.path(GPP)} show={is("block-copolymer")} color={C.hot} width={3.5} delay={0.3} />
        <Label x={bs.sx(32)} y={bs.sy(7.2) - 8} size={13} weight={700} color={C.lfp}>
          G′
        </Label>
        <Label x={bs.sx(32)} y={bs.sy(6.2) + 18} size={13} weight={700} color={C.hot}>
          G″
        </Label>
        <Label x={bs.sx(58)} y={bs.sy(3.5)} size={12} color={C.dim}>
          G″ &gt; G′
        </Label>
        <line x1={bs.sx(52)} x2={bs.sx(52)} y1={bBox.y} y2={bBox.y + bBox.h} stroke={C.electron} strokeDasharray="4 4" />
        <Label x={bs.sx(52)} y={bBox.y - 6} size={12} color={C.electron}>
          crystalline block melts
        </Label>
        <Card x={30} y={310} w={265} h={120} show={is("block-copolymer")} delay={0.5} title="25 °C: solid" color={C.lfp} lines={["crystals hold it", "G′ high, above G″"]} />
        <Card x={305} y={310} w={265} h={120} show={is("block-copolymer")} delay={0.7} title="60 °C: viscous liquid" color={C.hot} lines={["G′ drops by orders,", "tan δ ↑: ions move faster,", "but no mechanical support"]} />
      </Reveal>
    </Stage>
  );
}
