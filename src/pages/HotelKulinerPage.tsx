/**
 * Hotel & Kuliner: semua hotel / tempat makan dalam radius 10 km dari Ka'bah atau
 * Masjid Nabawi, dari OpenStreetMap (lewat /api/places). Kuliner dikelompokkan
 * menurut asal masakan. Bila data OSM gagal dimuat, tampil daftar pilihan bawaan.
 */
import { useEffect, useMemo, useState } from 'react';
import { Clock, Footprints, Globe, Info, MapPin, Navigation, Phone, Search, Star } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import type { City } from '../lib/prayer';
import type { MapPoi } from '../data/portal';
import { HARAM_POINT, PLACES, distanceM, mapsLink, routeLink, type PlaceKind } from '../data/hotelKuliner';
import { FOOD_GROUPS, HOTEL_GROUPS, foodGroup, hotelGroup, type FoodGroup, type HotelGroup } from '../data/placeClass';
import { cachedPlaces, fetchPlaces, type OsmPlace } from '../lib/places';
import { LeafletMap } from '../components/LeafletMap';
import { PageHeader } from '../components/PageHeader';
import { Chips, CityToggle, Page, SectionTitle } from '../components/ui';
import { SectionTabs } from '../components/SectionTabs';
import { Navigate } from 'react-router';

const PAGE = 30;

/** Bentuk seragam untuk data OSM maupun daftar bawaan. */
interface Item {
  id: string;
  name: string;
  arabic: string | null;
  coords: [number, number];
  dist: number;
  group: FoodGroup | HotelGroup;
  label: string;
  stars: number | null;
  cuisine: string | null;
  phone: string | null;
  website: string | null;
  hours: string | null;
  desc?: string;
}

function fmtDistance(m: number) {
  return m < 1000 ? `±${Math.round(m / 10) * 10} m` : `±${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

const CUISINE_ID: Record<string, string> = {
  regional: 'lokal Saudi',
  arab: 'Arab',
  arabic: 'Arab',
  coffee_shop: 'kopi',
  chicken: 'ayam',
  fried_chicken: 'ayam goreng',
  burger: 'burger',
  pizza: 'pizza',
  seafood: 'seafood',
  fish: 'ikan',
  sandwich: 'sandwich',
  kebab: 'kebab',
  grill: 'panggangan',
  dessert: 'dessert',
  juice: 'jus',
  indian: 'India',
  pakistani: 'Pakistan',
  turkish: 'Turki',
  syrian: 'Suriah',
  lebanese: 'Lebanon',
  yemeni: 'Yaman',
  chinese: 'Cina',
  indonesian: 'Indonesia',
  malaysian: 'Malaysia',
};

const cuisineText = (c: string | null) =>
  c
    ? c
        .split(';')
        .map((x) => x.trim().toLowerCase())
        .filter((x) => x && x !== 'fast_food')
        .slice(0, 3)
        .map((x) => CUISINE_ID[x] ?? x.replace(/_/g, ' '))
        .join(', ')
    : '';

function PlaceCard({ p, no, selected, onFocus, kind, cityName }: { p: Item; no: number; selected: boolean; onFocus: () => void; kind: PlaceKind; cityName: string }) {
  const walkMin = Math.max(1, Math.round((p.dist * 1.3) / 75));
  const cuisine = cuisineText(p.cuisine);
  return (
    <article
      id={`hk-${p.id}`}
      onFocus={onFocus}
      onClick={onFocus}
      className={`flex flex-col gap-2 rounded-[20px] border bg-white p-4 ${selected ? 'border-gold' : 'border-line'}`}
    >
      <div className="flex items-start gap-3">
        <span className={`flex h-9 min-w-9 shrink-0 items-center justify-center rounded-xl px-1 text-sm font-extrabold text-white ${kind === 'hotel' ? 'bg-[#1D5C8C]' : 'bg-[#C2571B]'}`}>
          {no}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[15px] leading-snug font-extrabold" dir="auto">
            {p.name}
          </h3>
          {p.arabic && (
            <p dir="rtl" lang="ar" className="m-0 font-arabic text-[15px] text-pine">
              {p.arabic}
            </p>
          )}
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className="rounded-lg bg-sand px-2 py-0.5 text-[11px] font-bold">{p.label}</span>
            {p.stars && (
              <span className="flex items-center gap-0.5 rounded-lg border border-line px-2 py-0.5 text-[11px] font-bold text-[#8A5A00]">
                {p.stars} <Star aria-hidden size={11} className="fill-current" />
              </span>
            )}
            {cuisine && <span className="rounded-lg border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">{cuisine}</span>}
          </div>
        </div>
      </div>
      <p className="m-0 flex items-center gap-1.5 text-xs font-bold text-pine">
        <Footprints aria-hidden size={14} className="shrink-0" />
        {fmtDistance(p.dist)} ke {cityName === 'Makkah' ? 'Masjidil Haram' : 'Masjid Nabawi'}
        {p.dist < 3000 && <span className="font-semibold text-muted">· ±{walkMin} menit jalan kaki</span>}
      </p>
      {p.hours && (
        <p className="m-0 flex items-center gap-1.5 text-xs text-muted">
          <Clock aria-hidden size={13} className="shrink-0" /> {p.hours === '24/7' ? 'Buka 24 jam' : p.hours}
        </p>
      )}
      {p.desc && <p className="m-0 text-[13px] leading-relaxed">{p.desc}</p>}
      <div className="grid grid-cols-2 gap-2">
        <a href={mapsLink(p.coords)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ink text-[13px] font-bold text-white no-underline">
          <MapPin aria-hidden size={16} className="text-gold" /> Lokasi di Maps
        </a>
        <a href={routeLink(p.coords)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-ink no-underline">
          <Navigation aria-hidden size={15} /> Rute
        </a>
      </div>
      {(p.phone || p.website) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {p.phone && (
            <a href={`tel:${p.phone.split(';')[0].replace(/[^\d+]/g, '')}`} className="flex items-center gap-1 text-xs font-bold text-pine no-underline">
              <Phone aria-hidden size={13} /> {p.phone.split(';')[0]}
            </a>
          )}
          {p.website && /^https?:\/\//.test(p.website) && (
            <a href={p.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-bold text-pine no-underline">
              <Globe aria-hidden size={13} /> Situs web
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default function HotelKulinerPage({ kind = 'hotel' }: { kind?: PlaceKind }) {
  const { lang } = useI18n();
  const app = useAppState();
  const [city, setCity] = useState<City>(app.city);
  const [selected, setSelected] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, OsmPlace[] | 'error' | undefined>>({});
  const [group, setGroup] = useState<string>('all');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);
  const cityName = city === 'makkah' ? 'Makkah' : 'Madinah';
  const k = `${city}:${kind}`;

  // Pindah tab Hotel/Kuliner: kembalikan filter & halaman ke awal
  useEffect(() => {
    setSelected(null);
    setGroup('all');
    setShown(PAGE);
    setQ('');
  }, [kind]);

  useEffect(() => {
    if (data[k] !== undefined && data[k] !== 'error') return;
    const cached = cachedPlaces(city, kind);
    if (cached) setData((d) => ({ ...d, [k]: cached }));
    fetchPlaces(city, kind)
      .then((p) => setData((d) => ({ ...d, [k]: p })))
      .catch(() => setData((d) => (d[k] && d[k] !== 'error' ? d : { ...d, [k]: 'error' })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);

  const raw = data[k];
  const fromOsm = Array.isArray(raw);

  const items: Item[] = useMemo(() => {
    if (Array.isArray(raw))
      return raw.map((p) => {
        const g = kind === 'kuliner' ? foodGroup(p) : hotelGroup(p.type);
        const def = (kind === 'kuliner' ? FOOD_GROUPS : HOTEL_GROUPS).find((x) => x.value === g)!;
        return {
          id: p.id,
          name: p.name,
          arabic: p.name_ar,
          coords: [p.lat, p.lon] as [number, number],
          dist: p.dist,
          group: g,
          label: lang === 'en' ? def.en : def.id,
          stars: p.stars,
          cuisine: kind === 'kuliner' ? p.cuisine : null,
          phone: p.phone,
          website: p.website,
          hours: p.hours,
        };
      });
    // Cadangan: daftar pilihan bawaan
    return PLACES.filter((p) => p.city === city && p.kind === kind)
      .map((p) => ({
        id: p.id,
        name: p.name,
        arabic: p.arabic ?? null,
        coords: p.coords,
        dist: distanceM(HARAM_POINT[city], p.coords),
        group: 'lainnya' as FoodGroup,
        label: p.category,
        stars: null,
        cuisine: null,
        phone: null,
        website: null,
        hours: null,
        desc: p.desc,
      }))
      .sort((a, b) => a.dist - b.dist);
  }, [raw, kind, city, lang]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const it of items) c[it.group] = (c[it.group] ?? 0) + 1;
    return c;
  }, [items]);

  const groupOptions = fromOsm
    ? [
        { value: 'all', label: `${lang === 'en' ? 'All' : 'Semua'} (${items.length})` },
        ...(kind === 'kuliner' ? FOOD_GROUPS : HOTEL_GROUPS)
          .filter((g) => counts[g.value])
          .map((g) => ({ value: g.value as string, label: `${lang === 'en' ? g.en : g.id} (${counts[g.value]})` })),
      ]
    : [];

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter(
      (it) => (group === 'all' || it.group === group) && (!term || it.name.toLowerCase().includes(term) || (it.arabic ?? '').includes(term) || (it.cuisine ?? '').includes(term)),
    );
  }, [items, group, q]);
  const visible = filtered.slice(0, shown);

  const pois: MapPoi[] = useMemo(
    () =>
      visible.map((p, i) => ({
        id: p.id,
        category: kind === 'hotel' ? 'hotel' : 'food',
        gateNo: String(i + 1),
        coords: p.coords,
        name: { id: p.name, en: p.name },
        arabic: p.arabic ?? undefined,
        desc: { id: p.label, en: p.label },
      })),
    [visible, kind],
  );

  // Bingkai peta mengikuti titik yang sedang tampil
  const view = useMemo(() => {
    const pts = visible.length ? visible.map((p) => p.coords) : [HARAM_POINT[city]];
    const lats = pts.map((p) => p[0]);
    const lons = pts.map((p) => p[1]);
    const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lons) - Math.min(...lons), 0.004);
    const zoom = Math.max(11, Math.min(16, Math.floor(Math.log2(0.9 / span)) + 8));
    return { center: [(Math.max(...lats) + Math.min(...lats)) / 2, (Math.max(...lons) + Math.min(...lons)) / 2] as [number, number], zoom };
  }, [visible, city]);

  const reset = () => {
    setSelected(null);
    setGroup('all');
    setShown(PAGE);
  };

  // Tautan lama /hotel-kuliner?tab=kuliner
  if (kind === 'hotel' && new URLSearchParams(location.search).get('tab') === 'kuliner') return <Navigate to="/kuliner" replace />;

  return (
    <div>
      <PageHeader title="Hotel & Kuliner" subtitle="Penginapan dan tempat makan radius 10 km dari Haramain">
        <SectionTabs
          label="Hotel & Kuliner"
          tabs={[
            { to: '/hotel-kuliner', label: 'Hotel' },
            { to: '/kuliner', label: 'Kuliner' },
          ]}
        />
        <CityToggle
          value={city}
          onChange={(c) => {
            setCity(c);
            reset();
          }}
        />
      </PageHeader>
      <Page>
        {fromOsm && (
          <>
            <label className="flex h-12 items-center gap-2.5 rounded-2xl border border-line bg-white px-4">
              <Search aria-hidden size={18} className="text-muted" />
              <span className="sr-only">Cari</span>
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setShown(PAGE);
                }}
                placeholder={kind === 'hotel' ? 'Cari nama hotel' : 'Cari nama tempat makan'}
                className="flex-1 border-0 bg-transparent text-sm outline-none"
              />
            </label>
            <Chips
              label={kind === 'hotel' ? 'Jenis penginapan' : 'Jenis masakan'}
              options={groupOptions}
              value={group}
              onChange={(g) => {
                setGroup(g);
                setShown(PAGE);
                setSelected(null);
              }}
            />
          </>
        )}
        {raw === 'error' && (
          <p className="m-0 rounded-xl bg-[#FFF1D6] px-3 py-2 text-xs text-[#5C3D00]">
            Data lengkap radius 10 km sedang tidak bisa dimuat. Sementara ditampilkan daftar pilihan.
          </p>
        )}
        <div className="overflow-hidden rounded-[20px] border border-line">
          <LeafletMap
            key={`${k}-${group}-${q}-${view.zoom}`}
            center={view.center}
            zoom={view.zoom}
            pois={pois}
            selectedId={selected}
            onSelect={(id) => {
              setSelected(id);
              document.getElementById(`hk-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            label={`Peta ${kind === 'hotel' ? 'hotel' : 'kuliner'} ${cityName}`}
          />
        </div>
        <section className="flex flex-col gap-2.5">
          <SectionTitle right={<span className="text-xs font-semibold text-muted">{raw === undefined ? 'memuat…' : `${filtered.length} tempat · urut terdekat`}</span>}>
            {kind === 'hotel' ? `Hotel di ${cityName}` : `Kuliner di ${cityName}`}
          </SectionTitle>
          {raw === undefined &&
            [0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-[20px] bg-line" />)}
          {raw !== undefined && filtered.length === 0 && <p className="m-0 text-sm text-muted">Tidak ada tempat yang cocok.</p>}
          {raw !== undefined &&
            visible.map((p, i) => (
              <PlaceCard key={p.id} p={p} no={i + 1} kind={kind} selected={selected === p.id} onFocus={() => setSelected(p.id)} cityName={cityName} />
            ))}
          {filtered.length > shown && (
            <button
              type="button"
              onClick={() => setShown((s) => s + PAGE)}
              className="h-12 cursor-pointer rounded-2xl border border-ink bg-white text-sm font-bold"
            >
              Tampilkan {Math.min(PAGE, filtered.length - shown)} lagi ({filtered.length - shown} tersisa)
            </button>
          )}
        </section>
        <p className="m-0 flex items-start gap-2 rounded-xl bg-mint/60 px-3 py-2.5 text-xs leading-relaxed text-ink">
          <Info aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
          <span>
            {fromOsm
              ? `Data dari OpenStreetMap (© kontributor OpenStreetMap), radius 10 km dari ${cityName === 'Makkah' ? 'Ka’bah' : 'Masjid Nabawi'}. Jenis masakan dikelompokkan otomatis dari data tempat dan namanya, jadi bisa saja kurang tepat. `
              : ''}
            Jarak dihitung garis lurus; waktu jalan kaki hanya perkiraan. Jam buka dan ketersediaan dapat berubah, jadi cek langsung sebelum berangkat. Daftar ini bukan iklan.
          </span>
        </p>
      </Page>
    </div>
  );
}
