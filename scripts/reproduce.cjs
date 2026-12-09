const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { countries, project } = require("../model/cairme-country-model.js");
const { applyEmploymentBaseline, scaleJobCounts } = require("../model/job-counts.cjs");
const { jlm } = require("../model/models.js");
const employment = require("../data/employment-2025.json");

const scenarios = ["slower", "central", "faster"];
const entries = countries.map(country => {
  if (!Object.hasOwn(employment, country.code)) return { code: country.code, name: country.name, status: "missing comparable sector inputs" };
  const baseline = employment[country.code];
  const updated = applyEmploymentBaseline(country, baseline);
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
  return { code: country.code, name: country.name, baseline: baseline.total, results };
});
const examples = {
  workforce: { baseline: 10000, exposure: .29, adoption: .5, substitution: .3, redeployment: .5, newWorkRate: .01 },
};
const result = jlm({ n: 10000, e: .29, a: .5, s: .3, r: .5, g: .01 });
assert.deepEqual(result, { gross: 435, redep: 217.5, newJobs: 100, net: 117.5 });
assert.equal(entries.filter(row => row.results).length, 12);
assert.equal(entries.filter(row => !row.results).length, 4);
const output = JSON.stringify({ employmentYear: 2025, horizonYears: 5, simulationDrawsPerScenario: 1600, entries, workingPaperExample: { inputs: examples.workforce, output: result } }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  assert.equal(output, readFileSync(join(__dirname, "../results/scenarios.json"), "utf8"));
  console.log("Verified all 36 country-scenario results, sector sums and the working-paper example.");
} else {
  process.stdout.write(output);
}
