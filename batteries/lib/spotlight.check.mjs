// Self-check for spotlight.ts: `node batteries/lib/spotlight.check.mjs` (Node 22.6+ strips the types).
import assert from "node:assert/strict";
import { matchesLabel, labelPhrases } from "./spotlight.ts";

// 1. #smart--when (the slide that sparked this audit)
const smartWhen =
  "The spot price of electricity changes every hour: low at night and when wind and sun are plentiful, high at the morning and evening peaks.";
assert.equal(matchesLabel(smartWhen, "spot price (schematic)"), true);
assert.equal(matchesLabel(smartWhen, "sun & wind dip"), true);
assert.equal(matchesLabel(smartWhen, "evening peak"), true);
assert.equal(matchesLabel(smartWhen, "hour of day"), false);
assert.equal(
  matchesLabel(
    "Smart charging moves the charging to cheap hours, which saves money and eases the load on the grid.",
    "smart charging: cheaper for you, easier for the grid",
  ),
  true,
);

// 2. Short acronyms, alphanumeric codes, chemical/polymer symbols, and units
assert.equal(matchesLabel("V2L, vehicle-to-load, powers a device directly.", "V2L"), true);
assert.equal(matchesLabel("V2B does the same for commercial buildings.", "V2B"), true);
assert.equal(matchesLabel("Smart charging without export is often called V1G.", "V1G"), true);
assert.equal(matchesLabel("GB/T is China's standard for both AC and DC.", "GB/T"), true);
assert.equal(matchesLabel("Level 1 is slow AC from a household socket.", "AC"), true);
assert.equal(matchesLabel("DC fast charging delivers 50 to 350 kW.", "DC"), true);
assert.equal(matchesLabel("With many EVs, that means higher peaks.", "EVs"), true);
assert.equal(matchesLabel("An EV sits in between.", "EVs"), true);
assert.equal(matchesLabel("0D defects are vacancies.", "0D"), true);
assert.equal(matchesLabel("The glass transition, Tg, is where the backbone rotates.", "Tg"), true);
assert.equal(matchesLabel("The number average, Mn, is total mass divided by chains.", "Mn"), true);
assert.equal(matchesLabel("Grid frequency must stay close to 50 Hz in Europe.", "50 Hz"), true);
assert.equal(matchesLabel("Just above the eutectic at 183 °C.", "183 °C"), true);
assert.equal(matchesLabel("1 µm particles versus 10 nm particles.", "1 µm"), true);

// 3. Decimals must NOT be mangled by leading-number stripping
assert.equal(matchesLabel("About 1 mA through the body, you just feel it.", "0.1 mA"), false);
assert.equal(matchesLabel("About 0.1 mA through the body.", "0.1 mA"), true);
assert.equal(matchesLabel("Its 1.1 eV gap is below 1.7 eV.", "1.1 eV"), true);

// 4. Parentheticals, numbering, slashes, middle dots, Greek symbols, UK/US spelling, -es plurals
assert.equal(matchesLabel("NaCl has the rock salt structure.", "NaCl (rock salt)"), true);
assert.equal(matchesLabel("This is the rock salt structure.", "NaCl (rock salt)"), true);
assert.equal(matchesLabel("Hand control to the aggregator or DSO.", "Aggregator/DSO"), true);
assert.equal(matchesLabel("For peak shaving, load balancing and voltage support.", "peak shaving · load balancing · voltage support · reserves"), true);
assert.equal(matchesLabel("The Butler Volmer equation links current to overpotential.", "overpotential η"), true);
assert.equal(matchesLabel("Ethylene polymerises to polyethylene.", "polymerize"), true);
assert.equal(matchesLabel("Copper losses grow as current squared.", "Copper loss"), true);
assert.equal(matchesLabel("Cars become distributed energy storage.", "distributed storage"), true);
assert.equal(matchesLabel("The airport as a regional energy hub.", "airport as regional energy hub"), true);
assert.equal(matchesLabel("With renewable energy, storage and electrified ground operations.", "renewables + storage"), true);

// 5. False positives that MUST NOT match
assert.equal(matchesLabel("Delta H m times delta T over T m.", "time →"), false);
assert.equal(matchesLabel("The second law makes electricity precious.", "seconds"), false);
assert.equal(matchesLabel("Capacitors work for a few seconds.", "seconds"), true);
assert.equal(matchesLabel("Pumped hydro stores for days.", "days"), true);
assert.equal(matchesLabel("A car parked 90% of the day.", "day"), false);
assert.equal(matchesLabel("Neutrons also carry a spin.", "Also"), false);
assert.equal(matchesLabel("Peak positions give the d spacings.", "gives"), false);
assert.equal(matchesLabel("A light sulfur network makes it elastic.", "makes"), false);
assert.equal(matchesLabel("Charging comes in three levels.", "Level"), false);
assert.equal(matchesLabel("Can push power back during high demand.", "High"), false);
assert.equal(matchesLabel("Behind the meter, a household charges at the cheapest night hours.", "charge at the"), false);
assert.equal(matchesLabel("Lowers the total cost of ownership.", "of ownership"), false);
assert.equal(matchesLabel("Politics steers it all through regulation and funding.", "regulation,"), false);
assert.equal(matchesLabel("36 V across 1, 3 and 2 kΩ gives 6 mA.", "V"), false);
assert.equal(matchesLabel("Mixing equal amounts of two small molecules.", "small + small"), false);
assert.equal(matchesLabel("GB/T is China's standard for both AC and DC.", "AC + 2 DC pins · global"), false);
assert.deepEqual(labelPhrases("a substance"), []);

console.log("spotlight checks passed");
