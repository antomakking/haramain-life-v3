/**
 * Panel aktivitas satu akun (Dasbor Admin → Pengguna → Lihat aktivitas):
 * frekuensi masuk, fitur yang dipakai & lamanya, aksi, grafik harian, dan log per sesi.
 */
import { ahad } from '../../lib/hari';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Download } from 'lucide-react';
import type { AdminUser } from '../../lib/admin';
import { downloadCsv } from '../../lib/admin';
import { AST_TZ } from '../../lib/prayer';
import { fetchUserActivity, fmtDuration, summarize, type ActRow, type ViewRow } from '../../lib/userActivity';
import { Card, Chips, SectionTitle } from '../../components/ui';

const nf = new Intl.NumberFormat('id-ID');
const when = (iso: string) =>
  ahad(new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: AST_TZ }).format(new Date(iso)));
const clock = (iso: string) => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: AST_TZ }).format(new Date(iso));
const shortDay = (key: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${key}T00:00:00Z`));

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="p-3">
      <p className="m-0 text-[11px] font-semibold text-muted">{label}</p>
      <p className="m-0 mt-0.5 text-xl font-extrabold tracking-tight tabular-nums">{value}</p>
      {sub && <p className="m-0 text-[10px] text-muted">{sub}</p>}
    </Card>
  );
}

export default function UserActivity({ user, eventNames, onClose }: { user: AdminUser; eventNames: Record<string, string>; onClose: () => void }) {
  const [days, setDays] = useState(30);
  const [raw, setRaw] = useState<{ views: ViewRow[]; acts: ActRow[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(0);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let alive = true;
    setRaw(null);
    setError(null);
    fetchUserActivity(user.id, days)
      .then((r) => alive && setRaw(r))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [user.id, days]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const sum = useMemo(() => (raw ? summarize(raw.views, raw.acts, days, AST_TZ) : null), [raw, days]);
  const maxDaily = Math.max(1, ...(sum?.daily.map((d) => d.seconds) ?? [1]));
  const maxFeat = Math.max(1, ...(sum?.features.map((f) => f.seconds) ?? [1]));
  const sessions = sum ? (showAll ? sum.sessions : sum.sessions.slice(0, 15)) : [];
  const name = user.full_name || user.email;

  const exportCsv = () => {
    if (!sum) return;
    const rows = [...sum.sessions].reverse().flatMap((s, si) =>
      s.pages.map((p) => ({ sesi: si + 1, waktu_ast: when(p.at), fitur: p.feature, halaman: p.path, durasi_detik: p.seconds })),
    );
    downloadCsv(`aktivitas-${(user.full_name || user.email).replace(/[^\w-]+/g, '_')}-${days}hari.csv`, rows);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Aktivitas ${name}`} className="fixed inset-0 z-50 overflow-y-auto bg-sand">
      <div className="mx-auto flex max-w-[480px] flex-col gap-3 px-4 pt-4 pb-28">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-white"
          >
            <ArrowLeft aria-hidden size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-base font-extrabold">{name}</p>
            <p className="m-0 truncate text-xs text-muted">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!sum || sum.views === 0}
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold disabled:opacity-50"
          >
            <Download aria-hidden size={16} /> CSV
          </button>
        </div>

        <Chips<number>
          label="Rentang"
          value={days}
          onChange={setDays}
          options={[
            { value: 7, label: '7 hari' },
            { value: 30, label: '30 hari' },
            { value: 90, label: '90 hari' },
          ]}
        />

        {error && <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">{error}</p>}
        {!sum && !error && <p className="m-0 p-4 text-center text-sm text-muted">Memuat aktivitas…</p>}

        {sum && sum.views === 0 && sum.actions.length === 0 && (
          <Card className="p-4">
            <p className="m-0 text-sm text-muted">Belum ada aktivitas tercatat dalam {days} hari terakhir.</p>
          </Card>
        )}

        {sum && (sum.views > 0 || sum.actions.length > 0) && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Masuk akun" value={`${nf.format(sum.logins)}×`} sub={`Terakhir aktif ${sum.lastActive ? when(sum.lastActive) : '—'}`} />
              <Stat label="Hari aktif" value={nf.format(sum.activeDays)} sub={`dari ${days} hari`} />
              <Stat label="Sesi kunjungan" value={nf.format(sum.sessions.length)} sub={`${nf.format(sum.views)} halaman dibuka`} />
              <Stat
                label="Total waktu"
                value={fmtDuration(sum.totalSeconds)}
                sub={`rata-rata ${fmtDuration(sum.sessions.length ? sum.totalSeconds / sum.sessions.length : 0)}/sesi`}
              />
            </div>

            <section>
              <SectionTitle>Waktu penggunaan per hari</SectionTitle>
              <Card className="p-3">
                <div className="flex h-24 items-end gap-[3px]" aria-label="Grafik waktu penggunaan harian">
                  {sum.daily.map((d) => (
                    <div
                      key={d.day}
                      title={`${shortDay(d.day)}: ${fmtDuration(d.seconds)} · ${d.views} halaman`}
                      className="flex-1 rounded-t-[3px] bg-pine"
                      style={{ height: `${d.seconds ? Math.max(6, (d.seconds / maxDaily) * 100) : 2}%`, opacity: d.seconds ? 1 : 0.18 }}
                    />
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-muted">
                  <span>{shortDay(sum.daily[0].day)}</span>
                  <span>Hari ini</span>
                </div>
              </Card>
            </section>

            <section>
              <SectionTitle right={<span className="text-[11px] font-semibold text-muted">waktu · dibuka</span>}>Fitur yang dipakai</SectionTitle>
              <Card className="overflow-hidden">
                <ul className="m-0 list-none p-0">
                  {sum.features.map((f) => (
                    <li key={f.name} className="border-b border-line-soft px-3.5 py-2.5 last:border-b-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="min-w-0 truncate text-[13px] font-bold">{f.name}</span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums">
                          {fmtDuration(f.seconds)} <span className="text-muted">· {nf.format(f.views)}×</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-mint">
                        <div className="h-full rounded-full bg-gold" style={{ width: `${Math.max(3, (f.seconds / maxFeat) * 100)}%` }} />
                      </div>
                      <p className="m-0 mt-1 text-[10px] text-muted">Terakhir {when(f.last)}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>

            {sum.actions.length > 0 && (
              <section>
                <SectionTitle>Aksi yang dilakukan</SectionTitle>
                <Card className="overflow-hidden">
                  <ul className="m-0 list-none p-0">
                    {sum.actions.map((a) => (
                      <li key={a.name} className="flex justify-between border-b border-line-soft px-3.5 py-2.5 text-[13px] last:border-b-0">
                        <span className="font-semibold">{eventNames[a.name] ?? a.name}</span>
                        <span className="font-bold tabular-nums">{nf.format(a.n)}×</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </section>
            )}

            <section>
              <SectionTitle right={<span className="text-[11px] font-semibold text-muted">{nf.format(sum.sessions.length)} sesi</span>}>Log per sesi</SectionTitle>
              <Card className="overflow-hidden">
                <ul className="m-0 list-none p-0">
                  {sessions.map((s, i) => {
                    const isOpen = open === i;
                    const feats = [...new Set(s.pages.map((p) => p.feature))];
                    return (
                      <li key={s.start} className="border-b border-line-soft last:border-b-0">
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? null : i)}
                          aria-expanded={isOpen}
                          className="flex w-full cursor-pointer items-start gap-2 border-0 bg-transparent px-3.5 py-2.5 text-left"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="m-0 text-[13px] font-bold">
                              {when(s.start)}–{clock(s.end)}
                            </p>
                            <p className="m-0 mt-0.5 line-clamp-2 text-[11px] text-muted">{feats.join(' · ')}</p>
                          </div>
                          <span className="shrink-0 text-xs font-bold tabular-nums">{fmtDuration(s.seconds)}</span>
                          {isOpen ? <ChevronUp aria-hidden size={16} className="mt-0.5 shrink-0" /> : <ChevronDown aria-hidden size={16} className="mt-0.5 shrink-0" />}
                        </button>
                        {isOpen && (
                          <ol className="m-0 list-none bg-sand/60 px-3.5 py-2">
                            {s.pages.map((p, j) => (
                              <li key={`${p.at}-${j}`} className="flex items-baseline gap-2 py-1 text-[12px]">
                                <span className="w-11 shrink-0 tabular-nums text-muted">{clock(p.at)}</span>
                                <span className="min-w-0 flex-1 truncate">
                                  <b>{p.feature}</b> <span className="text-muted">{p.path}</span>
                                </span>
                                <span className="shrink-0 tabular-nums">{fmtDuration(p.seconds)}</span>
                              </li>
                            ))}
                          </ol>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
              {!showAll && sum.sessions.length > 15 && (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="mt-2 h-11 w-full cursor-pointer rounded-2xl border border-ink bg-white text-sm font-bold"
                >
                  Tampilkan semua sesi
                </button>
              )}
            </section>

            <p className="m-0 px-1 text-[11px] leading-snug text-muted">
              Waktu dalam AST (Makkah). Sesi = rangkaian kunjungan tanpa jeda lebih dari 30 menit.{' '}
              {sum.measuredFrom
                ? `Lama penggunaan diukur dari waktu halaman terlihat di layar sejak ${when(sum.measuredFrom)}; sebelum itu berupa perkiraan.`
                : 'Lama penggunaan saat ini masih perkiraan dari jarak antar-halaman; pengukuran tepat berjalan untuk kunjungan berikutnya.'}{' '}
              Hanya mencatat saat pengguna masuk akun dan tidak mematikan "Statistik anonim".
            </p>
          </>
        )}
      </div>
    </div>
  );
}
