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

# Arab Saudi: dikurasi manual — 13 wilayah (mintaqah, setara provinsi) dan kota/muhafazah utamanya.
# Data dr5hn untuk SA tercampur (mis. Abha tercatat di wilayah Makkah), jadi diganti.
SA = [
    ['Wilayah Makkah', ['Makkah', 'Jeddah', 'Taif', 'Rabigh', 'Al-Jumum', 'Khulais', 'Al-Kamil', 'Bahrah', 'Al-Lith', 'Al-Qunfudhah', 'Adham', 'Al-Ardiyat', 'Maysan', 'Al-Khurmah', 'Ranyah', 'Turabah', 'Al-Muwayh']],
    ['Wilayah Madinah', ['Madinah', 'Yanbu', 'Al-Ula', 'Badr', 'Khaybar', 'Al-Hanakiyah', 'Al-Mahd', "Wadi al-Fara'", 'Al-Ais']],
    ['Wilayah Riyadh', ['Riyadh', 'Ad-Diriyah', 'Al-Kharj', 'Ad-Dawadimi', "Al-Majma'ah", "Al-Quway'iyah", 'Wadi ad-Dawasir', 'Al-Aflaj', 'Az-Zulfi', 'Shaqra', 'Hautat Bani Tamim', 'Afif', 'As-Sulayyil', 'Dhurma', 'Al-Muzahimiyah', 'Rumah', 'Thadiq', 'Huraymila', 'Al-Hariq', 'Al-Ghat', 'Marat']],
    ['Wilayah Timur (Asy-Syarqiyah)', ['Dammam', 'Al-Khobar', 'Dhahran', 'Al-Ahsa (Hofuf)', 'Al-Jubail', 'Al-Qatif', 'Hafar al-Batin', 'Al-Khafji', 'Ras Tanura', 'Abqaiq', "An-Nu'ayriyah", 'Qaryat al-Ulya']],
    ['Wilayah Al-Qassim', ['Buraidah', 'Unaizah', 'Ar-Rass', 'Al-Bukayriyah', "Al-Badai'", 'Al-Mithnab', 'Riyadh al-Khabra', 'Uyun al-Jiwa', 'Al-Asyah']],
    ['Wilayah Asir', ['Abha', 'Khamis Mushait', 'Bisha', 'An-Namas', 'Muhayil', 'Sarat Abidah', 'Tathlith', 'Rijal Alma', 'Ahad Rufaidah', 'Dhahran al-Janub', 'Balqarn', 'Al-Majardah']],
    ['Wilayah Tabuk', ['Tabuk', 'Al-Wajh', 'Duba', 'Umluj', 'Tayma', 'Haql']],
    ["Wilayah Ha'il", ["Ha'il", "Baqa'a", 'Al-Ghazalah', 'Asy-Syinan', 'Mawqaq', "Samira'"]],
    ['Wilayah Perbatasan Utara', ['Arar', 'Rafha', 'Turaif', 'Al-Uwayqilah']],
    ['Wilayah Jazan', ['Jazan', 'Sabya', 'Abu Arish', 'Samtah', 'Ahad al-Masarihah', 'Ad-Dayer', 'Baish', 'Al-Aridhah', 'Farasan', 'Ad-Darb', 'Al-Harth', 'Damad', 'Al-Aidabi']],
    ['Wilayah Najran', ['Najran', 'Sharurah', 'Hubuna', 'Badr al-Janub', 'Yadamah', 'Thar', 'Khubash']],
    ['Wilayah Al-Bahah', ['Al-Bahah', 'Baljurashi', 'Al-Mandaq', 'Al-Mikhwah', 'Al-Aqiq', 'Qilwah', 'Al-Qara', 'Bani Hasan']],
    ['Wilayah Al-Jauf', ['Sakaka', 'Dumat al-Jandal', 'Al-Qurayyat', 'Tabarjal']],
]
json.dump(SA, open(os.path.join(out, 'n/SA.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('SA curated:', len(SA), 'wilayah')
