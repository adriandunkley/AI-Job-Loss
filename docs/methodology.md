# Methodology and validation

## Source and coverage

The country comparison extends CAIA’s published five-year country model. The original [country code](https://github.com/caribbeanai/Caribbean-AI-Association/blob/3df3d78c2cdb0bbbe2647332ab80acf34110dfb2/public/research/observatory/results/cairme-country-model.js), [task profiles](https://github.com/caribbeanai/Caribbean-AI-Association/blob/3df3d78c2cdb0bbbe2647332ab80acf34110dfb2/public/research/observatory/results/cairme-model.js), and [working-paper calculator](https://github.com/caribbeanai/Caribbean-AI-Association/blob/3df3d78c2cdb0bbbe2647332ab80acf34110dfb2/public/research/observatory/models.js) are preserved under `model/`. The new baseline is applied by `model/job-counts.cjs`.

Employment data for 12 countries are from [ILO Modelled Estimates (ILOEST)](https://ilostat.ilo.org/databases/iloest/), indicator `EMP_2EMP_SEX_ECO_NB_A`, “Employment by sex and economic activity”, November 2026 release. The extract selects reference year 2025, both sexes, and the total, agriculture, industry and services rows. The underlying table reports thousands of employed persons. The repository converts those figures to people. The study used the [pinned CSV mirror](https://github.com/datasets/employment-by-sector/blob/30b3523eed7a4baf31c5ec310fbb42bad193f820/data/employment-by-sector.csv). The hash in `scripts/extract-employment.py` identifies the exact snapshot and the script reproduces the extract. ILO credits and source metadata appear in the [mirror documentation](https://github.com/datasets/employment-by-sector/tree/30b3523eed7a4baf31c5ec310fbb42bad193f820).

The country denominator is the headline employment total or employment-record count reported by the source. The sector weights use classified records only. The model assumes unclassified records have the same mix as classified records. Reported rows can differ from the total by one record due to rounding. The original [World Bank internet-use inputs](https://data.worldbank.org/indicator/IT.NET.USER.ZS) are retained. The model uses 2024 figures rounded to whole percentages, except for Suriname, where it uses 2023.

The comparison covers all 16 sovereign countries in the study frame. The [national-source data](../data/employment-national.json) list the source, period, count and unclassified residual for Antigua and Barbuda (2018 labour force survey), Dominica (2011 census), Grenada (Q2 2025 labour force survey) and Saint Kitts and Nevis (2017 social security records). Economic activity is grouped into agriculture and fishing, industry including construction and utilities, and services. Antigua and Barbuda combines a small group of respondents without reported industries with mining, so that combined group stays unclassified. Grenada leaves about 16% of records unclassified. Saint Kitts and Nevis uses registered employment, which differs from a household estimate of all employed people. Older data and different coverage make these four estimates indicative. Territories are outside the sovereign-country comparison.

The horizon runs from 2025 to 2030. The model uses the reported national employment baselines where an ILO figure is absent and does not project them forward. For each scenario the regional rate is the sum of gross jobs displaced divided by the sum of country baseline counts. Under the central assumptions the rate is about 4.6%.

## Calculations

Let \(E\) denote the reported employment baseline and \(w_s\) the share in sector \(s\). Task scores combine assigned task weights, AI capability, feasibility and the degree of human involvement. Each sector has a substitutable rate \(S_s\) and AI-assisted rate \(U_s\). Services use ten example roles with equal weights. These are shared task profiles and contain no country-specific industry or occupation mix.

Five-year adoption \(A\) is the lesser of one and \((0.12 + 0.18 I)(1+g)^5 m\), where \(I\) is the fraction of people using the internet, \(g\) is the assumed adoption growth rate and \(m\) is the scenario multiplier. The central assumptions use \(g=0.15\), \(m=1\), displacement factor \(d=0.45\) and new-work factor \(c=0.30\). Slower and faster adoption use multipliers of 0.75 and 1.25. Population internet use is a proxy input and does not measure workplace adoption.

- Estimated sector job loss is \(E w_s A d S_s\).
- Estimated sector jobs created are \(E w_s A c U_s\).
- Net job change is jobs created minus job losses, summed across sectors. A negative value means fewer jobs in the scenario.
- A sector loss rate divides its loss by its normalized sector baseline \(E w_s\). The site identifies the largest absolute sector loss and also shows the within-sector rate.

The chart uses fixed linear axes and central-scenario median dividers. The ranking orders countries by gross loss rate, which permits comparison across different workforce sizes. The expanded site reports job counts to the nearest 100. Separately rounded totals can differ from arithmetic on the displayed values.

## Sensitivity and validation

The code uses 1,600 parameter draws per country and adoption scenario. Draws vary growth, displacement, new-work capture and a task multiplier. The published gross and new-work ranges use the 10th and 90th percentiles of separate outcome distributions. They describe sensitivity to chosen inputs and do not estimate forecast confidence. The two marginal intervals should not be subtracted to obtain a net interval.

An independent Python calculation reproduces the point estimates, sector contributions, and all 76,800 draws with the released inputs. The checks cover the employment conversion, sector sums, the sign of the net change, and the coverage rules. All 120 country pairs have overlapping central gross displacement **rate** ranges. Services have the largest modeled job-loss count in all 16 countries. The model assigns the same three sector profiles across countries, so that finding reflects the chosen profiles and the size of each sector. It does not distinguish tourism, finance, public administration or other industries within services.

The separate [archived working paper](https://caribbeanaiassociation.com/research/archive/job-loss-model/) has a worked example of 117.5 full-time equivalents of net work pressure on a 10,000-FTE base over three years. Its output is reproduced without applying the country model. The paper’s occupation evidence comes from the [ILO occupational exposure study and supplementary source](https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure). The occupation scores describe task exposure.

Predictive validation would require observed employer adoption, paid hours, hiring, departures and redeployment over time at a comparable industry level. The scenario model does not estimate changes in wages, migration, output demand or an unemployment rate.
