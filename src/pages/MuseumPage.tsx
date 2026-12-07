import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Building2, CalendarClock, ChevronDown, Clock, ExternalLink, Info, MapPin, Navigation, Sparkles, Ticket, TriangleAlert } from 'lucide-react';
import { useI18n } from '../i18n';
import { ZCITY_NAME, parseZCity, type ZCity } from '../lib/zcity';
import type { MapPoi } from '../data/portal';
import { MUSEUMS, MUSEUM_UPDATED, type Museum } from '../data/museum';
import { HARAM_POINT, distanceM, mapsLink } from '../data/hotelKuliner';
import { LeafletMap } from '../components/LeafletMap';
import { PageHeader } from '../components/PageHeader';
import { Card, Page, SectionTitle, ZCityToggle } from '../components/ui';

const VIEW: Record<ZCity, { center: [number, number]; zoom: number }> = {
  makkah: { center: [21.437, 39.812], zoom: 11 },
  madinah: { center: [24.49, 39.615], zoom: 11 },
  taif: { center: [21.38, 40.53], zoom: 10 },
};

/** Titik acuan jarak: Ka'bah, Masjid Nabawi, dan Masjid Abdullah bin Abbas (pusat kota lama Thaif). */
const REF_POINT: Record<ZCity, [number, number]> = { ...HARAM_POINT, taif: [21.27042, 40.40831] };
const REF_NAME: Record<ZCity, string> = { makkah: 'Ka’bah', madinah: 'Masjid Nabawi', taif: 'Masjid Ibnu Abbas' };

const fmtDist = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',')} km`);

/** Rute: jalan kaki bila dekat, kendaraan bila jauh. */
const routeTo = ([lat, lng]: [number, number], dist: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=${dist <= 2000 ? 'walking' : 'driving'}`;

function Bullets({ items, star }: { items: string[]; star?: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((p) => (
        <li key={p} className="flex gap-2 text-[13px] leading-relaxed">
          {star ? <Sparkles aria-hidden size={14} className="mt-1 shrink-0 text-gold-deep" /> : <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pine" />}
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

function MuseumCard({ m, no, dist, selected, onFocus, refName }: { m: Museum; no: number; dist: number; selected: boolean; onFocus: () => void; refName: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className={`flex scroll-mt-4 flex-col gap-3 p-4 ${selected ? 'ring-2 ring-gold' : ''}`}>
      <div id={`ms-${m.id}`} className="flex items-start gap-3">
        <button
          type="button"
          onClick={onFocus}
          aria-label={`Tampilkan ${m.name} di peta`}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-0 bg-[#6B4A9B] text-[15px] font-extrabold text-white"
        >
          {no}
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[15px] leading-snug font-extrabold">{m.name}</h3>
          <p dir="rtl" lang="ar" className="m-0 mt-0.5 font-arabic text-[15px] text-pine">
            {m.arabic}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className="rounded-lg bg-sand px-2 py-0.5 text-[11px] font-bold">{m.type}</span>
            {m.status ? (
              <span className="rounded-lg bg-[#FDECEA] px-2 py-0.5 text-[11px] font-bold text-live">{m.status}</span>
            ) : (
              <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${m.ticket.free ? 'bg-mint text-pine' : 'bg-[#FBF3DC] text-gold-deep'}`}>
                {m.ticket.free ? 'Gratis' : 'Berbayar'}
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="m-0 text-[13px] leading-relaxed">{m.summary}</p>

      <dl className="m-0 grid gap-2 rounded-xl bg-mint/50 p-3 text-[13px]">
        <div className="flex items-start gap-2">
          <Ticket aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
          <dt className="sr-only">Tiket</dt>
          <dd className="m-0 font-bold">{m.ticket.text}</dd>
        </div>
        <div className="flex items-start gap-2">
          <Clock aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
          <dt className="sr-only">Jam buka</dt>
          <dd className="m-0">{m.hours}</dd>
        </div>
        <div className="flex items-start gap-2">
          <MapPin aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
          <dt className="sr-only">Lokasi</dt>
          <dd className="m-0">
            {m.area}
            <span className="block text-xs text-muted">
              {fmtDist(dist)} dari {refName} (garis lurus)
            </span>
          </dd>
        </div>
      </dl>

      {m.notes && (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {m.notes.map((n) => (
            <li key={n} className="flex gap-2 text-xs leading-snug text-ink">
              <TriangleAlert aria-hidden size={14} className="mt-0.5 shrink-0 text-gold-deep" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-2">
        <a
          href={mapsLink(m.coords)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ink text-[13px] font-bold text-white no-underline"
        >
          <MapPin aria-hidden size={16} className="text-gold" /> Lokasi di Maps
        </a>
        <a
          href={routeTo(m.coords, dist)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-ink no-underline"
        >
          <Navigation aria-hidden size={15} /> Rute
        </a>
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-pine"
      >
        {open ? 'Tutup profil' : 'Profil lengkap'}
        <ChevronDown aria-hidden size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="flex flex-col gap-3 border-t border-line-soft pt-3">
          <Bullets items={m.profile} />
          {m.highlights && (
            <div>
              <p className="m-0 mb-1.5 text-xs font-extrabold text-muted">Yang bisa dilihat</p>
              <Bullets items={m.highlights} star />
            </div>
          )}
          {m.website && (
            <a href={m.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[13px] font-bold text-pine">
              <ExternalLink aria-hidden size={14} /> Situs resmi
            </a>
          )}
          <p className="m-0 rounded-xl bg-sand px-3 py-2 text-[11px] leading-relaxed text-muted">
            <span className="font-extrabold">Sumber: </span>
            {m.sources.join(' · ')}
          </p>
        </div>
      )}
    </Card>
  );
}

export default function MuseumPage() {
  const { city: param } = useParams();
  const navigate = useNavigate();
  const { lang } = useI18n();
  const city = parseZCity(param);
  const cityName = ZCITY_NAME[city];
  const [selected, setSelected] = useState<string | null>(null);

  const list = useMemo(
    () =>
      MUSEUMS.filter((m) => m.city === city)
        .map((m) => ({ m, dist: distanceM(REF_POINT[city], m.coords) }))
        .sort((a, b) => Number(!!a.m.status) - Number(!!b.m.status) || a.dist - b.dist),
    [city],
  );
  const pois: MapPoi[] = useMemo(
    () =>
      list.map(({ m }, i) => {
        // Dua tempat di gedung/kawasan yang sama: geser sedikit agar penanda tidak menumpuk
        const same = list.slice(0, i).filter(({ m: o }) => o.coords[0] === m.coords[0] && o.coords[1] === m.coords[1]).length;
        return {
          id: m.id,
          category: 'museum' as const,
          gateNo: String(i + 1),
          coords: [m.coords[0] + same * 0.0035, m.coords[1]] as [number, number],
          name: { id: m.name, en: m.name },
          arabic: m.arabic,
          desc: { id: m.ticket.text, en: m.ticket.text },
        };
      }),
    [list],
  );
  const freeCount = list.filter(({ m }) => m.ticket.free && !m.status).length;

  return (
    <div>
      <PageHeader title={`Museum di ${cityName}`} subtitle="Profil, lokasi, jam buka & tiket masuk">
        <ZCityToggle
          value={city}
          onChange={(c) => {
            setSelected(null);
            navigate(`/ziyarah/museum/${c}`, { replace: true });
          }}
        />
      </PageHeader>
      <Page>
        {lang === 'en' && <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs text-muted">Descriptions are currently available in Indonesian.</p>}
        <div className="overflow-hidden rounded-[20px] border border-line">
          <LeafletMap
            key={city}
            center={VIEW[city].center}
            zoom={VIEW[city].zoom}
            pois={pois}
            selectedId={selected}
            onSelect={(id) => {
              setSelected(id);
              document.getElementById(`ms-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            label={`Peta museum ${cityName}`}
          />
        </div>
        <section className="flex flex-col gap-2.5">
          <SectionTitle
            right={
              <span className="text-xs font-semibold text-muted">
                {list.length} tempat · {freeCount} gratis
              </span>
            }
          >
            <span className="flex items-center gap-2">
              <Building2 aria-hidden size={18} className="text-pine" /> Museum & pameran
            </span>
          </SectionTitle>
          {list.map(({ m, dist }, i) => (
            <MuseumCard key={m.id} m={m} no={i + 1} dist={dist} selected={selected === m.id} onFocus={() => setSelected(m.id)} refName={REF_NAME[city]} />
          ))}
        </section>
        <p className="m-0 flex items-start gap-2 rounded-xl bg-mint/60 px-3 py-2.5 text-xs leading-relaxed text-ink">
          <Info aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
          <span>
            Data per <b>{MUSEUM_UPDATED}</b> dari situs resmi, Visit Saudi, kantor berita SPA, dan penjual tiket resmi. Harga dan jam buka bisa berubah — terutama saat Ramadan dan
            musim haji — jadi cek kembali sebelum berangkat. Daftar ini bukan iklan.
          </span>
        </p>
        <p className="m-0 flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <CalendarClock aria-hidden size={13} /> Diperbarui {MUSEUM_UPDATED}
        </p>
      </Page>
    </div>
  );
}
