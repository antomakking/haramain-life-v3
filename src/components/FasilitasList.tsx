/**
 * Fasilitas Masjid (tab di halaman Peta & Fasilitas): perpustakaan, kajian, pusat layanan, barang/anak hilang, penitipan,
 * Zamzam, kursi roda, dll. di Masjidil Haram dan Masjid Nabawi.
 */
import { useState } from "react";
import {
  BookOpen,
  Clock,
  HeartPulse,
  Info,
  Lightbulb,
  MapPin,
  Accessibility,
  ConciergeBell,
} from "lucide-react";
import type { City } from "../lib/prayer";
import {
  FACILITIES,
  FACILITY_GROUPS,
  FACILITY_SOURCES,
  type FacilityGroup,
} from "../data/fasilitasMasjid";
import { Chips, SectionTitle } from "./ui";

const ICON: Record<FacilityGroup, typeof BookOpen> = {
  ilmu: BookOpen,
  layanan: ConciergeBell,
  mobilitas: Accessibility,
  kesehatan: HeartPulse,
};

/** Daftar fasilitas, ditampilkan di tab "Fasilitas" halaman Peta & Fasilitas (/peta?tab=fasilitas). */
export function FasilitasList({ city }: { city: City }) {
  const [group, setGroup] = useState<FacilityGroup | "all">("all");
  const list = FACILITIES[city];

  return (
    <>
      <Chips<FacilityGroup | "all">
        label="Kelompok fasilitas"
        value={group}
        onChange={setGroup}
        options={[
          { value: "all", label: "Semua" },
          ...FACILITY_GROUPS.filter((g) =>
            list.some((f) => f.group === g.value),
          ),
        ]}
      />
      {FACILITY_GROUPS.filter((g) => group === "all" || g.value === group).map(
        (g) => {
          const items = list.filter((f) => f.group === g.value);
          if (!items.length) return null;
          const Icon = ICON[g.value];
          return (
            <section key={g.value} className="flex flex-col gap-2.5">
              <SectionTitle>{g.label}</SectionTitle>
              {items.map((f) => (
                <article
                  key={f.id}
                  className="flex flex-col gap-2 rounded-[20px] border border-line bg-white p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint">
                      <Icon aria-hidden size={19} className="text-pine" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 text-[15px] leading-snug font-extrabold">
                        {f.title}
                      </h3>
                      <p className="m-0 mt-1 text-[13px] leading-relaxed">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                  {(f.where || f.hours) && (
                    <div className="flex flex-col gap-1 rounded-xl bg-sand px-3 py-2">
                      {f.where && (
                        <p className="m-0 flex items-start gap-1.5 text-xs font-semibold">
                          <MapPin
                            aria-hidden
                            size={14}
                            className="mt-px shrink-0 text-pine"
                          />{" "}
                          {f.where}
                        </p>
                      )}
                      {f.hours && (
                        <p className="m-0 flex items-start gap-1.5 text-xs font-semibold">
                          <Clock
                            aria-hidden
                            size={14}
                            className="mt-px shrink-0 text-pine"
                          />{" "}
                          {f.hours}
                        </p>
                      )}
                    </div>
                  )}
                  {f.tip && (
                    <p className="m-0 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
                      <Lightbulb
                        aria-hidden
                        size={14}
                        className="mt-px shrink-0 text-gold-deep"
                      />{" "}
                      {f.tip}
                    </p>
                  )}
                </article>
              ))}
            </section>
          );
        },
      )}
      <div className="flex items-start gap-2 rounded-xl bg-mint/60 px-3 py-2.5 text-xs leading-relaxed">
        <Info aria-hidden size={15} className="mt-0.5 shrink-0 text-pine" />
        <span>
          Lokasi, nomor gerbang, dan jam layanan dapat berubah karena renovasi
          atau musim haji. Bila ragu, tanyakan ke petugas berompi atau Pusat
          Layanan Tamu terdekat. Sumber:{" "}
          {FACILITY_SOURCES.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ", "}
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-pine"
              >
                {s.label}
              </a>
            </span>
          ))}
          .
        </span>
      </div>
    </>
  );
}
