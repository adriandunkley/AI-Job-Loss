const sectorKeys = ["agriculture", "industry", "services"];

/**
 * Feed a single ILO vintage into the published model. The three reported
 * sector totals can differ from the headline total by one person due to rounding.
 */
function applyEmploymentBaseline(country, baseline) {
  if (!Number.isFinite(baseline.total) || baseline.total <= 0) {
    throw new Error("Baseline employment must be positive for " + country.code);
  }
  const counts = sectorKeys.map(key => baseline[key]);
  if (counts.some(count => !Number.isFinite(count) || count <= 0)) {
    throw new Error("Missing sector employment for " + country.code);
  }
  const sectorTotal = counts.reduce((sum, count) => sum + count, 0);
  if (Math.abs(sectorTotal - baseline.total) > 1) {
    throw new Error("Sector employment does not match the baseline for " + country.code);
  }
  return { ...country, shares: counts.map(count => 100 * count / sectorTotal) };
}

function scaleJobCounts(estimate, total) {
  return {
    gross: estimate.displaced * total,
    newWork: estimate.created * total,
    net: (estimate.created - estimate.displaced) * total,
    grossRange: estimate.interval.map(rate => rate * total),
    sectors: estimate.sectors.map(sector => ({
      name: sector.name,
      share: sector.employmentShare,
      gross: sector.displaced * total,
      newWork: sector.created * total,
      net: (sector.created - sector.displaced) * total,
      lossRate: sector.displaced / sector.employmentShare,
    })).sort((a, b) => b.gross - a.gross),
  };
}

module.exports = { applyEmploymentBaseline, scaleJobCounts };
