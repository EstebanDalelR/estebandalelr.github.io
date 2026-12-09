"use client";

import { RecapGrid } from "../blocks";

const CARDS = [
  { t: "Organic", id: "organic", k: ["Nu⁻ → E⁺", "radicals: 3 steps"] },
  { t: "Stereo", id: "stereo", k: ["iso, syndio, atactic", "regular → crystals"] },
  { t: "History", id: "history", k: ["Staudinger, 1920", "macromolecules"] },
  { t: "Basics", id: "basics", k: ["monomer ≠ unit", "crosslinks: family"] },
  { t: "Molar mass", id: "mw", k: ["Mw ≥ Mn, Đ ≥ 1", "η₀ ~ M³·⁴ > Mc"] },
  { t: "Synthesis", id: "synthesis", k: ["Xn = 1/(1−p)", "living: Đ ≈ 1"] },
  { t: "Morphology", id: "thermal", k: ["20 °C vs Tg, Tm", "Xc from DSC"] },
  { t: "Rubber", id: "rubber", k: ["entropic: E ~ T", "χ < 0.5 dissolves"] },
  { t: "Mechanical", id: "mechanical", k: ["creep, necking", "TPE: hard domains"] },
  { t: "Selection", id: "selection", k: ["demand profile", "commodity → eng."] },
  { t: "Processing", id: "technology", k: ["additives stay in", "shape → method"] },
];

export default function OutroVisual({ visual }: { visual: string }) {
  return (
    <RecapGrid
      courseId="polymers"
      cards={CARDS}
      show={visual === "recap"}
      takeaway={{
        title: "Structure → transitions → processing",
        lines: ["regularity, side groups and crosslinks set Tg, Tm and the family;", "Tg and Tm against room T decide the use and the process"],
      }}
    />
  );
}
