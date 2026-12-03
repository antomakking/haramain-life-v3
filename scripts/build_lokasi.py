import json, re, os, sys, collections
repo, wil, csc = sys.argv[1], sys.argv[2], sys.argv[3]
out = os.path.join(repo, 'public/data/lokasi'); os.makedirs(os.path.join(out,'n'), exist_ok=True)
# Indonesia (Kepmendagri 300.2.2-2430/2025)
sql = open(wil, encoding='utf-8').read()
rows = re.findall(r"\('(\d{2}(?:\.\d{2})?)','((?:[^']|'')*)'\)", sql)
prov = {}; kab = collections.defaultdict(list)
for code, name in rows:
    name = name.replace("''", "'").strip()
    if len(code) == 2: prov[code] = name
    else: kab[code[:2]].append(name)
idn = [[prov[c], sorted(kab[c], key=lambda s: re.sub(r'^(Kabupaten|Kota) ', '', s))] for c in sorted(prov)]
assert len(idn) == 38 and sum(len(k) for _, k in idn) == 514
json.dump(idn, open(os.path.join(out, 'n/ID.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
# Luar negeri (dr5hn countries-states-cities via npm country-state-city)
countries = json.load(open(os.path.join(csc, 'country.json')))
states = json.load(open(os.path.join(csc, 'state.json')))
cities = json.load(open(os.path.join(csc, 'city.json')))
cmap = collections.defaultdict(lambda: collections.defaultdict(list))
for c in cities: cmap[c[1]][c[2]].append(c[0])
smap = collections.defaultdict(list)
for s in states: smap[s['countryCode']].append(s)
clist = []
for co in countries:
    iso = co['isoCode']; clist.append([iso, co['name']])
    if iso == 'ID': continue
    data = []
    for s in sorted(smap[iso], key=lambda s: s['name']):
        data.append([s['name'], sorted(set(cmap[iso].get(s['isoCode'], [])))])
    json.dump(data, open(os.path.join(out, f'n/{iso}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(clist, open(os.path.join(out, 'countries.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(clist), 'countries')
