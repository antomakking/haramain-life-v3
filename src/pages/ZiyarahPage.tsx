import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  AlertTriangle,
  BookMarked,
  Building2,
  ScrollText,
  ChevronDown,
  ChevronLeft,
  GraduationCap,
  History,
  Landmark,
  Info,
  Lightbulb,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { pick, useI18n } from "../i18n";
import { useAppState } from "../state/AppState";
import {
  ZIYARAH,
  ZIYARAH_GENERAL,
  ZIYARAH_TIPS,
  type Dalil,
  type Ziyarah,
} from "../data/ziyarah";
import type { MapPoi } from "../data/portal";
import { parseZCity, type ZCity } from "../lib/zcity";
import { LeafletMap } from "../components/LeafletMap";
import { PageHeader } from "../components/PageHeader";
import { Card, Page, SectionTitle, ZCityToggle } from "../components/ui";
import { MemberMore, useIsMember } from "../components/MemberMore";
import { useSeo } from "../components/Seo";
import { ZCITY_NAME } from "../lib/zcity";

const CENTER: Record<ZCity, { center: [number, number]; zoom: number }> = {
  makkah: { center: [21.405, 39.88], zoom: 11 },
  madinah: { center: [24.465, 39.6], zoom: 12 },
  // Thaif: dari Masjid Ibnu Abbas (kota) sampai Miqat As-Sail & Souq Ukazh
  taif: { center: [21.42, 40.5], zoom: 9 },
};

const mapsUrl = (z: Ziyarah) =>
  `https://www.google.com/maps/search/?api=1&query=${z.coords[0]},${z.coords[1]}`;

function toPoi(z: Ziyarah): MapPoi {
  return {
    id: z.id,
    category: "sacred",
    coords: z.coords,
    name: z.name,
    arabic: z.arabic,
    desc: z.summary,
  };
}

function DalilCard({ d }: { d: Dalil }) {
  const { lang } = useI18n();
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-sand p-3">
      {d.arabic && (
        <p
          dir="rtl"
          lang="ar"
          className="m-0 font-arabic text-[20px] leading-[1.9]"
        >
          {d.arabic}
        </p>
      )}
      <p className="m-0 text-[13px] leading-relaxed">{pick(d.text, lang)}</p>
      <p className="m-0 text-[11px] font-bold text-gold-deep">{d.ref}</p>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-2.5 p-4">
      <h2 className="m-0 flex items-center gap-2 text-[15px] font-extrabold">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint text-pine">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </Card>
  );
}

function Bullets({
  items,
  icon,
}: {
  items: { id: string; en: string }[];
  icon: ReactNode;
}) {
  const { lang } = useI18n();
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((b) => (
        <li
          key={b.id}
          className="flex items-start gap-2 text-[13px] leading-relaxed"
        >
          <span className="mt-0.5 shrink-0">{icon}</span>
          {pick(b, lang)}
        </li>
      ))}
    </ul>
  );
}

function ZiyarahDetail({ z }: { z: Ziyarah }) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const member = useIsMember();
  const poi = useMemo(() => [toPoi(z)], [z]);
  useSeo(`${z.name.id}: Sejarah & Keutamaan (${ZCITY_NAME[z.city]})`, z.summary.id);
  return (
    <div>
      <PageHeader
        title={pick(z.name, lang)}
        subtitle={t(z.city)}
      >
        <p
          dir="rtl"
          lang="ar"
          className="m-0 text-center font-arabic text-2xl text-gold"
        >
          {z.arabic}
        </p>
      </PageHeader>
      <Page>
        <p className="m-0 text-[14px] leading-relaxed font-semibold">
          {pick(z.summary, lang)}
        </p>

        <Section
          icon={<History aria-hidden size={18} />}
          title={t("ziy_history")}
        >
          {z.history.map((h) => (
            <p key={h.id} className="m-0 text-[13px] leading-relaxed">
              {pick(h, lang)}
            </p>
          ))}
        </Section>

        {!member && <MemberMore />}
        {member && (
          <>
            <Section
              icon={<Sparkles aria-hidden size={18} />}
              title={t("ziy_virtues")}
            >
              {z.virtues.map((d) => (
                <DalilCard key={d.ref + (d.arabic ?? "")} d={d} />
              ))}
              {z.noVirtueNote && (
                <p className="m-0 flex items-start gap-2 rounded-xl border border-gold/50 bg-cream/60 p-3 text-[12.5px] leading-relaxed">
                  <Info
                    aria-hidden
                    size={16}
                    className="mt-0.5 shrink-0 text-gold-deep"
                  />
                  {pick(z.noVirtueNote, lang)}
                </p>
              )}
            </Section>

            <Section
              icon={<Lightbulb aria-hidden size={18} />}
              title={t("ziy_lessons")}
            >
              <Bullets
                items={z.lessons}
                icon={
                  <span className="block h-1.5 w-1.5 translate-y-1.5 rounded-full bg-pine" />
                }
              />
            </Section>

            <Section
              icon={<ShieldCheck aria-hidden size={18} />}
              title={t("ziy_adab")}
            >
              <Bullets
                items={z.adab}
                icon={
                  <AlertTriangle aria-hidden size={14} className="text-gold-deep" />
                }
              />
            </Section>

            <Section
              icon={<MapPin aria-hidden size={18} />}
              title={t("ziy_location")}
            >
              {z.insideMosque && (
                <p className="m-0 text-xs text-muted">
                  {t(
                    z.city === "makkah" ? "ziy_inside_haram" : "ziy_inside_nabawi",
                  )}
                </p>
              )}
              <div className="overflow-hidden rounded-xl">
                <LeafletMap
                  center={z.coords}
                  zoom={z.insideMosque ? 17 : 15}
                  pois={poi}
                  selectedId={z.id}
                  onSelect={() => undefined}
                  label={pick(z.name, lang)}
                />
              </div>
              <a
                href={mapsUrl(z)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ink text-[13px] font-bold text-white"
              >
                <Navigation aria-hidden size={16} /> {t("ziy_open_maps")}
              </a>
              <p className="m-0 text-[11px] text-muted">{t("ziy_coords_note")}</p>
            </Section>
          </>
        )}

        <button
          type="button"
          onClick={() => navigate(`/ziyarah?kota=${z.city}`)}
          className="mb-3 flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl border border-line bg-white text-[13px] font-bold text-ink"
        >
          <ChevronLeft aria-hidden size={16} /> {t("ziy_back_list")}
        </button>
      </Page>
    </div>
  );
}

export default function ZiyarahPage() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const app = useAppState();
  const initial = new URLSearchParams(location.search).get("kota");
  const [city, setCity] = useState<ZCity>(parseZCity(initial, app.city));
  const list = useMemo(() => ZIYARAH.filter((z) => z.city === city), [city]);
  const pois = useMemo(() => list.map(toPoi), [list]);
  const [selected, setSelected] = useState<string | null>(null);

  const detail = id ? ZIYARAH.find((z) => z.id === id) : null;
  if (id && detail) return <ZiyarahDetail z={detail} />;

  return (
    <div>
      <PageHeader title={t("ziy_title")} subtitle={t("ziy_sub")}>
        <ZCityToggle
          value={city}
          onChange={(c) => {
            setCity(c);
            setSelected(null);
          }}
        />
        <div className="flex flex-col gap-2.5">
          <Link
            to={`/ziyarah/sejarah/${city}`}
            className="flex items-center gap-3.5 rounded-[20px] border border-gold/40 bg-ink-2 px-4 py-3.5 text-white"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gold text-ink">
              <ScrollText aria-hidden size={21} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] leading-snug font-extrabold">
                {t(`city_history_btn_${city}` as const)}
              </span>
              <span className="mt-1 block text-xs leading-snug text-sub">
                {t(city === "taif" ? "city_history_btn_sub_taif" : "city_history_btn_sub")}
              </span>
            </span>
            <ChevronLeft
              aria-hidden
              size={18}
              className="rotate-180 text-gold"
            />
          </Link>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { to: `/ziyarah/pejabat/${city}`, label: "Pejabat Kota", Icon: Landmark },
                { to: `/ziyarah/kampus/${city}`, label: "Kampus", Icon: GraduationCap },
                { to: `/ziyarah/museum/${city}`, label: "Museum", Icon: Building2 },
              ] as const
            ).map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-[20px] border border-ink-edge bg-ink-2 px-2 py-3 text-center text-white"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-gold">
                  <Icon aria-hidden size={18} />
                </span>
                <span className="text-[12.5px] leading-tight font-extrabold">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </PageHeader>
      <Page>
        <div className="overflow-hidden rounded-[20px] border border-line">
          <LeafletMap
            center={CENTER[city].center}
            zoom={CENTER[city].zoom}
            pois={pois}
            selectedId={selected}
            onSelect={(pid) => {
              setSelected(pid);
              document
                .getElementById(`z-${pid}`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
            label={t("ziy_title")}
          />
        </div>

        <section>
          <SectionTitle
            right={
              <span className="text-xs font-semibold text-muted">
                {t("ziy_count", { n: list.length })}
              </span>
            }
          >
            {t(city)}
          </SectionTitle>
          <div className="flex flex-col gap-2.5">
            {list.map((z, i) => (
              <Link
                key={z.id}
                id={`z-${z.id}`}
                to={`/ziyarah/${z.id}`}
                onFocus={() => setSelected(z.id)}
                className={`flex items-start gap-3 rounded-[20px] border bg-white p-3.5 ${selected === z.id ? "border-gold" : "border-line"}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-sm font-extrabold text-gold">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[15px] font-extrabold">
                      {pick(z.name, lang)}
                    </span>
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-base text-pine"
                    >
                      {z.arabic}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">
                    {pick(z.summary, lang)}
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5">
                    {!z.noVirtueNote ? (
                      <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-extrabold text-pine">
                        {t("ziy_badge_virtue")}
                      </span>
                    ) : (
                      <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-extrabold text-gold-deep">
                        {t("ziy_badge_history")}
                      </span>
                    )}
                    {z.insideMosque && (
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                        {t(city === "makkah" ? "haram" : "nabawi")}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle>{t("ziy_general")}</SectionTitle>
          <div className="flex flex-col gap-2">
            {ZIYARAH_GENERAL.map((d) => (
              <DalilCard key={d.ref} d={d} />
            ))}
          </div>
        </section>

        <section>
          <SectionTitle>{t("ziy_tips")}</SectionTitle>
          <div className="flex flex-col gap-2">
            {ZIYARAH_TIPS.map((g) => (
              <details key={g.id} className="group rounded-2xl border border-line bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[14px] font-extrabold [&::-webkit-details-marker]:hidden">
                  {pick(g.title, lang)}
                  <ChevronDown aria-hidden size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <ul className="m-0 flex list-none flex-col gap-2.5 px-4 pb-4 pt-0">
                  {g.items.map((it, i) => (
                    <li key={i} className="flex flex-col gap-1 border-t border-line pt-2.5 first:border-t-0 first:pt-0">
                      <span className="text-[13px] leading-relaxed">{pick(it.text, lang)}</span>
                      {it.ref && <span className="text-[11px] font-bold text-gold-deep">{it.ref}</span>}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>

        <p className="m-0 mb-3 flex items-start gap-2 text-[11px] leading-snug text-muted">
          <BookMarked aria-hidden size={14} className="mt-0.5 shrink-0" />
          {t("ziy_source_note")}
        </p>
      </Page>
    </div>
  );
}
