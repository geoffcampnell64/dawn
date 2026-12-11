"""CTBT International Monitoring System stations -> motion/src/p2b/ims.json (the L51 'a treaty can rest on evidence' beat).
Usage: python3 -I tools/data/export_ims_stations.py [ROOT]

Input: data/ims_stations.csv, one row per IMS station, header: code,lat,lon,country[,name]
  code    = treaty code from Annex 1 to the Protocol of the CTBT (PS1..PS50, AS1..AS120, HA1..HA11, IS1..IS60, RN1..RN80)
            or the CTBTO station profiles; the type is read from its prefix.
  lat/lon = decimal degrees (south / west negative), as published by the CTBTO (Annex 1, or the refined coordinates
            in the CTBTO IMS map / station profiles).
  country = the hosting State as named in Annex 1 (e.g. 'United States of America', 'China').
Source to fill it from: CTBTO, Annex 1 to the Protocol (treaty text) or www.ctbto.org station profiles / IMS map
(ctbto.org/sites/default/files/2022-08/ims_map.pdf); Columbia LDEO table res/pi/Monitoring/IMS/table.html.
No row is ever invented: when the CSV is missing, ims.json is written empty and the shot keeps its old tally.

Output rows: [lat, lon, type, host] with type in PS AS HA IS RN (or IMS when the source gives only a facility number, as
the CTBTO map PDF does) and host 'US' | 'CN' | '' (rounded to 0.01 deg). A blank host is left blank here; Map.tsx then finds
the US and China stations by territory (world-atlas 50m) and labels them without a count."""
import csv, json, re, sys
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'data/ims_stations.csv', ROOT / 'motion/src/p2b/ims.json'
HOST = {'united states': 'US', 'united states of america': 'US', 'usa': 'US', 'us': 'US', 'china': 'CN', "people's republic of china": 'CN'}


def main():
    if not SRC.exists():
        OUT.write_text('[]'); print(f'{SRC.relative_to(ROOT)} missing: wrote an empty {OUT.relative_to(ROOT)} (beat off)'); return
    rows, seen = [], set()
    for r in csv.DictReader(open(SRC, encoding='utf-8-sig')):
        m = re.fullmatch(r'\s*(PS|AS|HA|IS|RN|IMS)\s*(\d+)\s*', r['code'].upper())   # IMSnnn = map PDF facility, type not given
        if not m: raise SystemExit(f'bad code {r["code"]!r}')
        key = m.group(1) + m.group(2)
        if key in seen: raise SystemExit(f'duplicate {key}')
        seen.add(key)
        la, lo = float(r['lat']), float(r['lon'])
        assert -90 <= la <= 90 and -180 <= lo <= 180, key
        rows.append([round(la, 2), round(lo, 2), m.group(1), HOST.get(r['country'].strip().lower(), '')])
    n = {t: sum(1 for x in rows if x[2] == t) for t in ('PS', 'AS', 'HA', 'IS', 'RN', 'IMS')}
    OUT.write_text(json.dumps(rows, separators=(',', ':')))
    print(f'{len(rows)} stations {n}; US {sum(x[3] == "US" for x in rows)}, China {sum(x[3] == "CN" for x in rows)} -> {OUT.relative_to(ROOT)}')
    if len(rows) != 321: print('note: the treaty lists 321 stations (50 PS, 120 AS, 11 HA, 60 IS, 80 RN)')


if __name__ == '__main__':
    main()
