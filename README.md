# Caribbean AI Job Loss Risk

Five-year scenarios for AI-related job displacement and new work across the Caribbean. The model covers all 35 jurisdictions in CAIA’s regional comparison, including 16 sovereign countries and 19 territories. Select a scenario or country on the [live comparison](https://caribbeanaiassociation.com/ai-job-loss-risk).

Adrian Dunkley’s [Work Pressure Model working paper](https://caribbeanaiassociation.com/research/archive/job-loss-model/) is available to read online. It describes a separate organisation-level calculator and a three-year worked example. The archived paper and the country model have different units and assumptions.

## Reproduce the results

From the repository root, run the following commands with Node.js 20 or later and Python 3.10 or later. Both scripts run offline with the files in the repository.

```sh
node scripts/reproduce.cjs --check
python3 scripts/audit.py
```

Run `node scripts/reproduce.cjs` to write a fresh JSON result to standard output. The [released results](results/scenarios.json) include three scenarios, country and sector estimates, gross displacement ranges, and the paper’s worked example. The [employment baseline](data/employment-2025.json) covers 12 countries. The [national sources](data/employment-national.json) cover Antigua and Barbuda, Dominica, Grenada and Saint Kitts and Nevis.

## Interpret the job counts

The 2025 to 2030 scenario uses the ILO’s November 2026 employment release for 12 countries and national statistics of different vintages for four. The regional rate is weighted by the reported baselines. Read the baseline date and coverage alongside each result. The [territory data](data/employment-territories.json) use census, payroll and household sources. Territories share one adoption assumption, based on the median internet-access input of the 16 sovereign countries.

A negative net change means the scenario produces fewer new jobs than displaced jobs. Figures are scenario-based job equivalents, with baseline employment measured in people. The scenarios do not count observed layoffs, forecast the unemployment rate or show who would fill new jobs. They cannot distinguish industries within the three broad sectors.

[Read the methodology, data provenance and validation results](docs/methodology.md).
