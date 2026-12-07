import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Building2, CalendarClock, ChevronDown, ExternalLink, GraduationCap, Info, MapPin, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n';
import { ZCITY_NAME, parseZCity, type ZCity } from '../lib/zcity';
import { CAMPUSES, KOTA_INFO_UPDATED, OFFICIALS, OFFICIAL_GROUPS, mapsLink, type Campus, type Official, type OfficialGroup } from '../data/kotaInfo';
import { PageHeader } from '../components/PageHeader';
import { Card, Page, SectionTitle, ZCityToggle } from '../components/ui';

export type KotaInfoMode = 'pejabat' | 'kampus';

function initials(name: string) {
  const parts = name.replace(/\b(bin|binti|Al|Al-|As-)\b/gi, ' ').split(/[\s-]+/).filter((p) => p.length > 2);
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
}

function Expand({ open, onToggle, label, children }: { open: boolean; onToggle: () => void; label: string; children: React.ReactNode }) {
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-pine"
      >
        {label}
        <ChevronDown aria-hidden size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="flex flex-col gap-3 border-t border-line-soft pt-3">{children}</div>}
    </>
  );
}

function Bullets({ items, icon }: { items: string[]; icon?: 'dot' | 'star' }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((p) => (
        <li key={p} className="flex gap-2 text-[13px] leading-relaxed">
          {icon === 'star' ? <Sparkles aria-hidden size={14} className="mt-1 shrink-0 text-gold-deep" /> : <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pine" />}
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

function Sources({ items }: { items: string[] }) {
  return (
    <p className="m-0 rounded-xl bg-sand px-3 py-2 text-[11px] leading-relaxed text-muted">
      <span className="font-extrabold">Sumber: </span>
      {items.join(' · ')}
    </p>
  );
}

function OfficialCard({ o }: { o: Official }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-sm font-extrabold tracking-wide text-gold">
          {initials(o.name)}
        </span>
        <div className="min-w-0 flex-1">
          {o.honor && <p className="m-0 text-[11px] font-bold text-muted">{o.honor}</p>}
          <h3 className="m-0 text-[15px] leading-snug font-extrabold">{o.name}</h3>
          <p dir="rtl" lang="ar" className="m-0 mt-0.5 font-arabic text-[15px] text-pine">
            {o.arabic}
          </p>
        </div>
      </div>
      <div className="rounded-xl bg-mint/60 px-3 py-2">
        <p className="m-0 text-[13px] leading-snug font-bold">{o.position}</p>
        <p dir="rtl" lang="ar" className="m-0 mt-1 font-arabic text-[14px] text-muted">
          {o.positionAr}
        </p>
        {o.since && (
          <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-pine">
            <CalendarClock aria-hidden size={13} /> Menjabat sejak {o.since}
          </p>
        )}
      </div>
      <Expand open={open} onToggle={() => setOpen((v) => !v)} label={open ? 'Tutup profil' : 'Lihat profil'}>
        <Bullets items={o.profile} />
        {o.duties && (
          <div>
            <p className="m-0 mb-1.5 text-xs font-extrabold text-muted">Tugas utama</p>
            <Bullets items={o.duties} icon="star" />
          </div>
        )}
        <Sources items={o.sources} />
      </Expand>
    </Card>
  );
}

function CampusCard({ c }: { c: Campus }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint">
          <GraduationCap aria-hidden size={24} className="text-pine" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[15px] leading-snug font-extrabold">{c.name}</h3>
          <p dir="rtl" lang="ar" className="m-0 mt-0.5 font-arabic text-[15px] text-pine">
            {c.arabic}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className="rounded-lg bg-sand px-2 py-0.5 text-[11px] font-bold">{c.type}</span>
          </div>
        </div>
      </div>
      <p className="m-0 flex items-center gap-1.5 text-xs font-bold text-pine">
        <CalendarClock aria-hidden size={14} /> Berdiri: {c.founded}
      </p>
      <p className="m-0 text-[13px] leading-relaxed text-ink">{c.summary}</p>
      <p className="m-0 flex items-start gap-1.5 text-xs text-muted">
        <MapPin aria-hidden size={14} className="mt-0.5 shrink-0 text-pine" /> {c.area}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <a href={mapsLink(c.coords)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ink text-[13px] font-bold text-white no-underline">
          <MapPin aria-hidden size={16} className="text-gold" /> Lokasi di Maps
        </a>
        {c.website ? (
          <a href={c.website} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-ink no-underline">
            <ExternalLink aria-hidden size={15} /> Situs resmi
          </a>
        ) : (
          <span />
        )}
      </div>
      <Expand open={open} onToggle={() => setOpen((v) => !v)} label={open ? 'Tutup profil' : 'Profil lengkap'}>
        <Bullets items={c.profile} />
        {c.highlights && (
          <div>
            <p className="m-0 mb-1.5 text-xs font-extrabold text-muted">Keunggulan</p>
            <Bullets items={c.highlights} icon="star" />
          </div>
        )}
        <Sources items={c.sources} />
      </Expand>
    </Card>
  );
}

const GROUP_ORDER: OfficialGroup[] = ['pimpinan', 'teknis', 'haramain'];

export default function KotaInfoPage({ mode }: { mode: KotaInfoMode }) {
  const { city: param } = useParams();
  const navigate = useNavigate();
  const { lang } = useI18n();
  const city = parseZCity(param);
  const cityName = ZCITY_NAME[city];
  const setCity = (c: ZCity) => navigate(`/ziyarah/${mode}/${c}`, { replace: true });

  // 'both' = pengelola Haramain (Makkah & Madinah); alsoIn = pejabat wilayah yang juga membawahi kota lain
  const officials = OFFICIALS.filter((o) => o.city === city || (o.city === 'both' && city !== 'taif') || o.alsoIn?.includes(city));
  const campuses = CAMPUSES.filter((c) => c.city === city);

  return (
    <div>
      <PageHeader
        title={mode === 'pejabat' ? `Pejabat Kota ${cityName}` : `Kampus di ${cityName}`}
        subtitle={mode === 'pejabat' ? (city === 'taif' ? 'Pimpinan wilayah & pejabat teknis kota' : 'Pimpinan wilayah, pejabat teknis & pengelola Haramain') : 'Universitas dan lembaga ilmu beserta profil & lokasinya'}
      >
        <ZCityToggle value={city} onChange={setCity} />
      </PageHeader>
      <Page>
        {lang === 'en' && <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs text-muted">Profiles are currently available in Indonesian.</p>}
        {mode === 'pejabat' ? (
          <>
            <p className="m-0 flex items-start gap-2 rounded-xl bg-mint/60 px-3 py-2.5 text-xs leading-relaxed text-ink">
              <Info aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
              <span>
                Data jabatan per <b>{KOTA_INFO_UPDATED}</b>, dari keputusan kerajaan dan pemberitaan resmi Saudi. Jabatan dapat berubah sewaktu-waktu melalui keputusan kerajaan.
              </span>
            </p>
            {GROUP_ORDER.map((g) => {
              const list = officials.filter((o) => o.group === g);
              if (!list.length) return null;
              return (
                <section key={g} className="flex flex-col gap-2.5">
                  <SectionTitle right={<span className="text-xs font-semibold text-muted">{list.length} pejabat</span>}>{OFFICIAL_GROUPS[g]}</SectionTitle>
                  {list.map((o) => (
                    <OfficialCard key={o.id} o={o} />
                  ))}
                </section>
              );
            })}
          </>
        ) : (
          <section className="flex flex-col gap-2.5">
            <SectionTitle right={<span className="text-xs font-semibold text-muted">{campuses.length} lembaga</span>}>
              <span className="flex items-center gap-2">
                <Building2 aria-hidden size={18} className="text-pine" /> {cityName}
              </span>
            </SectionTitle>
            {campuses.map((c) => (
              <CampusCard key={c.id} c={c} />
            ))}
          </section>
        )}
      </Page>
    </div>
  );
}
