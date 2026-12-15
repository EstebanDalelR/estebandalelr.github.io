"use client";

import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Card, Title } from "../blocks";

/** Vibrational spectroscopy lecture (part 2): functional group/fingerprint regions, DEC solvation and operando ATR-FTIR of LiBOB. */

const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

/* Step 1: Ethanol (O-H broad) + Acetone (C=O sharp) transmittance curves (4000 -> 400 cm^-1). */
const rBox = { x: 60, y: 78, w: 480, h: 165 };
const rs = makeScale(rBox, [4000, 400], [0, 105]);
const ETHANOL: [number, number][] = Array.from({ length: 361 }, (_, i) => {
  const w = 4000 - i * 10;
  const dip = 66 * g(w, 3360, 170) + 46 * g(w, 2940, 65) + 32 * g(w, 1380, 45) + 64 * g(w, 1050, 50) + 28 * g(w, 880, 40);
  return [w, Math.max(8, 94 - dip)];
});
const ACETONE: [number, number][] = Array.from({ length: 361 }, (_, i) => {
  const w = 4000 - i * 10;
  const dip = 26 * g(w, 2990, 55) + 78 * g(w, 1715, 32) + 48 * g(w, 1365, 45) + 52 * g(w, 1220, 40) + 22 * g(w, 530, 35);
  return [w, Math.max(8, 94 - dip)];
});

/* Step 2: LiPF6 in DEC solvation (C=O shifts down, O-C-O shifts up). */
const coBox = { x: 55, y: 80, w: 215, h: 155 };
const cos = makeScale(coBox, [1820, 1660], [0, 1.15]);
const ocoBox = { x: 335, y: 80, w: 215, h: 155 };
const ocos = makeScale(ocoBox, [1360, 1200], [0, 1.15]);

const decCO = (conc: number): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const w = 1820 - (i / 120) * 160;
    const free = (1 - 0.55 * conc) * g(w, 1746, 11);
    const coord = 0.72 * conc * g(w, 1716, 13);
    return [w, 0.03 + free + coord];
  });
const decOCO = (conc: number): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const w = 1360 - (i / 120) * 160;
    const free = (1 - 0.55 * conc) * g(w, 1258, 12);
    const coord = 0.78 * conc * g(w, 1304, 13);
    return [w, 0.03 + free + coord];
  });

/* Step 4: DME vs DME + LiBOB spectral window (1880 -> 800 cm^-1). */
const wBox = { x: 318, y: 82, w: 250, h: 195 };
const ws = makeScale(wBox, [1880, 800], [0, 1.1]);
const DME_SPEC: [number, number][] = Array.from({ length: 217 }, (_, i) => {
  const w = 1880 - i * 5;
  const v = 0.25 * g(w, 1455, 22) + 0.18 * g(w, 1365, 18) + 0.34 * g(w, 1245, 20) + 0.88 * g(w, 1110, 32) + 0.42 * g(w, 1025, 20) + 0.36 * g(w, 855, 18);
  return [w, 0.03 + v];
});
const BOB_SPEC: [number, number][] = DME_SPEC.map(([w, y]) => [
  w,
  y + 0.68 * g(w, 1807, 10) + 0.52 * g(w, 1780, 10) + 0.24 * g(w, 1305, 16) + 0.22 * g(w, 1218, 16),
]);

/* Step 5: Difference spectrum A(E) - A(OCP) across 1850 -> 750 cm^-1. */
const dBox = { x: 65, y: 186, w: 485, h: 176 };
const ds = makeScale(dBox, [1850, 750], [-1.05, 1.15]);
const DIFF_SPEC: [number, number][] = Array.from({ length: 221 }, (_, i) => {
  const w = 1850 - i * 5;
  const bobDown = -0.88 * g(w, 1807, 11) - 0.62 * g(w, 1780, 11);
  const oxUp = 0.92 * g(w, 1664, 18) + 0.66 * g(w, 1326, 16) + 0.44 * g(w, 782, 14);
  const carbUp = 0.32 * g(w, 1490, 22);
  const unkUp = 0.38 * g(w, 1760, 10) + 0.3 * g(w, 1233, 14) + 0.24 * g(w, 1170, 14);
  return [w, bobDown + oxUp + carbUp + unkUp];
});

/* Step 6: Peak intensity vs potential (2.5 -> 0.5 V vs Li+/Li). */
const eBox = { x: 75, y: 74, w: 465, h: 172 };
const es = makeScale(eBox, [2.5, 0.5], [-0.014, 0.022]);
const sig = (e: number) => 1 / (1 + Math.exp((e - 1.52) / 0.14));
const BOB_V: [number, number][] = Array.from({ length: 81 }, (_, i) => {
  const e = 2.5 - (i / 80) * 2.0;
  return [e, e > 1.85 ? 0 : -0.011 * sig(e)];
});
const OX_V: [number, number][] = Array.from({ length: 81 }, (_, i) => {
  const e = 2.5 - (i / 80) * 2.0;
  return [e, e > 1.85 ? 0 : 0.019 * sig(e)];
});
const UNK_V: [number, number][] = Array.from({ length: 81 }, (_, i) => {
  const e = 2.5 - (i / 80) * 2.0;
  return [e, e > 1.85 ? 0 : 0.0085 * sig(e)];
});

export default function IrBatteriesVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="IR spectroscopy for batteries">
      <Reveal show={is("regions")}>
        <Title y={36}>Functional group &amp; fingerprint regions</Title>
        {/* Shaded region bands */}
        <rect x={rs.sx(3600)} y={rBox.y} width={rs.sx(1500) - rs.sx(3600)} height={rBox.h} fill={C.lfp} opacity={0.08} />
        <rect x={rs.sx(1500)} y={rBox.y} width={rs.sx(400) - rs.sx(1500)} height={rBox.h} fill={C.electron} opacity={0.09} />
        <line x1={rs.sx(1500)} x2={rs.sx(1500)} y1={rBox.y} y2={rBox.y + rBox.h} stroke={C.electron} strokeDasharray="4 3" />
        <Label x={(rs.sx(3600) + rs.sx(1500)) / 2} y={rBox.y + 16} size={11} weight={700} color={C.lfp}>
          functional group (3600–1200 cm⁻¹)
        </Label>
        <Label x={(rs.sx(1500) + rs.sx(400)) / 2} y={rBox.y + 16} size={11} weight={700} color={C.electron}>
          fingerprint (1500–400)
        </Label>

        <Axes box={rBox} xLabel="← wavenumber ν̃ (cm⁻¹)" yLabel="%T" xLabelDy={32} />
        <DrawPath d={rs.path(ETHANOL)} show={is("regions")} color={C.lfp} width={2.3} dur={1.4} />
        <DrawPath d={rs.path(ACETONE)} show={is("regions")} color={C.hot} width={2.3} delay={0.35} dur={1.4} />
        {[4000, 3000, 2000, 1500, 1000, 500].map((w) => (
          <Label key={w} x={rs.sx(w)} y={rBox.y + rBox.h + 15} size={10} color={C.dim}>
            {w}
          </Label>
        ))}
        <Label x={rs.sx(3360)} y={rs.sy(16)} size={11} weight={700} color={C.lfp}>
          broad O–H
        </Label>
        <Label x={rs.sx(1715)} y={rs.sy(10)} size={11} weight={700} color={C.hot}>
          sharp C=O
        </Label>

        <Card
          x={32}
          y={288}
          w={260}
          h={124}
          show={is("regions")}
          delay={0.4}
          title="Ethanol (C₂H₅OH)"
          color={C.lfp}
          lines={["broad O–H stretch: 3230–3500 cm⁻¹", "C–H stretch near 2940 cm⁻¹", "unique fingerprint below 1500 cm⁻¹"]}
        />
        <Card
          x={308}
          y={288}
          w={260}
          h={124}
          show={is("regions")}
          delay={0.55}
          title="Acetone ((CH₃)₂CO)"
          color={C.hot}
          lines={["sharp C=O stretch: 1700–1725 cm⁻¹", "CH₃ bending: 1215–1435 cm⁻¹", "skeletal fingerprint: 1500–400 cm⁻¹"]}
        />
      </Reveal>

      <Reveal show={is("solvation")}>
        <Title y={36}>Electrolyte solvation: LiPF₆ in DEC</Title>
        {/* Left plot: C=O stretch */}
        <Label x={coBox.x + coBox.w / 2} y={66} size={12} weight={700} color={C.accent}>
          C=O stretch (shifts down)
        </Label>
        <Axes box={coBox} xLabel="← ν̃ (cm⁻¹)" yLabel="A" xLabelDy={31} />
        <DrawPath d={cos.path(decCO(0))} show={is("solvation")} color={C.dim} width={2} />
        <DrawPath d={cos.path(decCO(0.55))} show={is("solvation")} color={C.lfp} width={2.2} delay={0.3} />
        <DrawPath d={cos.path(decCO(1))} show={is("solvation")} color={C.accent} width={2.6} delay={0.6} />
        <Label x={cos.sx(1760)} y={cos.sy(1.04)} size={10} color={C.dim}>
          free DEC
        </Label>
        <Label x={cos.sx(1702)} y={cos.sy(0.84)} size={10} weight={700} color={C.accent}>
          Li⁺···DEC
        </Label>
        {[1800, 1750, 1700].map((w) => (
          <Label key={w} x={cos.sx(w)} y={coBox.y + coBox.h + 14} size={10} color={C.dim}>
            {w}
          </Label>
        ))}

        {/* Right plot: O-C-O stretch */}
        <Label x={ocoBox.x + ocoBox.w / 2} y={66} size={12} weight={700} color={C.hot}>
          O–C–O asym. stretch (shifts up)
        </Label>
        <Axes box={ocoBox} xLabel="← ν̃ (cm⁻¹)" yLabel="A" xLabelDy={31} />
        <DrawPath d={ocos.path(decOCO(0))} show={is("solvation")} color={C.dim} width={2} />
        <DrawPath d={ocos.path(decOCO(0.55))} show={is("solvation")} color={C.copper} width={2.2} delay={0.3} />
        <DrawPath d={ocos.path(decOCO(1))} show={is("solvation")} color={C.hot} width={2.6} delay={0.6} />
        <Label x={ocos.sx(1248)} y={ocos.sy(1.04)} size={10} color={C.dim}>
          free DEC
        </Label>
        <Label x={ocos.sx(1318)} y={ocos.sy(0.88)} size={10} weight={700} color={C.hot}>
          Li⁺···DEC
        </Label>
        {[1350, 1300, 1250].map((w) => (
          <Label key={w} x={ocos.sx(w)} y={ocoBox.y + ocoBox.h + 14} size={10} color={C.dim}>
            {w}
          </Label>
        ))}

        <Card
          x={32}
          y={284}
          w={260}
          h={128}
          show={is("solvation")}
          delay={0.5}
          title="Why the bands split"
          color={C.accent}
          lines={["Li⁺ coordinates to carbonyl O", "pulls electron density from C=O", "weaker C=O → lower ν̃ · O–C–O → higher"]}
        />
        <Card
          x={308}
          y={284}
          w={260}
          h={128}
          show={is("solvation")}
          delay={0.65}
          title="Coordination number n ≈ 3.3"
          color={C.lithium}
          lines={["area ratio of Li⁺···DEC vs free DEC", "plotted vs LiPF₆ mole fraction", "Lim et al., J. Phys. Chem. B 2019"]}
        />
      </Reveal>

      <Reveal show={is("libob")}>
        <Title y={36}>Case study: lithium bis(oxalato)borate (LiBOB)</Title>
        {/* Clean BOB- anion + Li+ schematic */}
        <rect x={85} y={62} width={430} height={152} rx={12} fill="#111a2c" stroke={C.accent} strokeOpacity={0.6} />
        <Label x={135} y={143} size={16} weight={800} color={C.lithium}>
          Li⁺
        </Label>
        <circle cx={135} cy={138} r={20} fill="none" stroke={C.lithium} strokeWidth={1.8} />
        {/* Left oxalate ring */}
        <polygon points="215,105 265,105 292,138 265,171 215,171" fill="none" stroke={C.lfp} strokeWidth={2.4} />
        {/* Right oxalate ring */}
        <polygon points="395,105 345,105 318,138 345,171 395,171" fill="none" stroke={C.lfp} strokeWidth={2.4} />
        {/* Carbonyl =O groups */}
        <line x1={215} y1={105} x2={195} y2={88} stroke={C.hot} strokeWidth={3} />
        <line x1={215} y1={171} x2={195} y2={188} stroke={C.hot} strokeWidth={3} />
        <line x1={395} y1={105} x2={415} y2={88} stroke={C.hot} strokeWidth={3} />
        <line x1={395} y1={171} x2={415} y2={188} stroke={C.hot} strokeWidth={3} />
        {[
          [188, 86],
          [188, 194],
          [422, 86],
          [422, 194],
        ].map(([x, y], i) => (
          <Label key={i} x={x} y={y} size={12} weight={700} color={C.hot}>
            O
          </Label>
        ))}
        {/* Central B- */}
        <circle cx={305} cy={138} r={16} fill="#16233a" stroke={C.accent} strokeWidth={2} />
        <Label x={305} y={143} size={13} weight={800} color={C.accent}>
          B⁻
        </Label>
        <Label x={265} y={100} size={10} color={C.dim}>
          O
        </Label>
        <Label x={265} y={184} size={10} color={C.dim}>
          O
        </Label>
        <Label x={345} y={100} size={10} color={C.dim}>
          O
        </Label>
        <Label x={345} y={184} size={10} color={C.dim}>
          O
        </Label>
        <Label x={476} y={143} size={12} color={C.dim}>
          BOB⁻
        </Label>

        <Card
          x={32}
          y={236}
          w={260}
          h={175}
          show={is("libob")}
          delay={0.25}
          title="Why LiBOB? (1999)"
          color={C.lithium}
          lines={[
            "Lischka et al. / Xu & Angell",
            "fluorine-free alternative to LiPF₆",
            "anodically stable up to 4.3 V",
            "thermally stable",
            "forms protective SEI & CEI",
          ]}
        />
        <Card
          x={308}
          y={236}
          w={260}
          h={175}
          show={is("libob")}
          delay={0.45}
          title="The open question"
          color={C.hot}
          lines={[
            "literature reduction: 1.8–1.0 V",
            "some claimed 1.8 V = impurities",
            "proposed: Li₂C₂O₄ + B-oligomers",
            "→ follow the interface live",
            "with operando IR spectroscopy",
          ]}
        />
      </Reveal>

      <Reveal show={is("operando-cell")}>
        <Title y={36}>Operando ATR-FTIR cell &amp; spectral window</Title>
        {/* Left: ATR-FTIR electrochemical cell schematic */}
        <rect x={24} y={66} width={262} height={272} rx={12} fill="#111a2c" stroke={C.grid} />
        <Label x={155} y={88} size={12} weight={700} color={C.accent}>
          Operando ATR-FTIR cell
        </Label>
        {/* Cell stack above ATR crystal */}
        <rect x={85} y={106} width={140} height={34} rx={5} fill="#1c2c44" stroke={C.lfp} />
        <Label x={155} y={128} size={11} weight={700} color={C.lfp}>
          LiFePO₄ counter
        </Label>
        <rect x={85} y={144} width={140} height={18} rx={3} fill="#253042" stroke={C.cloth} />
        <Label x={155} y={157} size={10} color={C.cloth}>
          Celgard separator
        </Label>
        <rect x={85} y={166} width={140} height={22} rx={3} fill="#334155" stroke={C.ink} strokeDasharray="3 2" />
        <Label x={155} y={181} size={10} weight={700} color={C.ink}>
          Glassy carbon mesh (WE)
        </Label>
        {/* ATR prism */}
        <polygon points="75,192 235,192 205,252 105,252" fill="#172b3a" stroke={C.accent} strokeWidth={2} />
        <Label x={155} y={230} size={11} color={C.accent}>
          ATR crystal
        </Label>
        {/* IR beam bouncing at electrode/crystal interface */}
        <polyline points="56,286 155,192 254,286" fill="none" stroke={C.hot} strokeWidth={2.6} markerEnd="url(#arrow)" />
        <Label x={64} y={306} size={11} color={C.hot}>
          IR source
        </Label>
        <Label x={244} y={306} size={11} color={C.hot}>
          Detector
        </Label>
        <Label x={155} y={326} size={10} color={C.dim}>
          0.2 M LiClO₄ in DME + 50 mM LiBOB (+ 5% EC)
        </Label>

        {/* Right: DME window + BOB- peaks */}
        <Label x={wBox.x + wBox.w / 2} y={68} size={12} weight={700} color={C.hot}>
          DME window reveals BOB⁻ C=O
        </Label>
        <rect x={ws.sx(1880)} y={wBox.y} width={ws.sx(1520) - ws.sx(1880)} height={wBox.h} fill={C.hot} opacity={0.08} />
        <Axes box={wBox} xLabel="← ν̃ (cm⁻¹)" yLabel="A" xLabelDy={32} />
        <DrawPath d={ws.path(DME_SPEC)} show={is("operando-cell")} color={C.dim} width={1.8} />
        <DrawPath d={ws.path(BOB_SPEC)} show={is("operando-cell")} color={C.hot} width={2.3} delay={0.4} />
        {[1800, 1400, 1000].map((w) => (
          <Label key={w} x={ws.sx(w)} y={wBox.y + wBox.h + 15} size={10} color={C.dim}>
            {w}
          </Label>
        ))}
        <Label x={ws.sx(1760)} y={ws.sy(0.84)} anchor="start" size={10} weight={700} color={C.hot}>
          BOB⁻ 1807, 1780
        </Label>
        <Label x={ws.sx(1120)} y={ws.sy(0.98)} size={10} color={C.dim}>
          DME + ClO₄⁻
        </Label>

        <Chip x={300} y={376} text="LSV scan: 2.5 V (OCP) → 0.5 V vs Li⁺/Li while recording IR" color={C.electron} w={450} />
        <Label x={300} y={408} size={12} color={C.dim}>
          evanescent wave probes only the electrode–electrolyte interface
        </Label>
      </Reveal>

      <Reveal show={is("difference")}>
        <Title y={36}>Why difference spectra are essential</Title>
        {/* Top strip: raw spectra almost unchanged */}
        <rect x={65} y={56} width={485} height={74} rx={10} fill="#111a2c" stroke={C.grid} />
        <Label x={82} y={76} anchor="start" size={12} weight={700} color={C.dim}>
          Raw spectra (OCP, 2.3 V, 1.4 V, 0.8 V): look nearly identical
        </Label>
        <Label x={82} y={96} anchor="start" size={11} color={C.dim}>
          Bulk DME overwhelms the nm-thin SEI → subtract initial OCP spectrum:
        </Label>
        <Label x={82} y={116} anchor="start" size={12} weight={700} color={C.accent}>
          ΔA(E) = A(E) − A(OCP)
        </Label>

        {/* Bottom plot: Difference spectrum */}
        <Axes box={dBox} xLabel="← wavenumber ν̃ (cm⁻¹)" yLabel="ΔA" xLabelDy={34} />
        <line x1={dBox.x} x2={dBox.x + dBox.w} y1={ds.sy(0)} y2={ds.sy(0)} stroke={C.dim} strokeDasharray="3 3" />
        <DrawPath d={ds.path(DIFF_SPEC)} show={is("difference")} color={C.accent} width={2.6} dur={1.5} />
        {[1800, 1600, 1400, 1200, 1000, 800].map((w) => (
          <Label key={w} x={ds.sx(w)} y={dBox.y + dBox.h + 15} size={10} color={C.dim}>
            {w}
          </Label>
        ))}

        {/* Annotations: negative = consumed, positive = formed */}
        <Label x={ds.sx(1790)} y={ds.sy(-0.96)} anchor="start" size={11} weight={700} color={C.hot}>
          ↓ BOB⁻ consumed (1807, 1780)
        </Label>
        <Label x={ds.sx(1664)} y={ds.sy(1.03)} size={11} weight={700} color={C.lithium}>
          ↑ Li₂C₂O₄ (1664)
        </Label>
        <Label x={ds.sx(1326)} y={ds.sy(0.78)} size={11} weight={700} color={C.lithium}>
          ↑ Li₂C₂O₄ (1326)
        </Label>
        <Label x={ds.sx(1490)} y={ds.sy(0.45)} size={10} color={C.lfp}>
          Li₂CO₃
        </Label>
        <Label x={ds.sx(1210)} y={ds.sy(0.45)} size={10} color={C.electron}>
          unknown
        </Label>
        <Label x={ds.sx(782)} y={ds.sy(0.56)} size={10} color={C.lithium}>
          782
        </Label>
        <Label x={300} y={428} size={12} color={C.dim}>
          upward peaks (+ΔA) = formed products · downward peaks (−ΔA) = consumed species
        </Label>
      </Reveal>

      <Reveal show={is("sei-mechanism")}>
        <Title y={36}>Peak intensity vs potential &amp; SEI mechanism</Title>
        <Axes box={eBox} xLabel="E (V vs Li⁺/Li) →" yLabel="ΔA" xLabelDy={32} />
        {/* Zero line */}
        <line x1={eBox.x} x2={eBox.x + eBox.w} y1={es.sy(0)} y2={es.sy(0)} stroke={C.grid} strokeDasharray="3 3" />
        {/* Vertical onset line at 1.8 V */}
        <line x1={es.sx(1.8)} x2={es.sx(1.8)} y1={eBox.y} y2={eBox.y + eBox.h} stroke={C.electron} strokeWidth={1.8} strokeDasharray="4 4" />
        <Label x={es.sx(1.8) + 6} y={eBox.y + 14} anchor="start" size={11} weight={700} color={C.electron}>
          onset: 1.8 V
        </Label>

        <DrawPath d={es.path(OX_V)} show={is("sei-mechanism")} color={C.lithium} width={2.8} dur={1.4} />
        <DrawPath d={es.path(UNK_V)} show={is("sei-mechanism")} color={C.electron} width={2.2} delay={0.25} dur={1.4} />
        <DrawPath d={es.path(BOB_V)} show={is("sei-mechanism")} color={C.hot} width={2.8} delay={0.45} dur={1.4} />

        {[2.5, 2.0, 1.5, 1.0, 0.5].map((v) => (
          <Label key={v} x={es.sx(v)} y={eBox.y + eBox.h + 15} size={10} color={C.dim}>
            {v.toFixed(1)}
          </Label>
        ))}

        <Label x={es.sx(0.65)} y={es.sy(0.020)} anchor="end" size={11} weight={700} color={C.lithium}>
          Li₂C₂O₄ (1664, 1326, 782)
        </Label>
        <Label x={es.sx(0.65)} y={es.sy(0.010)} anchor="end" size={10} color={C.electron}>
          unknown (1760, 1233, 1170)
        </Label>
        <Label x={es.sx(0.65)} y={es.sy(-0.012)} anchor="end" size={11} weight={700} color={C.hot}>
          BOB⁻ (1807, 1780 cm⁻¹)
        </Label>

        <Card
          x={28}
          y={290}
          w={266}
          h={132}
          show={is("sei-mechanism")}
          delay={0.4}
          title="Confirmed from 1.8 V"
          color={C.lithium}
          lines={[
            "BOB⁻ reduces directly at 1.8 V",
            "Li₂C₂O₄ is the main SEI species",
            "protective SEI suppresses",
            "H₂O and EC reduction",
          ]}
        />
        <Card
          x={306}
          y={290}
          w={266}
          h={132}
          show={is("sei-mechanism")}
          delay={0.55}
          title="Secondary chemical path"
          color={C.accent}
          lines={[
            "reduced BOB⁻ reacts with EC",
            "(and possibly BOB⁻)",
            "→ releases CO₂ + forms oligomeric",
            "B-semicarbonates & oxalatoborates",
          ]}
        />
      </Reveal>
    </Stage>
  );
}
