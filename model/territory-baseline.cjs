function territoryBaseline(code, source, benchmarkInternet) {
  const weights = source.sectorWeights.map(weight => weight ?? 0);
  const classified = weights.reduce((sum, weight) => sum + weight, 0);
  if (!Number.isFinite(source.total) || source.total <= 0 || classified <= 0 ||
      weights.length !== 3 || weights.some(weight => !Number.isFinite(weight) || weight < 0)) {
    throw new Error("Invalid territory baseline for " + code);
  }
  return {
    code,
    name: source.name,
    internet: benchmarkInternet,
    shares: weights.map(weight => 100 * weight / classified),
  };
}

function benchmarkInternet(countries) {
  const access = countries.map(country => country.internet).sort((a, b) => a - b);
  return (access[Math.floor((access.length - 1) / 2)] + access[Math.floor(access.length / 2)]) / 2;
}

module.exports = { territoryBaseline, benchmarkInternet };
