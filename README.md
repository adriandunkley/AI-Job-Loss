# Caribbean AI Job Loss Risk

Five-year scenarios for AI-related job displacement and new work across the Caribbean. The model covers 12 countries with comparable employment data. Select a scenario or country on the [live comparison](https://caribbeanaiassociation.com/ai-job-loss-risk).

Adrian Dunkley’s [Work Pressure Model working paper](https://caribbeanaiassociation.com/research/archive/job-loss-model/) is available to read online. It describes a separate organisation-level calculator and a three-year worked example. The archived paper and the country model have different units and assumptions.

## Reproduce the results

From the repository root, run the following commands with Node.js 20 or later and Python 3.10 or later. Both scripts run offline with the files in the repository.

```sh
node scripts/reproduce.cjs --check
python3 scripts/audit.py
```

Run `node scripts/reproduce.cjs` to write a fresh JSON result to standard output. The [released results](results/scenarios.json) include three scenarios, country and sector estimates, gross displacement ranges, and the paper’s worked example. The [employment baseline](data/employment-2025.json) is a small extract of the public ILO data, in employed persons.

## Interpret the job counts

The new estimates use the ILO’s November 2026 modelled employment series for reference year 2025. Both total employment and sector weights use that release. Older versions of the country chart used the World Bank’s earlier ILO sector shares. The adoption, displacement and new-work assumptions remain the same.

A negative net change means the scenario produces fewer new jobs than displaced jobs. Figures are scenario-based job equivalents, with baseline employment measured in people. The scenarios do not count observed layoffs, forecast the unemployment rate or show who would fill new jobs. They cannot distinguish industries within the three broad sectors.

[Read the methodology, data provenance and validation results](docs/methodology.md).
