"""Recompute the published point estimates and sensitivity ranges in Python."""

import itertools
import json
import math
import statistics
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
with (ROOT / "data/employment-2025.json").open() as handle:
    employment = json.load(handle)
with (ROOT / "data/employment-national.json").open() as handle:
    national = json.load(handle)
assert set(national).isdisjoint(employment)
employment.update(national)
with (ROOT / "data/employment-territories.json").open() as handle:
    territory = json.load(handle)
assert set(territory).isdisjoint(employment)
employment.update(territory)
with (ROOT / "results/scenarios.json").open() as handle:
    release = json.load(handle)
inputs = json.loads(subprocess.check_output([
    "node", "-e", """const a = require('./model/cairme-model.js');
        const b = require('./model/cairme-country-model.js');
        console.log(JSON.stringify({countries:a.countries,roles:a.roles,manufacturing:b.manufacturing}));"""
], cwd=ROOT))


def weighted_rates(tasks):
    weight = sum(task["weight"] for task in tasks)
    substitution, assistance = 0, 0
    for task in tasks:
        capacity = task["weight"] / weight * task["capability"] * task["feasibility"]
        substitution += capacity * (1 - task["coupling"])
        assistance += capacity * task["coupling"]
    return substitution, assistance


def generate(code, scenario):
    number = len(scenario)
    for char in code:
        number = number * 31 + ord(char)
    while True:
        number = (1664525 * number + 1013904223) % 2**32
        yield number / 2**32


def close(actual, expected):
    if not math.isclose(actual, expected, rel_tol=1e-12, abs_tol=1e-9):
        raise AssertionError((actual, expected))


profiles = inputs["roles"]
services = [weighted_rates(profile) for name, profile in profiles.items()
            if name not in ("Agriculture / farm operations", "Other / describe my tasks")]
assert len(services) == 10
rates = [
    weighted_rates(profiles["Agriculture / farm operations"]),
    weighted_rates(inputs["manufacturing"]),
    tuple(statistics.mean(values) for values in zip(*services)),
]
access = {country["code"]: country["internet"] / 100 for country in inputs["countries"]}
territory_internet = statistics.median(access.values())
close(territory_internet * 100, release["territoryInternetBenchmark"])
access.update({code: territory_internet for code in territory})
multipliers = {"slower": .75, "central": 1, "faster": 1.25}
scenario_pairs = 0
central_ranges = []
assert set(access) == set(employment)
assert len(release["entries"]) == len(access) == 35

for country in release["entries"]:
    code = country["code"]
    data = employment[code]
    count = data["total"]
    if code in territory:
        weights = [weight if weight is not None else 0 for weight in data["sectorWeights"]]
    else:
        weights = [data[key] for key in ("agriculture", "industry", "services")]
        assert abs(count - sum(weights) - data.get("unclassified", 0)) <= 1
    assert country["baselinePeriod"] == data.get("period", "2025")
    weights = [value / sum(weights) for value in weights]
    assert country["baseline"] == count
    for scenario, m in multipliers.items():
        values = country["results"][scenario]

        def evaluate(growth, displacement, creation, scale):
            adoption = min(1, (.12 + .18 * access[code]) * (1 + growth)**5 * m)
            return [(count * weight * adoption * displacement * loss * scale,
                     count * weight * adoption * creation * new * scale)
                    for weight, (loss, new) in zip(weights, rates)]

        sectors = evaluate(.15, .45, .30, 1)
        gross, new = map(sum, zip(*sectors))
        close(gross, values["gross"])
        close(new, values["newWork"])
        close(new - gross, values["net"])
        close(gross / count, values["grossRate"])
        close(new / count, values["newWorkRate"])
        expected = dict(zip(("Agriculture", "Industry", "Services"), sectors))
        assert values["sectors"][0]["name"] == "Services"
        for sector in values["sectors"]:
            lost, created = expected[sector["name"]]
            close(lost, sector["gross"])
            close(created, sector["newWork"])
            close(created - lost, sector["net"])
        random = generate(code, scenario)
        draws = [list(map(sum, zip(*evaluate(.08 + .16 * next(random), .28 + .35 * next(random),
                                              .15 + .35 * next(random), .72 + .56 * next(random)))))
                 for _ in range(1600)]
        for counts, key in zip(zip(*draws), ("grossRange", "newWorkRange")):
            ordered = sorted(counts)
            close(ordered[159], values[key][0])
            close(ordered[1439], values[key][1])
        if scenario == "central":
            central_ranges.append(tuple(value / count for value in values["grossRange"]))
        scenario_pairs += 1

assert scenario_pairs == 105
for scenario in multipliers:
    employment_total = sum(row["baseline"] for row in release["entries"])
    gross_total = sum(row["results"][scenario]["gross"] for row in release["entries"])
    close(gross_total / employment_total, release["regional"][scenario]["grossRate"])
assert all(max(a, c) <= min(b, d) for (a, b), (c, d) in itertools.combinations(central_ranges, 2))
example = release["workingPaperExample"]
p = example["inputs"]
gross = p["baseline"] * p["exposure"] * p["adoption"] * p["substitution"]
close(gross, example["output"]["gross"])
close(gross * (1 - p["redeployment"]) - p["baseline"] * p["newWorkRate"], example["output"]["net"])
print("Reproduced 105 jurisdiction-scenario pairs and 168,000 draws. Verified sector counts, net change and the working-paper example.")
