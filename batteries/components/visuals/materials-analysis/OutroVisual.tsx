"use client";

import { RecapGrid } from "../blocks";

const CARDS = [
  { t: "Why", id: "intro", k: ["foils, powders, liquids", "and their interfaces"] },
  { t: "Framework", id: "framework", k: ["probe → interaction", "→ detection"] },
  { t: "TGA", id: "thermal", k: ["furnace + T(t);", "mass loss steps"] },
  { t: "DTA / DSC", id: "dsc", k: ["Tg step, Tm peak,", "χ = ΔHm / ΔH100%"] },
  { t: "Runaway", id: "safety", k: ["charged NMC811:", "1618 J/g"] },
  { t: "DMA", id: "mech", k: ["E′, E″, tan δ;", "peak at Tg"] },
  { t: "Seminar", id: "seminar", k: ["no mass loss →", "phase transition"] },
  { t: "XRD", id: "xrd", k: ["2d sin θ = nλ", "Cu Kα1 1.5406 Å"] },
  { t: "Indexing", id: "indexing", k: ["1/d² ratios → hkl", "ρ = ZM / NₐV"] },
  { t: "Rietveld", id: "rietveld", k: ["fit the whole pattern;", "neutrons see Li"] },
  { t: "IR basics", id: "ir", k: ["A = εcl, dipole rule,", "ν̃ ∝ √(k/μ)"] },
  { t: "Operando IR", id: "ir-batteries", k: ["DEC solvation; LiBOB", "SEI from 1.8 V"] },
];

export default function OutroVisual({ visual }: { visual: string }) {
  return (
    <RecapGrid
      courseId="materials-analysis"
      cards={CARDS}
      show={visual === "recap"}
      takeaway={{
        title: "Pick the probe for the question",
        lines: ["mass (TGA), heat (DSC), stiffness (DMA), structure (XRD, neutrons), bonds (IR):", "each tells a different part of how a cell works and fails"],
      }}
    />
  );
}
