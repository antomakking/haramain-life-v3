import { useMemo, useState } from 'react';
import { Footprints, Info, MapPin, Navigation } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import type { City } from '../lib/prayer';
import type { MapPoi } from '../data/portal';
import { HARAM_POINT, PLACES, distanceM, mapsLink, routeLink, type Place, type PlaceKind } from '../data/hotelKuliner';
import { LeafletMap } from '../components/LeafletMap';
import { PageHeader } from '../components/PageHeader';
import { CityToggle, DarkSegmented, Page, SectionTitle } from '../components/ui';

/** Bingkai peta agar semua titik terlihat. */
const VIEW: Record<City, Record<PlaceKind, { center: [number, number]; zoom: number }>> = {
  makkah: { hotel: { center: [21.4185, 39.8245], zoom: 15 }, kuliner: { center: [21.414, 39.805], zoom: 13 } },
  madinah: { hotel: { center: [24.469, 39.6095], zoom: 16 }, kuliner: { center: [24.44, 39.64], zoom: 12 } },
};

const TIER = ['', 'Hemat', 'Menengah', 'Premium'];

function fmtDistance(m: number) {
  return m < 1000 ? `±${Math.round(m / 10) * 10} m` : `±${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

function PlaceCard({ p, no, dist, selected, onFocus, cityName }: { p: Place; no: number; dist: number; selected: boolean; onFocus: () => void; cityName: string }) {
  const walkMin = Math.max(1, Math.round((dist * 1.3) / 75));
  return (
    <article
      id={`hk-${p.id}`}
      onFocus={onFocus}
      onClick={onFocus}
      className={`flex flex-col gap-2.5 rounded-[20px] border bg-white p-4 ${selected ? 'border-gold' : 'border-line'}`}
    >
      <div className="flex items-start gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white ${p.kind === 'hotel' ? 'bg-[#1D5C8C]' : 'bg-[#C2571B]'}`}>
          {no}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[15px] leading-snug font-extrabold">{p.name}</h3>
          {p.arabic && (
            <p dir="rtl" lang="ar" className="m-0 font-arabic text-[15px] text-pine">
              {p.arabic}
            </p>
          )}
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className="rounded-lg bg-sand px-2 py-0.5 text-[11px] font-bold">{p.category}</span>
            {p.tier && <span className="rounded-lg border border-line px-2 py-0.5 text-[11px] font-bold text-muted">{TIER[p.tier]}</span>}
          </div>
        </div>
      </div>
      <p className="m-0 flex items-start gap-1.5 text-xs text-muted">
        <MapPin aria-hidden size={14} className="mt-0.5 shrink-0 text-pine" /> {p.area}
      </p>
      <p className="m-0 flex items-center gap-1.5 text-xs font-bold text-pine">
        <Footprints aria-hidden size={14} className="shrink-0" />
        {fmtDistance(dist)} ke {cityName === 'Makkah' ? 'Masjidil Haram' : 'Masjid Nabawi'}
        {dist < 3000 && <span className="font-semibold text-muted">· ±{walkMin} menit jalan kaki</span>}
      </p>
      <p className="m-0 text-[13px] leading-relaxed">{p.desc}</p>
      {p.tips && (
        <div className="flex flex-wrap gap-1.5">
          {p.tips.map((t) => (
            <span key={t} className="rounded-full bg-mint px-2.5 py-1 text-[11px] font-bold text-pine">
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <a href={mapsLink(p.coords)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ink text-[13px] font-bold text-white no-underline">
          <MapPin aria-hidden size={16} className="text-gold" /> Lokasi di Maps
        </a>
        <a href={routeLink(p.coords)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-ink no-underline">
          <Navigation aria-hidden size={15} /> Rute
        </a>
      </div>
    </article>
  );
}

export default function HotelKulinerPage() {
  const { lang } = useI18n();
  const app = useAppState();
  const initialKind = new URLSearchParams(location.search).get('tab') === 'kuliner' ? 'kuliner' : 'hotel';
  const [city, setCity] = useState<City>(app.city);
  const [kind, setKind] = useState<PlaceKind>(initialKind);
  const [selected, setSelected] = useState<string | null>(null);
  const cityName = city === 'makkah' ? 'Makkah' : 'Madinah';

  const list = useMemo(
    () =>
      PLACES.filter((p) => p.city === city && p.kind === kind)
        .map((p) => ({ p, dist: distanceM(HARAM_POINT[city], p.coords) }))
        .sort((a, b) => a.dist - b.dist),
    [city, kind],
  );
  const pois: MapPoi[] = useMemo(
    () =>
      list.map(({ p }, i) => ({
        id: p.id,
        category: kind === 'hotel' ? 'hotel' : 'food',
        gateNo: String(i + 1),
        coords: p.coords,
        name: { id: p.name, en: p.name },
        arabic: p.arabic,
        desc: { id: p.area, en: p.area },
      })),
    [list, kind],
  );

  return (
    <div>
      <PageHeader title="Hotel & Kuliner" subtitle="Penginapan dan tempat makan di sekitar Haramain">
        <CityToggle
          value={city}
          onChange={(c) => {
            setCity(c);
            setSelected(null);
          }}
        />
        <DarkSegmented<PlaceKind>
          label="Jenis tempat"
          value={kind}
          onChange={(k) => {
            setKind(k);
            setSelected(null);
          }}
          options={[
            { value: 'hotel', label: 'Hotel' },
            { value: 'kuliner', label: 'Kuliner' },
          ]}
        />
      </PageHeader>
      <Page>
        {lang === 'en' && <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs text-muted">Descriptions are currently available in Indonesian.</p>}
        <div className="overflow-hidden rounded-[20px] border border-line">
          <LeafletMap
            key={`${city}-${kind}`}
            center={VIEW[city][kind].center}
            zoom={VIEW[city][kind].zoom}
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
          <SectionTitle right={<span className="text-xs font-semibold text-muted">{list.length} tempat · urut terdekat</span>}>
            {kind === 'hotel' ? `Hotel di ${cityName}` : `Kuliner di ${cityName}`}
          </SectionTitle>
          {list.map(({ p, dist }, i) => (
            <PlaceCard key={p.id} p={p} no={i + 1} dist={dist} selected={selected === p.id} onFocus={() => setSelected(p.id)} cityName={cityName} />
          ))}
        </section>
        <p className="m-0 flex items-start gap-2 rounded-xl bg-mint/60 px-3 py-2.5 text-xs leading-relaxed text-ink">
          <Info aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
          <span>
            Jarak dihitung garis lurus dari {cityName === 'Makkah' ? 'Ka’bah' : 'Masjid Nabawi'}; waktu jalan kaki hanya perkiraan. Kelas harga bersifat relatif. Harga, jam buka, dan ketersediaan
            dapat berubah, jadi cek langsung sebelum berangkat. Daftar ini bukan iklan.
          </span>
        </p>
      </Page>
    </div>
  );
}
