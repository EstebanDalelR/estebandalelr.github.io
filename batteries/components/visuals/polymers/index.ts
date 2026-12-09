import type { ComponentType } from "react";
import IntroVisual from "./IntroVisual";
import OrganicVisual from "./OrganicVisual";
import StereoVisual from "./StereoVisual";
import HistoryVisual from "./HistoryVisual";
import BasicsVisual from "./BasicsVisual";
import MwVisual from "./MwVisual";
import SynthesisVisual from "./SynthesisVisual";
import ThermalVisual from "./ThermalVisual";
import RubberVisual from "./RubberVisual";
import MechanicalVisual from "./MechanicalVisual";
import SelectionVisual from "./SelectionVisual";
import TechnologyVisual from "./TechnologyVisual";
import OutroVisual from "./OutroVisual";

/** Chapter id -> visual for the polymer technology course. */
export const visuals: Record<string, ComponentType<{ visual: string }>> = {
  intro: IntroVisual,
  organic: OrganicVisual,
  stereo: StereoVisual,
  history: HistoryVisual,
  basics: BasicsVisual,
  mw: MwVisual,
  synthesis: SynthesisVisual,
  thermal: ThermalVisual,
  rubber: RubberVisual,
  mechanical: MechanicalVisual,
  selection: SelectionVisual,
  technology: TechnologyVisual,
  outro: OutroVisual,
};
