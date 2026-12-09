const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { countries, project } = require("../model/cairme-country-model.js");
const { applyEmploymentBaseline, scaleJobCounts } = require("../model/job-counts.cjs");
const { jlm } = require("../model/models.js");
const iloEmployment = require("../data/employment-2025.json");
const territoryEmployment = require("../data/employment-territories.json");
const { territoryBaseline, benchmarkInternet } = require("../model/territory-baseline.cjs");
const territoryInternet = benchmarkInternet(countries);
const nationalEmployment = require("../data/employment-national.json");

const scenarios = ["slower", "central", "faster"];
const territoryCountries = Object.entries(territoryEmployment)
  .map(([code, source]) => territoryBaseline(code, source, territoryInternet));
const entries = [...countries, ...territoryCountries].map(country => {
  const national = nationalEmployment[country.code];
  const territory = territoryEmployment[country.code];
  const baseline = territory ?? national ?? iloEmployment[country.code];
  assert.ok(baseline, "Missing employment baseline for " + country.code);
  const updated = territory ? country : applyEmploymentBaseline(country, baseline);
  const results = Object.fromEntries(scenarios.map(scenario => {
    const estimate = project(updated, scenario);
    const counts = scaleJobCounts(estimate, baseline.total);
    assert.ok(Math.abs(counts.gross - counts.sectors.reduce((sum, row) => sum + row.gross, 0)) < 1e-8);
    assert.ok(Math.abs(counts.newWork - counts.sectors.reduce((sum, row) => sum + row.newWork, 0)) < 1e-8);
    assert.ok(Math.abs(counts.net - (counts.newWork - counts.gross)) < 1e-8);
    return [scenario, {
      grossRate: estimate.displaced, newWorkRate: estimate.created, adoptionRate: estimate.adoption,
      newWorkRange: estimate.creationInterval.map(rate => rate * baseline.total),
      ...counts,
    }];
  }));
  return { code: country.code, name: country.name, baseline: baseline.total, baselinePeriod: (territory ?? national)?.period ?? "2025", baselineUnit: (territory ?? national)?.unit ?? "employed people", kind: territory ? "territory" : "country", results };
});
const examples = {
  workforce: { baseline: 10000, exposure: .29, adoption: .5, substitution: .3, redeployment: .5, newWorkRate: .01 },
};
const result = jlm({ n: 10000, e: .29, a: .5, s: .3, r: .5, g: .01 });
assert.deepEqual(result, { gross: 435, redep: 217.5, newJobs: 100, net: 117.5 });
assert.equal(entries.length, 35);
assert.equal(territoryCountries.length, 19);
const regional = Object.fromEntries(scenarios.map(scenario => {
  const employment = entries.reduce((sum, row) => sum + row.baseline, 0);
  const gross = entries.reduce((sum, row) => sum + row.results[scenario].gross, 0);
  return [scenario, { employment, gross, grossRate: gross / employment }];
}));
const output = JSON.stringify({ scenarioStart: 2025, scenarioEnd: 2030, horizonYears: 5, simulationDrawsPerScenario: 1600, territoryInternetBenchmark: territoryInternet, regional, entries, workingPaperExample: { inputs: examples.workforce, output: result } }) + "\n";
if (process.argv.includes("--check")) {
  assert.equal(output, readFileSync(join(__dirname, "../results/scenarios.json"), "utf8"));
  console.log("Verified all 105 jurisdiction-scenario results, sector sums and the working-paper example.");
} else {
  process.stdout.write(output);
}
