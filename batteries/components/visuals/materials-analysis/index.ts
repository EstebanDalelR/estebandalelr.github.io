import type { ComponentType } from "react";
import IntroVisual from "./IntroVisual";
import FrameworkVisual from "./FrameworkVisual";
import ThermalVisual from "./ThermalVisual";
import TgaVisual from "./TgaVisual";
import DscVisual from "./DscVisual";
import SafetyVisual from "./SafetyVisual";
import MechVisual from "./MechVisual";
import SeminarVisual from "./SeminarVisual";
import XrdVisual from "./XrdVisual";
import IndexingVisual from "./IndexingVisual";
import RietveldVisual from "./RietveldVisual";
import IrVisual from "./IrVisual";
import IrBatteriesVisual from "./IrBatteriesVisual";
import OutroVisual from "./OutroVisual";

/** Chapter id -> visual for the materials analysis for batteries course. */
export const visuals: Record<string, ComponentType<{ visual: string }>> = {
  intro: IntroVisual,
  framework: FrameworkVisual,
  thermal: ThermalVisual,
  tga: TgaVisual,
  dsc: DscVisual,
  safety: SafetyVisual,
  mech: MechVisual,
  seminar: SeminarVisual,
  xrd: XrdVisual,
  indexing: IndexingVisual,
  rietveld: RietveldVisual,
  ir: IrVisual,
  "ir-batteries": IrBatteriesVisual,
  outro: OutroVisual,
};
