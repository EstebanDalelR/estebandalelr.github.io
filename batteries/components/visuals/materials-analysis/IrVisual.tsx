"use client";

import { motion } from "framer-motion";
import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, SvgLoop, makeScale } from "../primitives";
import { Card, Table, Title } from "../blocks";

/** Vibrational spectroscopy lecture (part 1): light-matter interaction, Beer-Lambert, selection rules, Hooke's law and isotopes. */

const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

/* Beer-Lambert linear calibration: A = ε c l. */
const bBox = { x: 70, y: 245, w: 230, h: 155 };
const bs = makeScale(bBox, [0, 1], [0, 2.2]);
const BEER: [number, number][] = [
  [0, 0],
  [1, 2],
];

/* H2O / D2O mixture IR spectrum (wavenumber runs 4000 -> 1000 cm^-1, high to low left-to-right). */
const iBox = { x: 65, y: 75, w: 470, h: 175 };
const isc = makeScale(iBox, [4000, 1000], [0, 1.1]);
const H2O_D2O: [number, number][] = Array.from({ length: 301 }, (_, i) => {
  const wn = 4000 - (i / 300) * 3000;
  const oh = 0.92 * g(wn, 3371, 210);
  const od = 0.85 * g(wn, 2489, 175);
  const hoh = 0.34 * g(wn, 1645, 55);
  const hod = 0.42 * g(wn, 1455, 55);
  const dod = 0.28 * g(wn, 1210, 55);
  return [wn, 0.03 + oh + od + hoh + hod + dod];
});

const BANDS = [
  { name: "γ / X-ray", sub: "ionise", w: 96, color: C.anion },
  { name: "UV-vis", sub: "electronic", w: 98, color: C.lfp },
  { name: "IR", sub: "vibration", w: 120, color: C.hot, hi: true },
  { name: "Microwave", sub: "rotation", w: 106, color: C.electron },
  { name: "Radio", sub: "spin", w: 80, color: C.dim },
];

export default function IrVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  let bx = 50;
  return (
    <Stage label="Infrared spectroscopy basics">
      <Reveal show={is("light")}>
        <Title y={36}>Light–matter interaction &amp; the EM spectrum</Title>
        {/* Medium block with I0 -> Ir, Ia, Is, It */}
        <rect x={235} y={76} width={130} height={106} rx={12} fill="#111a2c" stroke={C.accent} strokeWidth={1.8} />
        <Label x={300} y={134} size={13} color={C.dim}>
          sample
        </Label>
        {/* Incident beam I0 */}
        <line x1={68} y1={129} x2={228} y2={129} stroke={C.lithium} strokeWidth={4} markerEnd="url(#arrow)" />
        <Label x={140} y={117} size={13} weight={700} color={C.lithium}>
          incident I₀
        </Label>
        {/* Reflected Ir */}
        <line x1={232} y1={120} x2={135} y2={78} stroke={C.lfp} strokeWidth={2.5} markerEnd="url(#arrow)" />
        <Label x={115} y={78} anchor="end" size={12} color={C.lfp}>
          reflected Iᵣ
        </Label>
        {/* Absorbed Ia */}
        <circle cx={300} cy={104} r={11} fill={C.hot} opacity={0.28} stroke={C.hot} />
        <Label x={300} y={108} size={11} weight={700} color={C.hot}>
          Iₐ
        </Label>
        {/* Scattered Is */}
        <line x1={318} y1={102} x2={415} y2={68} stroke={C.electron} strokeWidth={2.5} markerEnd="url(#arrow)" />
        <Label x={425} y={72} anchor="start" size={12} color={C.electron}>
          scattered Iₛ
        </Label>
        {/* Transmitted It */}
        <line x1={370} y1={129} x2={520} y2={129} stroke={C.lithium} strokeWidth={3} markerEnd="url(#arrow)" />
        <Label x={450} y={117} size={12} color={C.lithium}>
          transmitted Iₜ
        </Label>
        <Chip x={300} y={208} text="I₀ = Iᵣ + Iₐ + Iₛ + Iₜ  ·  E = hν = hc/λ = hcν̃" color={C.accent} w={390} />
        {/* EM spectrum strip */}
        <Label x={50} y={252} anchor="start" size={11} color={C.dim}>
          ← higher E, shorter λ
        </Label>
        <Label x={550} y={252} anchor="end" size={11} color={C.dim}>
          lower E, longer λ →
        </Label>
        {BANDS.map((b) => {
          const x = bx;
          bx += b.w;
          return (
            <g key={b.name}>
              <rect
                x={x + 2}
                y={264}
                width={b.w - 4}
                height={62}
                rx={8}
                fill={b.hi ? "#2d1420" : "#111a2c"}
                stroke={b.color}
                strokeWidth={b.hi ? 2.5 : 1.2}
              />
              <Label x={x + b.w / 2} y={291} size={b.hi ? 15 : 13} weight={700} color={b.color}>
                {b.name}
              </Label>
              <Label x={x + b.w / 2} y={312} size={11} color={b.hi ? C.ink : C.dim}>
                {b.sub}
              </Label>
            </g>
          );
        })}
        <Label x={300} y={358} size={12} color={C.dim}>
          green laser passes green gummy bear (transmits) · red gummy bear absorbs it
        </Label>
        <Label x={300} y={382} size={12} color={C.accent}>
          visible: 400–700 nm · c ≈ 3.00 × 10⁸ m/s · ν̃ in cm⁻¹
        </Label>
      </Reveal>

      <Reveal show={is("levels")}>
        <Title y={36}>Quantised energy levels</Title>
        {/* Left: molecular energy ladder */}
        <rect x={30} y={64} width={255} height={272} rx={12} fill="#111a2c" stroke={C.grid} />
        <Label x={157} y={88} size={13} weight={700} color={C.accent}>
          E_tot = E_elec + E_vib + E_rot + E_trans
        </Label>
        {/* Ground electronic level + vib rungs */}
        <line x1={55} y1={310} x2={255} y2={310} stroke={C.lfp} strokeWidth={3} />
        <Label x={60} y={327} anchor="start" size={11} color={C.lfp}>
          ground electronic state
        </Label>
        {[290, 270, 250].map((y, i) => (
          <line key={i} x1={70} y1={y} x2={240} y2={y} stroke={C.hot} strokeWidth={1.6} />
        ))}
        {/* Rotational sub-rungs */}
        {[305, 300, 295].map((y, i) => (
          <line key={i} x1={185} y1={y} x2={235} y2={y} stroke={C.electron} strokeWidth={1} strokeDasharray="2 2" />
        ))}
        {/* Excited electronic level + vib rungs */}
        <line x1={55} y1={155} x2={255} y2={155} stroke={C.lfp} strokeWidth={3} />
        <Label x={60} y={172} anchor="start" size={11} color={C.lfp}>
          excited electronic state
        </Label>
        {[137, 119].map((y, i) => (
          <line key={i} x1={70} y1={y} x2={240} y2={y} stroke={C.hot} strokeWidth={1.6} />
        ))}
        {/* Arrows */}
        <line x1={96} y1={308} x2={96} y2={159} stroke={C.lfp} strokeWidth={2.5} markerEnd="url(#arrow)" />
        <Label x={103} y={222} anchor="start" size={11} color={C.lfp}>
          ΔE_elec (UV-vis)
        </Label>
        <line x1={165} y1={308} x2={165} y2={273} stroke={C.hot} strokeWidth={2.5} markerEnd="url(#arrow)" />
        <Label x={172} y={286} anchor="start" size={11} color={C.hot}>
          ΔE_vib (IR)
        </Label>
        <Label x={210} y={240} size={10} color={C.electron}>
          rot (MW)
        </Label>

        {/* Right: Hydrogen emission series / Anders Ångström */}
        <rect x={305} y={64} width={265} height={272} rx={12} fill="#111a2c" stroke={C.grid} />
        <Label x={437} y={88} size={14} weight={700} color={C.ink}>
          Hydrogen atom spectrum
        </Label>
        <Label x={437} y={108} size={11} color={C.dim}>
          Anders Ångström (1814–1874, Uppsala)
        </Label>
        {/* Visible Balmer spectrum strip */}
        <rect x={325} y={128} width={225} height={42} rx={6} fill="#080d18" stroke={C.dim} />
        {[
          { x: 358, c: "#8b5cf6", l: "Hδ" },
          { x: 382, c: "#60a5fa", l: "Hγ" },
          { x: 422, c: "#2dd4bf", l: "Hβ" },
          { x: 510, c: "#fb7185", l: "Hα" },
        ].map((line) => (
          <g key={line.l}>
            <line x1={line.x} y1={131} x2={line.x} y2={167} stroke={line.c} strokeWidth={3} />
            <Label x={line.x} y={185} size={11} color={line.c}>
              {line.l}
            </Label>
          </g>
        ))}
        <Label x={330} y={204} anchor="start" size={10} color={C.dim}>
          300 nm
        </Label>
        <Label x={437} y={204} size={10} color={C.dim}>
          visible Balmer lines
        </Label>
        <Label x={546} y={204} anchor="end" size={10} color={C.dim}>
          700 nm
        </Label>
        {/* Three series summary */}
        <Table
          x={320}
          y={220}
          cols={[80, 75, 80]}
          rows={[
            ["series", "region", "final n"],
            ["Lyman", "UV", "n = 1"],
            ["Balmer", "visible", "n = 2"],
            ["Paschen", "IR", "n = 3"],
          ]}
          show={is("levels")}
          rowH={26}
          size={11}
        />
        <Chip x={300} y={376} text="ΔE_elec (UV-vis) ≫ ΔE_vib (IR) ≫ ΔE_rot (microwave)" color={C.hot} w={420} />
      </Reveal>

      <Reveal show={is("spectrometer")}>
        <Title y={36}>Dispersive IR vs modern FTIR</Title>
        {/* Top: Dispersive */}
        <rect x={30} y={64} width={540} height={116} rx={12} fill="#111a2c" stroke={C.grid} />
        <Label x={48} y={88} anchor="start" size={13} weight={700} color={C.dim}>
          Dispersive (prism or grating: scans one λ at a time)
        </Label>
        {[
          { x: 54, w: 96, t: "IR lamp", c: C.electron },
          { x: 186, w: 112, t: "Prism / Grating", c: C.lfp },
          { x: 334, w: 92, t: "Sample", c: C.accent },
          { x: 462, w: 88, t: "Detector", c: C.hot },
        ].map((b, i) => (
          <g key={b.t}>
            <rect x={b.x} y={108} width={b.w} height={44} rx={8} fill="#0b1220" stroke={b.c} />
            <Label x={b.x + b.w / 2} y={135} size={12} weight={700} color={b.c}>
              {b.t}
            </Label>
            {i < 3 && <line x1={b.x + b.w + 4} y1={130} x2={b.x + b.w + 30} y2={130} stroke={C.dim} strokeWidth={2} markerEnd="url(#arrow)" />}
          </g>
        ))}

        {/* Bottom: FTIR with Michelson interferometer */}
        <rect x={30} y={202} width={540} height={212} rx={12} fill="#111a2c" stroke={C.accent} strokeOpacity={0.7} />
        <Label x={48} y={226} anchor="start" size={13} weight={700} color={C.accent}>
          FTIR — Michelson interferometer (e.g. Bruker Vertex 70v)
        </Label>
        {/* Source */}
        <rect x={48} y={295} width={78} height={42} rx={8} fill="#0b1220" stroke={C.electron} />
        <Label x={87} y={321} size={12} weight={700} color={C.electron}>
          NIR/MIR
        </Label>
        {/* Beam splitter */}
        <line x1={182} y1={336} x2={222} y2={296} stroke={C.lfp} strokeWidth={4} />
        <Label x={202} y={356} size={11} color={C.lfp}>
          beam splitter
        </Label>
        {/* Fixed mirror at top */}
        <line x1={176} y1={248} x2={228} y2={248} stroke={C.ink} strokeWidth={4} />
        <Label x={202} y={241} size={11} color={C.dim}>
          fixed mirror
        </Label>
        {/* Moving mirror on right of beam splitter */}
        <g>
          <line x1={276} y1={294} x2={276} y2={338} stroke={C.hot} strokeWidth={4} />
          <SvgLoop attr="translate" values={["-7 0", "7 0", "-7 0"]} dur={2.2} active={is("spectrometer")} />
        </g>
        <Label x={282} y={286} size={11} color={C.hot}>
          moving mirror
        </Label>
        {/* Beams inside interferometer */}
        <line x1={128} y1={316} x2={198} y2={316} stroke={C.hot} strokeWidth={2.2} />
        <line x1={202} y1={316} x2={202} y2={252} stroke={C.hot} strokeWidth={2} strokeDasharray="4 3" />
        <line x1={202} y1={316} x2={272} y2={316} stroke={C.hot} strokeWidth={2} strokeDasharray="4 3" />
        {/* Down & out to sample -> detector -> FT */}
        <path d="M 202 316 L 202 382 L 325 382" fill="none" stroke={C.accent} strokeWidth={2.5} markerEnd="url(#arrow)" />
        <rect x={332} y={360} width={84} height={42} rx={8} fill="#0b1220" stroke={C.accent} />
        <Label x={374} y={386} size={12} weight={700} color={C.accent}>
          Sample
        </Label>
        <line x1={418} y1={381} x2={448} y2={381} stroke={C.accent} strokeWidth={2} markerEnd="url(#arrow)" />
        <rect x={454} y={360} width={96} height={42} rx={8} fill="#0b1220" stroke={C.lithium} />
        <Label x={502} y={379} size={12} weight={700} color={C.lithium}>
          Detector
        </Label>
        <Label x={502} y={395} size={10} color={C.dim}>
          FT → spectrum
        </Label>
        <Label x={432} y={295} size={12} color={C.dim}>
          all wavelengths measured at once:
        </Label>
        <Label x={432} y={315} size={12} color={C.ink}>
          faster &amp; higher signal-to-noise
        </Label>
      </Reveal>

      <Reveal show={is("beer-lambert")}>
        <Title y={36}>Transmittance, absorbance &amp; Beer–Lambert</Title>
        {/* Cuvette diagram */}
        <rect x={200} y={70} width={110} height={110} rx={8} fill="#14293a" stroke={C.accent} strokeWidth={2} />
        <Label x={255} y={118} size={13} weight={700} color={C.accent}>
          conc. c
        </Label>
        <Label x={255} y={138} size={12} color={C.dim}>
          path l
        </Label>
        <line x1={65} y1={125} x2={192} y2={125} stroke={C.electron} strokeWidth={5} markerEnd="url(#arrow-e)" />
        <Label x={125} y={110} size={13} weight={700} color={C.electron}>
          I₀
        </Label>
        <line x1={314} y1={125} x2={420} y2={125} stroke={C.electron} strokeWidth={2} markerEnd="url(#arrow-e)" />
        <Label x={370} y={110} size={13} weight={700} color={C.electron}>
          I
        </Label>
        {/* Abs examples */}
        {[
          { a: "Abs = 1", t: "10% T", y: 80, op: 0.35 },
          { a: "Abs = 3", t: "0.1% T", y: 118, op: 0.65 },
          { a: "Abs = 5", t: "0.001% T", y: 156, op: 0.95 },
        ].map((row) => (
          <g key={row.a}>
            <rect x={445} y={row.y - 12} width={125} height={28} rx={6} fill={C.hot} fillOpacity={row.op * 0.25} stroke={C.hot} strokeOpacity={0.7} />
            <Label x={456} y={row.y + 6} anchor="start" size={12} weight={700} color={C.hot}>
              {row.a}
            </Label>
            <Label x={560} y={row.y + 6} anchor="end" size={11} color={C.ink}>
              {row.t}
            </Label>
          </g>
        ))}

        {/* Bottom left: linear Beer-Lambert plot */}
        <Axes box={bBox} xLabel="concentration c (M) →" yLabel="A" />
        <DrawPath d={bs.path(BEER)} show={is("beer-lambert")} color={C.accent} width={3} />
        <Label x={bs.sx(0.6)} y={bs.sy(1.45)} size={12} color={C.accent}>
          slope = ε l
        </Label>

        {/* Bottom right: formula card */}
        <Card
          x={335}
          y={220}
          w={235}
          h={185}
          show={is("beer-lambert")}
          delay={0.3}
          title="Beer–Lambert law"
          color={C.electron}
          lines={[
            "T = I / I₀   (0 to 1)",
            "T(%) = 100 · I / I₀",
            "A = −log₁₀ T = log₁₀(I₀ / I)",
            "A = ε c l",
            "ε (M⁻¹cm⁻¹) · c (M) · l (cm)",
            "→ gives concentration!",
          ]}
        />
      </Reveal>

      <Reveal show={is("modes")}>
        <Title y={36}>Vibrational modes &amp; IR selection rules</Title>
        <Card
          x={30}
          y={58}
          w={262}
          h={82}
          show={is("modes")}
          title="Rule 1: energy match"
          color={C.lfp}
          lines={["photon matches the jump", "hcν̃ = ΔE_vib/rot"]}
        />
        <Card
          x={308}
          y={58}
          w={262}
          h={82}
          show={is("modes")}
          delay={0.15}
          title="Rule 2: dipole change"
          color={C.hot}
          lines={["dipole moment must change", "during the vibration"]}
        />

        {/* CO2 modes */}
        {[
          {
            name: "Symmetric stretch (ν₁)",
            active: false,
            note: "dipole stays 0 · IR inactive",
            y: 186,
            arrows: [
              [190, 186, 166, 186],
              [286, 186, 310, 186],
            ],
          },
          {
            name: "Asymmetric stretch (ν₃)",
            active: true,
            note: "dipole changes · IR active (2349 cm⁻¹)",
            y: 256,
            arrows: [
              [190, 256, 166, 256],
              [238, 256, 260, 256],
              [286, 256, 268, 256],
            ],
          },
          {
            name: "Bending (ν₂)",
            active: true,
            note: "dipole changes · IR active (667 cm⁻¹)",
            y: 326,
            arrows: [
              [198, 326, 198, 304],
              [238, 326, 238, 348],
              [278, 326, 278, 304],
            ],
          },
        ].map((m, idx) => (
          <motion.g key={m.name} initial={false} animate={{ opacity: is("modes") ? 1 : 0 }} transition={{ delay: is("modes") ? 0.2 + idx * 0.15 : 0 }}>
            <rect x={30} y={m.y - 26} width={540} height={54} rx={10} fill="#111a2c" stroke={m.active ? C.lithium : C.hot} strokeOpacity={0.6} />
            <Label x={44} y={m.y + 4} anchor="start" size={12} weight={700} color={C.ink}>
              {m.name}
            </Label>
            {/* O=C=O */}
            <line x1={198} y1={m.y} x2={278} y2={m.y} stroke={C.dim} strokeWidth={3} />
            <circle cx={198} cy={m.y} r={9} fill={C.hot} />
            <circle cx={238} cy={m.y} r={10} fill={C.zinc} />
            <circle cx={278} cy={m.y} r={9} fill={C.hot} />
            {m.arrows.map(([x1, y1, x2, y2], k) => (
              <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.electron} strokeWidth={2.2} markerEnd="url(#arrow-e)" />
            ))}
            <Label x={556} y={m.y + 4} anchor="end" size={12} weight={700} color={m.active ? C.lithium : C.hot}>
              {m.note}
            </Label>
          </motion.g>
        ))}

        <Label x={300} y={388} size={12} color={C.dim}>
          stretch (sym, asym) · bend (scissor, rock, twist, wag)
        </Label>
        <Chip x={300} y={416} text="H₂, N₂, O₂: zero dipole → IR inactive (N₂ purges FTIR)" color={C.accent} w={410} />
      </Reveal>

      <Reveal show={is("hooke")}>
        <Title y={36}>Balls and springs: Hooke&apos;s law &amp; reduced mass</Title>
        {/* Left: spring model */}
        <rect x={28} y={64} width={250} height={240} rx={12} fill="#111a2c" stroke={C.grid} />
        <Label x={153} y={90} size={13} weight={700} color={C.electron}>
          F = −kx  ·  ν̃ = (1 / 2πc) √(k / μ)
        </Label>
        {/* Spring zigzag between m1 and m2 */}
        <path d="M 86 146 L 102 146 L 110 132 L 122 160 L 134 132 L 146 160 L 158 132 L 170 160 L 182 146 L 198 146" fill="none" stroke={C.accent} strokeWidth={3} />
        <circle cx={72} cy={146} r={18} fill={C.lfp} />
        <Label x={72} y={151} size={12} weight={800} color="#0b1220">
          m₁
        </Label>
        <circle cx={220} cy={146} r={24} fill={C.copper} />
        <Label x={220} y={151} size={12} weight={800} color="#0b1220">
          m₂
        </Label>
        <Label x={144} y={182} size={12} color={C.accent}>
          stiffness k
        </Label>
        <Label x={153} y={214} size={13} color={C.ink}>
          μ = m₁m₂ / (m₁ + m₂)
        </Label>
        <Label x={153} y={248} size={12} color={C.lithium}>
          ↑ stronger bond (↑ k) → ↑ ν̃
        </Label>
        <Label x={153} y={272} size={12} color={C.hot}>
          ↓ lighter atom (↓ μ) → ↑ ν̃
        </Label>

        {/* Right: slide 17 table */}
        <Table
          x={294}
          y={64}
          cols={[76, 88, 114]}
          rows={[
            ["bond", "μ (amu)", "ν̃ (cm⁻¹)"],
            ["C–H", "0.92", "~3000"],
            ["C–O", "6.86", "~1150"],
            ["C–Br", "10.44", "~600"],
            ["C–C", "6.00", "~1100"],
            ["C=C", "6.00", "~1650"],
            ["C≡C", "6.00", "~2300"],
          ]}
          show={is("hooke")}
          rowH={34}
          highlight={1}
        />
        <Card
          x={28}
          y={324}
          w={544}
          h={92}
          show={is("hooke")}
          delay={0.4}
          title="Two rules of thumb for reading wavenumbers"
          color={C.accent}
          lines={[
            "Same mass, stronger bond: C–C (1100) < C=C (1650) < C≡C (2300 cm⁻¹)",
            "Same single bond, lighter atom: C–Br (600) < C–O (1150) < C–H (3000 cm⁻¹)",
          ]}
        />
      </Reveal>

      <Reveal show={is("isotopes")}>
        <Title y={36}>Isotope shift: H₂O / D₂O mixture</Title>
        <Axes box={iBox} xLabel="← wavenumber ν̃ (cm⁻¹)" yLabel="A" xLabelDy={34} />
        <DrawPath d={isc.path(H2O_D2O)} show={is("isotopes")} color={C.accent} width={2.8} dur={1.5} />
        {/* Wavenumber ticks (high -> low left-to-right) */}
        {[4000, 3500, 3000, 2500, 2000, 1500, 1000].map((w) => (
          <Label key={w} x={isc.sx(w)} y={iBox.y + iBox.h + 15} size={10} color={C.dim}>
            {w}
          </Label>
        ))}
        {/* Peak labels */}
        <Label x={isc.sx(3371)} y={isc.sy(0.98)} size={12} weight={700} color={C.lfp}>
          O–H · 3371
        </Label>
        <Label x={isc.sx(2489)} y={isc.sy(0.91)} size={12} weight={700} color={C.hot}>
          O–D · 2489
        </Label>
        {/* Shift arrow */}
        <line x1={isc.sx(3180)} y1={isc.sy(0.84)} x2={isc.sx(2680)} y2={isc.sy(0.84)} stroke={C.electron} strokeWidth={2.2} markerEnd="url(#arrow-e)" />
        <Label x={isc.sx(2930)} y={isc.sy(0.92)} size={11} weight={700} color={C.electron}>
          ÷ ≈ √2
        </Label>
        <Label x={isc.sx(1455)} y={isc.sy(0.55)} size={11} color={C.lithium}>
          bends: HOH · HOD · DOD
        </Label>

        <Card
          x={35}
          y={292}
          w={255}
          h={115}
          show={is("isotopes")}
          delay={0.4}
          title="Same spring constant k"
          color={C.lfp}
          lines={["¹H and ²H (deuterium) have", "identical electronic structure", "and bond stiffness"]}
        />
        <Card
          x={310}
          y={292}
          w={255}
          h={115}
          show={is("isotopes")}
          delay={0.55}
          title="Doubled reduced mass μ"
          color={C.hot}
          lines={["3371 → 2489 cm⁻¹ (ratio 1.35)", "matches √(μ_OD / μ_OH) ≈ 1.37", "direct proof of ν̃ ∝ 1/√μ"]}
        />
      </Reveal>
    </Stage>
  );
}
