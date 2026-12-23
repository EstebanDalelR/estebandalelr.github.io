/**
 * Spotlight: while the tutor speaks a sentence, light up the slide labels it
 * names ("pumped storage", "V2G", "spot price (schematic)", "sun & wind dip"...).
 * Matching handles acronyms, chemical/polymer symbols, parentheticals, list
 * separators (· / & + :), UK/US spelling, and minor wording gaps while
 * suppressing generic filler words and broken multi-line wrap fragments.
 */

const MAX_PHRASE_TOKENS = 5;
const MAX_LABEL_TOKENS = 10;

const GREEK_WORDS: Record<string, string> = {
  α: " alpha ",
  β: " beta ",
  γ: " gamma ",
  δ: " delta ",
  Δ: " delta ",
  ε: " epsilon ",
  η: " eta ",
  θ: " theta ",
  λ: " lambda ",
  μ: " mu ",
  ρ: " rho ",
  σ: " sigma ",
  Σ: " sigma ",
  τ: " tau ",
  φ: " phi ",
  Φ: " phi ",
  ω: " omega ",
  Ω: " ohm ",
};

const STANDALONE_GREEK_RE = /\[?[αβγδΔεηθλμρσΣτφΦωΩ][+−-]?\]?/g;

const STOPWORDS = new Set(
  (
    "a an the and or but nor for with without not from into onto per by of in on at to as is are was were be been being " +
    "has have had its it this that these those than then all any can could may might must will would shall should our your " +
    "you we they them their his her my me us who whom whose what which when where why how while if so up do does did no yes " +
    "about above across after against along among around before behind below beneath beside between beyond during except near " +
    "off out over through under until upon within"
  ).split(" "),
);

/** Words too generic to highlight a standalone 1-word label (still allowed in multi-word phrases). */
const GENERIC_SINGLE = new Set(
  (
    "high low none one two three four five six seven eight nine ten new old big small large little more less most some many " +
    "much good bad best worst better worse same other another only just very also even still well here there way part side " +
    "end top bottom left right front back down away far long short first second third last next every each both own such like " +
    "use make give take keep need work run move set get show mean add look go come fit act hold sell start stop turn push " +
    "pull drop rise fall grow lose gain send feed draw note goal level feature method type form line area size year day non"
  ).split(" "),
);

/** 2-character scientific/chemical/polymer symbols matched by exact casing. */
const SYMBOLS_2 = new Set(
  (
    "Li Na Mg Ca Ti Cr Mn Fe Co Ni Cu Zn Al Si Cl Br Ga Ge As Se Zr Nb Mo Ag Cd Sn Sb Ba La Ce Nd Sm Pt Au Pb " +
    "Tg Tm Mw Mc pH iR"
  ).split(" "),
);

const UNITS = new Set(
  (
    "mw kw w wh kwh mwh tw gw v mv kv a ma ua hz khz mhz ghz c k ev kev mev nm um mm cm m km mg g kg t ms us s min h hr " +
    "bar pa mpa gpa ohm mol wt at rpm"
  ).split(" "),
);

const META_PARENS = new Set([
  "schematic",
  "log",
  "round trip",
  "lab",
  "grey",
  "gray",
  "read off",
  "both",
  "typical",
  "approx",
  "average",
  "ideal",
]);

const BAD_COLON_HEADS = new Set(["note", "data", "cure", "cost", "fixes", "example", "examples", "real prices", "eu rules"]);

const KEEP_PLURAL = new Set(["times", "seconds", "days", "gas", "bus", "axis", "basis", "status", "radius", "celsius", "focus", "plus", "minus"]);

type TokenPair = { raw: string; norm: string };
export type Candidate = { kind: "exact" | "phrase" | "pair"; tokens: string[] };

function normalizeWord(raw: string): string {
  // Fold uppercase plural acronyms: EVs -> ev, TSOs -> tso, BEVs -> bev.
  const acr = /^([A-Z0-9]{2,})s$/.exec(raw);
  let w = acr ? acr[1].toLowerCase() : raw.toLowerCase();

  // Normalise UK/US spelling variants so script and label always agree.
  w = w
    .replace(/colour/g, "color")
    .replace(/behaviour/g, "behavior")
    .replace(/vapour/g, "vapor")
    .replace(/centre/g, "center")
    .replace(/metre/g, "meter")
    .replace(/sulphur/g, "sulfur")
    .replace(/aluminium/g, "aluminum")
    .replace(/isation(s?)$/, "ization$1")
    .replace(/ising$/, "izing")
    .replace(/ised$/, "ized")
    .replace(/ise(s?)$/, "ize$1")
    .replace(/yser(s?)$/, "yzer$1");

  if (KEEP_PLURAL.has(w)) return w;
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && /(ss|sh|ch|x|zz)es$/.test(w)) return w.slice(0, -2);
  if (w === "gases" || w === "buses") return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !/(ss|us|is|os)$/.test(w)) return w.slice(0, -1);
  return w;
}

function preprocessText(s: string): string {
  // Turn µm / μs / µA etc. into um / us / uA before expanding standalone Greek letters.
  let out = s.replace(/[µμ]([msAVFWgL])\b/g, "u$1");
  for (const [sym, rep] of Object.entries(GREEK_WORDS)) {
    if (out.includes(sym)) out = out.split(sym).join(rep);
  }
  return out.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

function tokenizePairs(s: string): TokenPair[] {
  const matches = preprocessText(s).match(/\d+\.\d+|[A-Za-z0-9]+/g);
  if (!matches) return [];
  return matches.map((raw) => ({ raw, norm: normalizeWord(raw) }));
}

function isMeaningfulToken({ raw, norm }: TokenPair): boolean {
  if (STOPWORDS.has(norm)) return false;
  if (/[a-z]{3,}/.test(norm)) return true;
  if (/^[A-Z]{2,}s?$/.test(raw)) return true;
  if (raw.length >= 2 && /[A-Za-z]/.test(raw) && /[0-9]/.test(raw)) return true;
  if (SYMBOLS_2.has(raw)) return true;
  return false;
}

function isUnitPhrase(pairs: TokenPair[]): boolean {
  if (pairs.length < 2 || pairs.length > 3) return false;
  const num = pairs[pairs.length - 2].norm;
  const unit = pairs[pairs.length - 1].norm;
  return /^\d+(?:\.\d+)?$/.test(num) && UNITS.has(unit);
}

/** Extract matchable candidate phrases from an SVG label, or [] when it shouldn't spotlight. */
export function labelPhrases(rawLabel: string): Candidate[] {
  const trimmed = rawLabel.trim();
  if (!trimmed || trimmed.endsWith(",")) return [];

  const rawPairs = tokenizePairs(trimmed);
  if (!rawPairs.length) return [];

  // Reject dangling multi-line wrap fragments ("charge at the", "of ownership", "a substance").
  const lastNorm = rawPairs[rawPairs.length - 1].norm;
  if (rawPairs.length >= 2 && STOPWORDS.has(lastNorm) && !/^(in|out|up|down|off|on)$/.test(lastNorm)) {
    return [];
  }
  if (rawPairs.length <= 2 && /^(of|a|an)$/.test(rawPairs[0].norm)) {
    return [];
  }

  // Strip leading list numbering ("1 · ", "3. ") without touching decimals ("0.1 mA").
  const cleaned = trimmed.replace(/^\d+\s*[·)–—]\s*|^\d+\.\s+/, "").trim();
  if (tokenizePairs(cleaned).length > MAX_LABEL_TOKENS) return [];

  const chunks = cleaned.includes("·")
    ? cleaned
        .split("·")
        .map((p) => p.trim())
        .filter(Boolean)
    : [cleaned];

  const out: Candidate[] = [];

  const addCandidate = (input: string) => {
    const s = input.replace(/^[\s,;:→←↑↓≈~<>±•-]+|[\s,;:→←↑↓≈~<>±•-]+$/g, "");
    if (!s) return;

    // Colon headings: "smart charging: cheaper for you, easier for the grid", "AC charging: on-board charger".
    const colonIdx = s.indexOf(":");
    if (colonIdx !== -1) {
      const head = s.slice(0, colonIdx).trim();
      const body = s.slice(colonIdx + 1).trim();
      const hp = tokenizePairs(head);
      if (head && !BAD_COLON_HEADS.has(head.toLowerCase()) && (hp.length >= 2 || (hp.length === 1 && hp[0].norm.length >= 4))) {
        addCandidate(head);
      }
      if (body && tokenizePairs(body).length <= 4) {
        addCandidate(body);
      }
      return;
    }

    // Parentheticals: "spot price (schematic)", "NaCl (rock salt)", "4 · Bidirectional charging (V2G / V2X)".
    const parens = Array.from(s.matchAll(/\(([^)]+)\)/g), (m) => m[1].trim());
    if (parens.length) {
      const main = s.replace(/\([^)]*\)/g, " ").trim();
      if (main) addCandidate(main);
      for (const p of parens) {
        if (!META_PARENS.has(p.toLowerCase()) && tokenizePairs(p).length <= 4) {
          addCandidate(p);
        }
      }
      return;
    }

    // Slash alternatives ("Aggregator/DSO", "V2G / V2X") while keeping codes/units ("GB/T", "Wh/kg") whole.
    if (s.includes("/") && !/^[A-Za-z0-9]+\/[A-Za-z0-9]$/.test(s)) {
      const parts = s
        .split("/")
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length >= 2 && parts.every((p) => p.length >= 2 && !UNITS.has(p.toLowerCase()))) {
        for (const p of parts) addCandidate(p);
        return;
      }
    }

    // Labels carrying a trailing/leading Greek symbol ("overpotential η", "intrinsic viscosity [η]", "nucleophile δ−"):
    // also match the base term when spoken without the symbol.
    if (STANDALONE_GREEK_RE.test(s)) {
      STANDALONE_GREEK_RE.lastIndex = 0;
      const noGreek = s.replace(STANDALONE_GREEK_RE, " ").trim();
      if (noGreek && noGreek !== s) {
        const ngp = tokenizePairs(noGreek);
        if (ngp.length >= 2 || (ngp.length === 1 && ngp[0].norm.length >= 6 && !GENERIC_SINGLE.has(ngp[0].norm))) {
          addCandidate(noGreek);
        }
      }
    }
    STANDALONE_GREEK_RE.lastIndex = 0;

    const pairs = tokenizePairs(s);
    if (!pairs.length || pairs.length > MAX_PHRASE_TOKENS) return;

    const meaningful = pairs.filter(isMeaningfulToken);
    if (!meaningful.length) {
      if (isUnitPhrase(pairs)) {
        out.push({ kind: "exact", tokens: pairs.map((p) => p.norm) });
      }
      return;
    }

    if (pairs.length === 1) {
      if (GENERIC_SINGLE.has(pairs[0].norm)) return;
      out.push({ kind: "exact", tokens: [pairs[0].norm] });
      return;
    }

    out.push({ kind: "phrase", tokens: pairs.map((p) => p.norm) });

    // Conjunction pairs ("sun & wind dip", "renewables + storage", "Solar + electric"):
    // allow the two key terms to appear nearby in either order.
    if ((s.includes("&") || s.includes("+")) && pairs.length <= 4 && meaningful.length >= 2) {
      const lr = s.split(/[&+]/);
      if (lr.length === 2) {
        const left = tokenizePairs(lr[0]).filter(isMeaningfulToken);
        const right = tokenizePairs(lr[1]).filter(isMeaningfulToken);
        const a = left[left.length - 1]?.norm;
        const b = right[0]?.norm;
        if (a && b && a !== b && a.length >= 3 && b.length >= 3 && !GENERIC_SINGLE.has(a) && !GENERIC_SINGLE.has(b)) {
          out.push({ kind: "pair", tokens: [a, b] });
        }
      }
    }
  };

  for (const chunk of chunks) addCandidate(chunk);
  return out;
}

function matchesCandidate(sentence: string[], { kind, tokens }: Candidate): boolean {
  const n = tokens.length;
  const m = sentence.length;
  if (kind === "exact") {
    outer: for (let i = 0; i + n <= m; i++) {
      for (let j = 0; j < n; j++) if (sentence[i + j] !== tokens[j]) continue outer;
      return true;
    }
    return false;
  }
  if (kind === "phrase") {
    // Match words in order allowing at most 1 intervening word (e.g. "distributed [energy] storage").
    for (let i = 0; i < m; i++) {
      if (sentence[i] !== tokens[0]) continue;
      let pos = i;
      let ok = true;
      for (let j = 1; j < n; j++) {
        if (pos + 1 < m && sentence[pos + 1] === tokens[j]) pos += 1;
        else if (pos + 2 < m && sentence[pos + 2] === tokens[j]) pos += 2;
        else {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    return false;
  }
  const [a, b] = tokens;
  for (let i = 0; i < m; i++) {
    if (sentence[i] !== a) continue;
    const lo = Math.max(0, i - 5);
    const hi = Math.min(m - 1, i + 5);
    for (let j = lo; j <= hi; j++) {
      if (j !== i && sentence[j] === b) return true;
    }
  }
  return false;
}

/** True when `spoken` mentions `label`. */
export function matchesLabel(spoken: string, label: string): boolean {
  const sentence = tokenizePairs(spoken).map((p) => p.norm);
  if (!sentence.length) return false;
  return labelPhrases(label).some((c) => matchesCandidate(sentence, c));
}

function isHiddenReveal(el: Element): boolean {
  let cur: Element | null = el.parentElement;
  while (cur) {
    if ((cur as HTMLElement).style?.pointerEvents === "none") return true;
    cur = cur.parentElement;
  }
  return false;
}

export const SPOT_CLASS = "bm-spot";

/** Mark every visible SVG label under `root` that the spoken sentence mentions; clears the rest. */
export function spotlight(root: Element, spoken: string) {
  const sentence = spoken ? tokenizePairs(spoken).map((p) => p.norm) : [];
  root.querySelectorAll("text").forEach((el) => {
    const active =
      sentence.length > 0 &&
      !isHiddenReveal(el) &&
      labelPhrases(el.textContent ?? "").some((c) => matchesCandidate(sentence, c));
    el.classList.toggle(SPOT_CLASS, active);
  });
}
