"""Extract the exact 2025 employment inputs for the CAIA country model."""

import argparse
import csv
import hashlib
import io
import json
from decimal import Decimal
from pathlib import Path

SOURCE_SHA256 = "b631ba9f4cd6206b08a8384d276098e1980e3360a4fa918ef15c25ee94cfb707"
CODES = set("BHS BLZ BRB CUB DOM GUY HTI JAM LCA SUR TTO VCT".split())
SECTORS = ("total", "agriculture", "industry", "services")

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("snapshot", type=Path)
args = parser.parse_args()
data = args.snapshot.read_bytes()
if hashlib.sha256(data).hexdigest() != SOURCE_SHA256:
    raise SystemExit("The snapshot does not match the published input hash.")

inputs = {}
for row in csv.DictReader(io.StringIO(data.decode("utf-8-sig"))):
    code, sector = row["area_code"], row["sector"]
    if (row["year"], row["sex"], row["area_type"]) != ("2025", "total", "country"):
        continue
    if code not in CODES or sector not in SECTORS:
        continue
    values = inputs.setdefault(code, {})
    if sector in values:
        raise ValueError(f"Duplicate row for {code}, {sector}")
    people = Decimal(row["employment_thousands"]) * 1000
    if people != people.to_integral_value() or people <= 0:
        raise ValueError(f"Invalid employment count for {code}, {sector}")
    values[sector] = int(people)

if set(inputs) != CODES or any(set(row) != set(SECTORS) for row in inputs.values()):
    raise ValueError("Missing baseline inputs")
ordered = {code: {sector: inputs[code][sector] for sector in SECTORS} for code in sorted(inputs)}
print(json.dumps(ordered, indent=2))
