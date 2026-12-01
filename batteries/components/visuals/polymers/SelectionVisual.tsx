"use client";

import { C, Chip, Label, Reveal, Stage } from "../primitives";
import { Bars, Card, Table, Title } from "../blocks";

/** Lecture F8: properties and applications of polymers; design and materials selection. */
export default function SelectionVisual({ visual }: { visual: string }) {
  const is = (v: string) => visual === v;
  return (
    <Stage label="Choosing a polymer">
      <Reveal show={is("selection")}>
        <Title y={40}>The designer’s nightmare</Title>
        <Bars
          items={[
            { label: "generic plastics", value: 90, color: C.lfp },
            { label: "modified types", value: 1000, color: C.electron },
            { label: "name grades", value: 50000, color: C.hot },
          ]}
          x={190}
          y={70}
          w={300}
          gap={40}
          max={50000}
          show={is("selection")}
          format={(v) => (v >= 1000 ? `${v / 1000} 000` : `${v}+`)}
        />
        <Card
          x={30}
          y={200}
          w={540}
          h={120}
          show={is("selection")}
          delay={0.4}
          title="Demand profile"
          color={C.accent}
          lines={["loads and duration · temperature range · chemicals · UV · sterilisation", "appearance · processing · cost · end of life"]}
        />
        {[
          { t: "commodity", c: C.lfp, l: "cheap, high volume" },
          { t: "engineering", c: C.electron, l: "load and heat" },
          { t: "thermoset / elastomer", c: C.hot, l: "network needed" },
        ].map((p, i) => (
          <g key={p.t}>
            <Chip x={110 + i * 190} y={355} text={p.t} color={p.c} w={175} />
            <Label x={110 + i * 190} y={395} size={12} color={C.dim}>
              {p.l}
            </Label>
          </g>
        ))}
      </Reveal>

      <Reveal show={is("design")}>
        <Title y={40}>Design for moulding, stiffness and strength</Title>
        <path d="M60 170 h 60 v -60 h 60 v 60 h 60" fill="none" stroke={C.hot} strokeWidth={14} />
        <Label x={150} y={205} size={12} color={C.hot}>
          thick section, sharp corners ✕
        </Label>
        <path d="M330 170 h 60 q 10 0 10 -10 v -40 q 0 -10 10 -10 h 40 q 10 0 10 10 v 40 q 0 10 10 10 h 60" fill="none" stroke={C.lithium} strokeWidth={8} />
        <Label x={440} y={205} size={12} color={C.lithium}>
          even wall, round edges ✓
        </Label>
        <Card x={20} y={235} w={180} h={185} show={is("design")} delay={0.2} title="Moulding" color={C.lfp} lines={["constant wall", "hollow thick parts", "smooth transitions", "draft angles"]} />
        <Card x={210} y={235} w={180} h={185} show={is("design")} delay={0.4} title="Stiffness" color={C.electron} lines={["ribs, gussets", "box, honeycomb,", "foam core", "fillers, orientation"]} />
        <Card x={400} y={235} w={180} h={185} show={is("design")} delay={0.6} title="Strength" color={C.hot} lines={["no notches", "no overload", "(plastic threads)", "UV + antioxidants"]} />
      </Reveal>

      <Reveal show={is("retractor")}>
        <Title y={40}>Case study: a plastic hip retractor</Title>
        <Bars
          items={[
            { label: "17-4 steel", value: 9, color: C.dim },
            { label: "glass-filled PARA", value: 1, color: C.lfp },
          ]}
          x={190}
          y={70}
          w={300}
          gap={40}
          max={9}
          show={is("retractor")}
          format={(v) => (v === 9 ? "modulus ×9" : "×1")}
        />
        <rect x={150} y={175} width={60} height={20} fill={C.dim} />
        <rect x={360} y={160} width={90} height={50} fill={C.lfp} opacity={0.7} />
        <Label x={180} y={220} size={12} color={C.dim}>
          steel
        </Label>
        <Label x={405} y={230} size={12} color={C.lfp}>
          larger section: I ↑ → same stiffness
        </Label>
        <Table
          x={60}
          y={260}
          cols={[160, 160, 160]}
          rows={[
            ["", "steel", "plastic"],
            ["weight", "1", "½"],
            ["price", "≈ $350", "$20 single-use"],
            ["needs", "", "sterilisable, 10–60 % GF"],
          ]}
          show={is("retractor")}
          rowH={36}
        />
      </Reveal>

      <Reveal show={is("commodity")}>
        <Title y={40}>Commodity plastics</Title>
        <Table
          x={15}
          y={65}
          cols={[70, 240, 260]}
          rows={[
            ["", "properties", "uses"],
            ["PE", "semi-cryst., flexible, cheap", "bags, bottles, crates, cables"],
            ["PP", "stiffer, Tm ≈ 165 °C, sterilisable", "syringes, packaging, cars"],
            ["PVC", "amorphous, rigid; plasticisable", "pipes, floors, hoses, cables"],
            ["PS", "amorphous, hard, brittle", "cups, cases, foam insulation"],
          ]}
          show={is("commodity")}
          rowH={48}
          size={12}
        />
        <Chip x={300} y={330} text="PP and PVC need UV / heat stabilisers" color={C.hot} w={340} />
        <Label x={300} y={385} size={13} color={C.dim}>
          unprotected PE film: brittle after a month or two in the sun
        </Label>
      </Reveal>

      <Reveal show={is("engineering")}>
        <Title y={40}>Engineering plastics</Title>
        <Table
          x={15}
          y={60}
          cols={[70, 270, 230]}
          rows={[
            ["", "strength", "watch out"],
            ["ABS", "AN: chem. · B: tough · S: rigid", "blend ratio sets it"],
            ["PMMA", "clear, weathers, biocompatible", "ketones, solvents"],
            ["PET", "tough, stiff; Tm 250 °C", "dry before processing"],
            ["PC", "clear, very high impact", "yellows in UV"],
            ["nylon", "strong, wear resistant", "absorbs water"],
            ["PTFE", "inert, Tm 330 °C", "costly, no glue"],
          ]}
          show={is("engineering")}
          rowH={46}
          size={12}
        />
      </Reveal>

      <Reveal show={is("thermosets")}>
        <Title y={40}>Thermosets</Title>
        <Table
          x={15}
          y={60}
          cols={[150, 230, 190]}
          rows={[
            ["", "why", "uses"],
            ["phenolic", "cheap, heat resistant", "laminates, wood glue"],
            ["epoxy", "strong, low shrink, adhesion", "aircraft, PCBs, coatings"],
            ["UP / vinyl ester", "+ styrene crosslinks", "boat hulls, wind blades"],
            ["polyurethane", "tough, H-bonds", "foams, coatings, bumpers"],
            ["silicone", "Si–O backbone, heat stable", "seals, medical"],
          ]}
          show={is("thermosets")}
          rowH={50}
          size={12}
        />
        <Label x={300} y={400} size={13} color={C.dim}>
          general purpose → engineering → specialty (polyimides, PBI)
        </Label>
      </Reveal>

      <Reveal show={is("elastomers")}>
        <Title y={40}>Elastomers: thermoset or thermoplastic</Title>
        <Card x={30} y={70} w={260} h={190} show={is("elastomers")} title="Thermoset elastomer" color={C.lithium} lines={["vulcanised (S crosslinks)", "never melts", "strong, resilient, wear", "tyres, hoses, foam"]} />
        <Card x={310} y={70} w={260} h={190} show={is("elastomers")} delay={0.2} title="Thermoplastic (TPE)" color={C.lfp} lines={["hard + soft segments", "melt and reshape", "easy to recycle", "SBS, TPU, polyester TPE"]} />
        <Card
          x={60}
          y={285}
          w={480}
          h={120}
          show={is("elastomers")}
          delay={0.4}
          title="TPU"
          color={C.accent}
          lines={["resists oil, UV, abrasion", "catheters, tubing, medical bags, wound dressings"]}
        />
      </Reveal>
    </Stage>
  );
}
