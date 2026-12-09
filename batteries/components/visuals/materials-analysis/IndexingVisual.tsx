"use client";

import { Axes, C, Chip, DrawPath, Label, Reveal, Stage, makeScale } from "../primitives";
import { Card, Table, Title } from "../blocks";

/** Diffraction lecture 2: reading and indexing a powder pattern. */

const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
const pBox = { x: 80, y: 75, w: 440, h: 170 };
const ps = makeScale(pBox, [10, 70], [0, 110]);
const pattern = (peaks: number[][], w: number, hump = 0): [number, number][] =>
  Array.from({ length: 481 }, (_, i) => {
    const t = 10 + (i / 480) * 60;
    return [t, 4 + hump * g(t, 22, 6) + peaks.reduce((s, [c, h]) => s + h * g(t, c, w), 0)];
  });
const CRYST = pattern(
  [
    [20.9, 22],
    [26.6, 100],
    [36.5, 9],
    [39.5, 8],
    [50.1, 14],
    [60, 10],
  ],
  0.25,
);
const AMORPH = pattern([], 1, 30);

export default function IndexingVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Reading a powder pattern">
      <Reveal show={is("pattern")}>
        <Title y={40}>Five things a pattern tells you</Title>
        <Axes box={pBox} xLabel="2θ (°) →" yLabel="I" />
        <DrawPath d={ps.path(CRYST)} show={is("pattern")} color={C.lfp} width={2} dur={1.6} />
        <DrawPath d={ps.path(AMORPH)} show={is("pattern")} color={C.hot} width={2.5} delay={0.5} />
        <Label x={ps.sx(33)} y={ps.sy(100)} anchor="start" size={12} color={C.lfp}>
          crystalline SiO₂: sharp
        </Label>
        <Label x={ps.sx(13)} y={ps.sy(42)} anchor="start" size={12} color={C.hot}>
          glass: broad hump
        </Label>
        <Table
          x={40}
          y={270}
          cols={[200, 320]}
          rows={[
            ["feature", "gives"],
            ["shape", "crystalline or amorphous"],
            ["number of peaks", "symmetry (cubic NaCl: few)"],
            ["positions", "d spacings → unit cell"],
            ["intensities · widths", "atom positions · size, strain"],
          ]}
          show={is("pattern")}
          rowH={33}
        />
      </Reveal>

      <Reveal show={is("fingerprint")}>
        <Title y={40}>Fingerprinting against a database</Title>
        <Axes box={{ x: 80, y: 75, w: 440, h: 110 }} xLabel="" yLabel="measured" />
        {[22, 41, 47, 58, 66, 79].map((x, i) => (
          <line key={x} x1={80 + x * 5} x2={80 + x * 5} y1={185} y2={185 - [60, 100, 40, 70, 30, 50][i]} stroke={C.lfp} strokeWidth={3} />
        ))}
        {[22, 41, 47, 58, 66, 79].map((x, i) => (
          <line key={x} x1={80 + x * 5} x2={80 + x * 5} y1={215} y2={215 + [60, 100, 40, 70, 30, 50][i] / 2} stroke={C.lithium} strokeWidth={3} />
        ))}
        <Label x={540} y={250} anchor="end" size={12} color={C.lithium}>
          reference card ✓
        </Label>
        <Card x={30} y={295} w={265} h={130} show={is("fingerprint")} delay={0.4} title="Matching" color={C.lithium} lines={["software compares peaks", "with known compounds", "know your elements first"]} />
        <Card x={305} y={295} w={265} h={130} show={is("fingerprint")} delay={0.6} title="Broad peaks from" color={C.hot} lines={["small particles, strain", "poor homogeneity", "the instrument"]} />
      </Reveal>

      <Reveal show={is("indexing")}>
        <Title y={40}>Indexing NaCl: steps 1–3</Title>
        <Table
          x={20}
          y={60}
          cols={[80, 80, 110, 120, 90, 80]}
          rows={[
            ["2θ (°)", "θ (°)", "d (Å)", "1/d²", "÷ min", "× 3"],
            ["27.3", "13.65", "3.26", "0.0939", "1", "3"],
            ["31.7", "15.85", "2.82", "0.1257", "1.34", "4"],
            ["45.4", "22.7", "2.00", "0.2510", "2.67", "8"],
            ["53.8", "26.9", "1.70", "0.3450", "3.68", "11"],
            ["56.4", "28.2", "1.63", "0.3764", "4.00", "12"],
          ]}
          show={is("indexing")}
          rowH={38}
        />
        <Chip x={300} y={310} text="d = λ / (2 sin θ), λ = 1.5406 Å · halve 2θ!" color={C.electron} w={380} />
        <Label x={300} y={360} size={13} color={C.dim}>
          ratios must become whole numbers: multiply by a common factor
        </Label>
      </Reveal>

      <Reveal show={is("hkl")}>
        <Title y={40}>Step 4–5: hkl and the cell</Title>
        <Table
          x={40}
          y={60}
          cols={[130, 130, 130, 130]}
          rows={[
            ["h²+k²+l²", "hkl", "d (Å)", "a (Å)"],
            ["3", "(111)", "3.26", "5.65"],
            ["4", "(200)", "2.82", "5.64"],
            ["8", "(220)", "2.00", "5.66"],
            ["11", "(311)", "1.70", "5.64"],
            ["12", "(222)", "1.63", "5.65"],
          ]}
          show={is("hkl")}
          rowH={36}
        />
        <Label x={300} y={295} size={15}>
          a = d √(h² + k² + l²) ≈ 5.65 Å
        </Label>
        <Card x={60} y={320} w={480} h={100} show={is("hkl")} delay={0.5} title="All odd or all even → face centred" color={C.lithium} lines={["7 is impossible: no h² + k² + l² = 7"]} />
      </Reveal>

      <Reveal show={is("density")}>
        <Title y={40}>From cell to density: Z</Title>
        <Label x={300} y={95} size={20}>
          ρ = Z M / (N_A V)
        </Label>
        <Table
          x={90}
          y={125}
          cols={[200, 220]}
          rows={[
            ["TlBr, cubic", ""],
            ["a", "3.97 Å"],
            ["V = a³", "62.6 Å³ = 6.26 × 10⁻²³ cm³"],
            ["ρ", "7.458 g/cm³"],
            ["M", "284.3 g/mol"],
            ["Z = ρ N_A V / M", "0.99 → 1"],
          ]}
          show={is("density")}
          highlight={5}
          rowH={36}
        />
        <Chip x={300} y={375} text="1 Å³ = 10⁻²⁴ cm³ · Z is a whole number" color={C.hot} w={360} />
      </Reveal>

      <Reveal show={is("errors")}>
        <Title y={40}>Common indexing errors</Title>
        {["2θ used instead of θ", "ratios not scaled to integers", "rounding too early", "units in ρ and Z", "centring read from Z alone"].map((t, i) => (
          <Chip key={t} x={300} y={85 + i * 40} text={`✕  ${t}`} color={C.hot} w={360} />
        ))}
        <Card
          x={60}
          y={295}
          w={480}
          h={125}
          show={is("errors")}
          delay={0.5}
          title="Cubic SiO₂ exercise: Z ≈ 8"
          color={C.accent}
          lines={["Z = 2.3 × 6.022×10²³ × 3.43×10⁻²² cm³ / 60.08 ≈ 7.9", "8 fits P, I or F alike: only absences reveal the centring"]}
        />
      </Reveal>

      <Reveal show={is("tetragonal")}>
        <Title y={40}>Beyond cubic: a tetragonal example</Title>
        <Label x={300} y={85} size={17}>
          1/d² = (h² + k²)/a² + l²/c²
        </Label>
        <Table
          x={70}
          y={110}
          cols={[90, 90, 110, 90, 80]}
          rows={[
            ["2θ", "d (Å)", "1/d²", "n", "hkl"],
            ["10.52", "8.40", "0.0142", "x", "(001)"],
            ["17.04", "5.20", "0.0370", "y", "(100)"],
            ["20.07", "4.42", "0.0511", "x + y", "(101)"],
            ["21.14", "4.20", "0.0567", "4x", "(002)"],
            ["24.19", "3.68", "0.0738", "2y", "(110)"],
          ]}
          show={is("tetragonal")}
          rowH={34}
          size={12}
        />
        <Chip x={190} y={340} text="(001): c = 8.39 Å" color={C.lfp} w={200} />
        <Chip x={410} y={340} text="(110): a = 5.21 Å" color={C.lithium} w={200} />
        <Label x={300} y={395} size={13} color={C.dim}>
          by hand only for cubic or tetragonal; otherwise software
        </Label>
      </Reveal>
    </Stage>
  );
}
