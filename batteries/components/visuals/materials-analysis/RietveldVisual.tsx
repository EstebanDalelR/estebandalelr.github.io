"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Bars, Card, Table, Title } from "../blocks";

/** Diffraction lecture 2: XRF, scattering factors, Rietveld refinement and neutron diffraction. */

const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

/* Scattering factor vs sin θ / λ for X-rays (falls) and neutrons (flat). */
const fBox = { x: 80, y: 80, w: 220, h: 170 };
const fs = makeScale(fBox, [0, 1], [0, 30]);
const fx = (z: number): [number, number][] => Array.from({ length: 41 }, (_, i) => [i / 40, z * Math.exp(-2.2 * (i / 40) ** 2)]);

/* Rietveld plot: observed, calculated, difference. */
const rBox = { x: 70, y: 70, w: 460, h: 170 };
const rs = makeScale(rBox, [10, 70], [-25, 110]);
const PEAKS = [
  [18.7, 60],
  [36.6, 35],
  [38.3, 22],
  [44.4, 100],
  [48.6, 18],
  [58.7, 14],
  [64.5, 30],
];
const calc = (t: number) => 5 + PEAKS.reduce((s, [c, h]) => s + h * g(t, c, 0.3), 0);
const CALC: [number, number][] = Array.from({ length: 601 }, (_, i) => {
  const t = 10 + (i / 600) * 60;
  return [t, calc(t)];
});
const OBS: [number, number][] = CALC.map(([t, y], i) => [t, y * (1 + 0.04 * Math.sin(i * 1.7)) + 0.6 * Math.sin(i * 3.1)]);
const DIFF: [number, number][] = CALC.map(([t, y], i) => [t, -15 + (OBS[i][1] - y) * 0.8]);

export default function RietveldVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Intensities, Rietveld refinement and neutrons">
      <Reveal show={is("xrf")}>
        <Title y={40}>XRD vs XRF</Title>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={300} cy={150} r={25 + k * 25} fill="none" stroke={C.grid} strokeWidth={2} />
        ))}
        <circle cx={300} cy={150} r={10} fill={C.zinc} />
        <line x1={120} y1={150} x2={270} y2={150} stroke={C.copper} strokeWidth={3} markerEnd="url(#arrow)" />
        <Label x={160} y={140} size={12} color={C.copper}>
          X-ray in
        </Label>
        <line x1={330} y1={140} x2={460} y2={80} stroke={C.lfp} strokeWidth={3} markerEnd="url(#arrow)" />
        <Label x={480} y={80} anchor="start" size={12} color={C.lfp}>
          same λ: XRD
        </Label>
        <path d="M330 160 q 20 -6 30 4 t 30 4 t 30 4 t 30 4" fill="none" stroke={C.hot} strokeWidth={3} markerEnd="url(#arrow)" />
        <Label x={480} y={185} anchor="start" size={12} color={C.hot}>
          new λ: XRF
        </Label>
        <Table
          x={40}
          y={250}
          cols={[140, 190, 190]}
          rows={[
            ["", "XRD", "XRF"],
            ["out vs in", "same wavelength", "different wavelength"],
            ["measured", "position, intensity", "wavelengths"],
            ["tells you", "crystal structure", "elements (Moseley)"],
          ]}
          show={is("xrf")}
          rowH={36}
        />
        <Label x={300} y={410} size={12} color={C.dim}>
          in diffraction, fluorescence only raises the background
        </Label>
      </Reveal>

      <Reveal show={is("scattering")}>
        <Title y={40}>What sets peak intensity</Title>
        <Axes box={fBox} xLabel="sin θ / λ →" yLabel="f" />
        {[
          [26, C.hot],
          [16, C.electron],
          [8, C.lfp],
        ].map(([z, c], i) => (
          <DrawPath key={i} d={fs.path(fx(z as number))} show={is("scattering")} color={c as string} width={3} delay={i * 0.2} />
        ))}
        <Label x={fBox.x + 30} y={fs.sy(26) - 6} anchor="start" size={12} color={C.hot}>
          Fe (Z = 26)
        </Label>
        <Label x={fBox.x + 30} y={fs.sy(16) - 6} anchor="start" size={12} color={C.electron}>
          S
        </Label>
        <Label x={fBox.x + 30} y={fs.sy(8) - 6} anchor="start" size={12} color={C.lfp}>
          O
        </Label>
        <Label x={440} y={95} size={15}>
          F = Σ fⱼ e^(iφⱼ)
        </Label>
        <Label x={440} y={125} size={15}>
          I ∝ |F|²
        </Label>
        <Card x={340} y={150} w={230} h={130} show={is("scattering")} delay={0.4} title="Also" color={C.accent} lines={["multiplicity (6 × {100})", "thermal vibration (B)", "absorption e^(−μx)"]} />
        <Label x={300} y={330} size={13} color={C.dim}>
          more electrons → stronger · spread-out cloud → falls with angle
        </Label>
      </Reveal>

      <Reveal show={is("rietveld")}>
        <Title y={40}>The Rietveld plot</Title>
        <Axes box={rBox} xLabel="2θ (°) →" yLabel="I" />
        <DrawPath d={rs.path(OBS)} show={is("rietveld")} color={C.hot} width={2} dur={1.4} />
        <DrawPath d={rs.path(CALC)} show={is("rietveld")} color={C.ink} width={1.3} delay={0.5} dur={1.4} />
        <DrawPath d={rs.path(DIFF)} show={is("rietveld")} color={C.lfp} width={1.5} delay={1} dur={1.4} />
        {PEAKS.map(([c]) => (
          <line key={c} x1={rs.sx(c)} x2={rs.sx(c)} y1={rs.sy(-4)} y2={rs.sy(-8)} stroke={C.lithium} strokeWidth={2} />
        ))}
        {[
          ["observed", C.hot],
          ["calculated", C.ink],
          ["difference", C.lfp],
          ["reflections", C.lithium],
        ].map(([t, c], i) => (
          <Chip key={t} x={105 + i * 130} y={292} text={t} color={c} w={115} />
        ))}
        <Card
          x={40}
          y={318}
          w={520}
          h={110}
          show={is("rietveld")}
          delay={0.6}
          title="Model → calculate → compare → refine → repeat"
          color={C.accent}
          lines={["start from a CIF; positions from the cell, intensities from atoms", "minimise M = Σ wᵢ (Y_obs − Y_calc)² · Rietveld, 1969"]}
        />
      </Reveal>

      <Reveal show={is("fit")}>
        <Title y={40}>What you refine, and how good it is</Title>
        <Card x={30} y={65} w={265} h={170} show={is("fit")} title="Global" color={C.lfp} lines={["background", "zero point", "absorption", "peak asymmetry"]} />
        <Card x={305} y={65} w={265} h={170} show={is("fit")} delay={0.2} title="Per phase" color={C.lithium} lines={["scale (→ phase fraction)", "unit cell, peak widths", "atom positions, occupancies", "ADPs, preferred orientation"]} />
        <Table
          x={60}
          y={255}
          cols={[140, 340]}
          rows={[
            ["Rwp", "weighted profile: stresses strong peaks"],
            ["Rexp", "best possible for this data"],
            ["RBragg", "fit of one phase’s structure"],
            ["χ²", "(Rwp / Rexp)² → ideally ≈ 1"],
          ]}
          show={is("fit")}
          rowH={36}
        />
        <Label x={300} y={418} size={12} color={C.dim}>
          GSAS, TOPAS, FullProf · always look at the difference curve too
        </Label>
      </Reveal>

      <Reveal show={is("neutrons")}>
        <Title y={40}>Neutrons see nuclei</Title>
        <Bars
          items={[
            { label: "H (X-ray)", value: 1, color: C.hot },
            { label: "Li (X-ray)", value: 3, color: C.hot },
            { label: "Co (X-ray)", value: 27, color: C.hot },
            { label: "Li (neutron)", value: 19, color: C.lfp },
            { label: "Co (neutron)", value: 25, color: C.lfp },
          ]}
          x={170}
          y={65}
          w={300}
          gap={36}
          max={27}
          show={is("neutrons")}
          format={(v) => (v === 19 ? "|b| 1.9 fm" : v === 25 ? "|b| 2.5 fm" : `${v} e⁻`)}
        />
        <Label x={300} y={262} size={12} color={C.dim}>
          X-rays scale with electrons · neutron |b| has no trend with Z
        </Label>
        <Card x={30} y={285} w={265} h={140} show={is("neutrons")} delay={0.5} title="So neutrons" color={C.lfp} lines={["find Li and H", "tell neighbours, isotopes apart", "no fall-off at high angle"]} />
        <Card x={305} y={285} w={265} h={140} show={is("neutrons")} delay={0.7} title="For batteries" color={C.lithium} lines={["lithium sites in cathodes", "that X-rays barely see", "(complementary to XRD)"]} />
      </Reveal>

      <Reveal show={is("magnetic")}>
        <Title y={40}>Magnetic order and the cost of neutrons</Title>
        {Array.from({ length: 16 }, (_, k) => {
          const i = k % 4;
          const j = Math.floor(k / 4);
          const up = (i + j) % 2 === 0;
          const x = 100 + i * 50;
          const y = 100 + j * 50;
          return (
            <motion.g key={k} initial={false} animate={{ opacity: is("magnetic") ? 1 : 0 }} transition={{ delay: is("magnetic") ? 0.2 + k * 0.04 : 0 }}>
              <circle cx={x} cy={y} r={10} fill={C.anion} opacity={0.5} />
              <line x1={x} x2={x} y1={up ? y + 14 : y - 14} y2={up ? y - 14 : y + 14} stroke={C.electron} strokeWidth={3} markerEnd="url(#arrow-e)" />
            </motion.g>
          );
        })}
        <rect x={75} y={75} width={100} height={100} fill="none" stroke={C.lithium} strokeWidth={2} strokeDasharray="6 4" />
        <Label x={175} y={300} size={12} color={C.lithium}>
          MnO, low T: magnetic cell 2a (8× volume)
        </Label>
        <Table
          x={330}
          y={70}
          cols={[110, 130]}
          rows={[
            ["", "neutrons"],
            ["pros", "light atoms"],
            ["", "magnetism"],
            ["", "isotopes"],
            ["cons", "few facilities"],
            ["", "weak beam"],
            ["", "big samples, slow"],
          ]}
          show={is("magnetic")}
          rowH={32}
          size={12}
        />
        <Chip x={300} y={350} text="national facilities: ESS (Lund), ILL, ISIS" color={C.accent} w={380} />
      </Reveal>
    </Stage>
  );
}
