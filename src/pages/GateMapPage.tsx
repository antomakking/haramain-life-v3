import { useEffect, useMemo, useState } from "react";
import { Navigation, Phone } from "lucide-react";
import { pick, useI18n } from "../i18n";
import { useAppState } from "../state/AppState";
import { MOSQUE_MAP, type MapPoi } from "../data/portal";
import { PageHeader } from "../components/PageHeader";
import { LeafletMap } from "../components/LeafletMap";
import {
  Card,
  Chips,
  CityToggle,
  DarkSegmented,
  Page,
  SectionTitle,
} from "../components/ui";
import { FasilitasList } from "../components/FasilitasList";
import { useSearchParams } from "react-router";

type Filter = "all" | MapPoi["category"];

const dotStyle: Record<MapPoi["category"], string> = {
  gate: "bg-ink text-white",
  sacred: "bg-gold-nav text-white",
  health: "bg-live text-white",
  hotel: "bg-[#1D5C8C] text-white",
  food: "bg-[#C2571B] text-white",
  museum: "bg-[#6B4A9B] text-white",
};

function shortLabel(p: MapPoi) {
  return p.category === "gate"
    ? (p.gateNo ?? "G")
    : p.category === "sacred"
      ? "★"
      : "+";
}

export default function GateMapPage() {
  const { t, lang } = useI18n();
  const { city } = useAppState();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "fasilitas" ? "fasilitas" : "peta";
  const data = MOSQUE_MAP[city];
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<string | null>(null);

  const pois = useMemo(
    () => data.pois.filter((p) => filter === "all" || p.category === filter),
    [data, filter],
  );

  useEffect(() => {
    setSelected(data.pois.find((p) => p.category === "gate")?.id ?? null);
    setFilter("all");
  }, [data]);

  const sel = data.pois.find((p) => p.id === selected) ?? null;

  return (
    <>
      <PageHeader title={t("map_title")} subtitle={t("map_sub")}>
        <CityToggle />
        <DarkSegmented<"peta" | "fasilitas">
          label={t("map_title")}
          value={tab}
          onChange={(v) =>
            setParams(v === "fasilitas" ? { tab: "fasilitas" } : {}, {
              replace: true,
            })
          }
          options={[
            { value: "peta", label: lang === "en" ? "Map" : "Peta" },
            {
              value: "fasilitas",
              label: lang === "en" ? "Facilities" : "Fasilitas",
            },
          ]}
        />
      </PageHeader>
      <Page>
        {tab === "fasilitas" ? (
          <FasilitasList city={city} />
        ) : (
          <>
            <Chips<Filter>
              label={t("map_list")}
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: t("map_all") },
                { value: "gate", label: t("map_gate") },
                { value: "sacred", label: t("map_sacred") },
                { value: "health", label: t("map_health") },
              ]}
            />

            <LeafletMap
              center={data.center}
              zoom={data.defaultZoom}
              pois={pois}
              selectedId={selected}
              onSelect={setSelected}
              label={pick(data.name, lang)}
            />

            {sel && (
              <section
                aria-live="polite"
                className="rounded-[20px] bg-ink p-4 text-white"
              >
                <p className="m-0 text-[11px] font-extrabold tracking-wide text-gold">
                  {t("map_selected")}
                  {sel.badge && ` · ${pick(sel.badge, lang).toUpperCase()}`}
                </p>
                <h2 className="m-0 mt-1 text-lg font-extrabold">
                  {pick(sel.name, lang)}
                </h2>
                {sel.arabic && (
                  <p dir="rtl" className="m-0 font-arabic text-base text-sub">
                    {sel.arabic}
                  </p>
                )}
                <p className="m-0 mt-1.5 text-[13px] leading-normal text-sub">
                  {pick(sel.desc, lang)}
                </p>
                {sel.distance && (
                  <p className="m-0 mt-1 text-xs text-sub">{sel.distance}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${sel.coords[0]},${sel.coords[1]}&travelmode=walking`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gold px-3.5 text-[13px] font-extrabold text-ink"
                  >
                    <Navigation aria-hidden size={16} /> {t("map_directions")}
                  </a>
                  {sel.phone && (
                    <a
                      href={`tel:${sel.phone.split("/")[0].trim()}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink-edge px-3.5 text-[13px] font-bold text-white"
                    >
                      <Phone aria-hidden size={16} /> {t("map_phone")}:{" "}
                      {sel.phone}
                    </a>
                  )}
                </div>
              </section>
            )}

            <section>
              <SectionTitle>{t("map_list")}</SectionTitle>
              <Card className="overflow-hidden">
                {pois.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelected(p.id)}
                    aria-pressed={p.id === selected}
                    className={`flex w-full cursor-pointer items-center gap-3 border-0 border-b border-line-soft px-4 py-3 text-left last:border-b-0 ${
                      p.id === selected ? "bg-mint" : "bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${dotStyle[p.category]}`}
                    >
                      {shortLabel(p)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold">
                        {pick(p.name, lang)}
                      </span>
                      {p.badge && (
                        <span className="block text-xs text-muted">
                          {pick(p.badge, lang)}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </Card>
            </section>
          </>
        )}
      </Page>
    </>
  );
}
