/**
 * Dasbor admin (khusus akun di tabel public.admins).
 * Teks sengaja hanya Bahasa Indonesia karena dipakai pengelola.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Activity, CheckCircle2, Download, KeyRound, Mail, MapPin, MessageCircle, Phone, RefreshCw, Search, ShieldAlert, ShieldCheck, ShieldOff } from 'lucide-react';
import { ADMIN_AREAS, useAuth, type AdminArea } from '../state/Auth';
import { AST_TZ } from '../lib/prayer';
import { downloadCsv, fetchDashboard, fetchOrphanProofs, removeOrphanProofs, type OrphanProof, fetchEvents, fetchPageViews, fetchUserNames, fetchUsers, sendPasswordReset, setAdminRole, LOG_PAGE, type AdminUser, type Dashboard, type EventRow, type KeyCount, type PageViewRow } from '../lib/admin';
import { whatsappUrl } from '../lib/phone';
import ContentAdmin from './admin/ContentAdmin';
import SaranAdmin from './admin/SaranAdmin';
import FushaAdmin from './admin/FushaAdmin';
import UserActivity from './admin/UserActivity';
import RoamingAdmin from './admin/RoamingAdmin';
import StoreAdmin from './admin/StoreAdmin';
import { adminCountStorePending } from '../lib/store';
import { adminCountPending } from '../lib/roaming';
import { countSaranBaru } from '../lib/saran';
import { adminCountPraktikMenunggu } from '../lib/fushaPraktik';
import { PageHeader } from '../components/PageHeader';
import { Card, Chips, DarkSegmented, Page, SectionTitle } from '../components/ui';

const nf = new Intl.NumberFormat('id-ID');

const PAGE_NAMES: Record<string, string> = {
  '/': 'Beranda',
  '/store': 'Store',
  '/masuk': 'Masuk / Daftar',
  '/riwayat': 'Riwayat',
  '/profil': 'Profil',
  '/live/makkah': 'Live Makkah',
  '/live/madinah': 'Live Madinah',
  '/jadwal-shalat': 'Jadwal Shalat',
  '/jadwal-shalat/kalender': 'Kalender Shalat',
  '/jadwal-shalat/kiblat': 'Arah Kiblat',
  '/imam': 'Imam & Muadzin',
  '/estimasi': 'Estimasi Manasik',
  '/peta': 'Peta Haramain',
  '/tren': 'Tren Keramaian',
  '/jurnal': 'Jurnal Ibadah',
  '/cuaca': 'Cuaca',
  '/audio-adzan': 'Audio Adzan',
  '/imam/murottal': 'Video Murottal',
  '/darurat': 'Kontak Darurat',
  '/bahasa-arab': 'Bahasa Arab',
  '/ziyarah/museum/makkah': 'Museum Makkah',
  '/ziyarah/museum/madinah': 'Museum Madinah',
  '/doa': 'Dzikir & Doa',
  '/roaming': 'Paket Roaming',
  '/hotel-kuliner': 'Hotel & Kuliner',
  '/kuliner': 'Hotel & Kuliner',
  '/kajian': 'Jadwal Kajian',
  '/belajar/haji': 'Belajar Haji',
  '/belajar/umrah': 'Belajar Umrah',
  '/berita': 'Berita',
  '/fawaid': 'Fawaid',
  '/video-kajian': 'Video Kajian',
  '/quran': "Al-Qur'an",
  '/quran/tadarus': 'Rekap Tadarus',
  '/sirah': 'Sirah Nabawiyah',
  '/pendamping-umrah': 'Pendamping Umrah',
  '/pendamping-haji': 'Pendamping Haji',
  '/ziyarah': 'Tempat Ziyarah',
  '/ziyarah/sejarah/makkah': 'Sejarah Kota Makkah',
  '/ziyarah/sejarah/madinah': 'Sejarah Kota Madinah',
  '/tentang': 'Tentang',
  '/privasi': 'Kebijakan Privasi',
  '/admin': 'Admin',
};

const EVENT_NAMES: Record<string, string> = {
  play_live: 'Putar siaran live',
  play_audio: 'Putar audio',
  copy_estimator: 'Salin rencana manasik',
  add_to_cart: 'Tambah ke keranjang',
  install_app: 'Pasang aplikasi',
  reminder_on: 'Nyalakan pengingat adzan',
  open_roaming_portal: 'Buka portal roaming',
  sign_up: 'Daftar akun',
  sign_in: 'Masuk akun',
  journal_add: 'Tambah jurnal',
  belajar_step_done: 'Tandai langkah manasik',
  sirah_bab_done: 'Selesai membaca bab sirah',
  umrah_start: 'Mulai Pendamping Umrah',
  umrah_step_done: 'Selesai satu langkah umrah',
  umrah_done: 'Menyelesaikan umrah (Pendamping)',
  haji_start: 'Mulai Pendamping Haji',
  haji_step_done: 'Selesai satu langkah haji',
  haji_done: 'Menyelesaikan haji (Pendamping)',
  play_video: 'Putar video kajian',
  quran_mark: 'Tandai batas bacaan Al-Qur\'an',
  page_time: 'Lama di halaman',
  roaming_choose: 'Pilih paket roaming',
  roaming_order: 'Pesan paket roaming',
  roaming_proof: 'Unggah bukti transfer roaming',
  store_order: 'Pesan di Store',
  store_proof: 'Unggah bukti transfer Store',
  ebook_download: 'Unduh e-book',
};

const LABELS: Record<string, string> = {
  mobile: 'HP',
  tablet: 'Tablet',
  desktop: 'Komputer',
  android: 'Android',
  ios: 'iOS (iPhone/iPad)',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  chrome: 'Chrome',
  safari: 'Safari',
  firefox: 'Firefox',
  edge: 'Edge',
  samsung: 'Samsung Internet',
  id: 'Indonesia',
  en: 'English',
  makkah: 'Makkah',
  madinah: 'Madinah',
  other: 'Lainnya',
  '-': 'Tidak diketahui',
};

const label = (k: string) => LABELS[k] ?? k;
const shortDay = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${iso}T12:00:00`));
const fullTime = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: AST_TZ }).format(new Date(iso));

function StatTile({ label: l, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <Card className="p-3.5">
      <p className="m-0 text-xs font-semibold text-muted">{l}</p>
      <p className="m-0 mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{typeof value === 'number' ? nf.format(value) : value}</p>
      {sub && <p className="m-0 mt-0.5 text-[11px] text-muted">{sub}</p>}
    </Card>
  );
}

/** Grafik batang satu seri dengan tooltip saat disentuh/diarahkan. */
function Bars({ data, title, height = 160 }: { data: { label: string; value: number; detail: string }[]; title: string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const active = hover ?? data.length - 1;
  const showEvery = data.length > 14 ? Math.ceil(data.length / 7) : 1;
  return (
    <figure className="m-0">
      <div className="mb-2 flex min-h-10 items-end justify-between gap-2">
        <figcaption className="text-xs font-semibold text-muted">{title}</figcaption>
        {data[active] && (
          <p className="m-0 text-right text-xs" aria-live="polite">
            <span className="font-extrabold text-ink">{data[active].label}</span>
            <br />
            <span className="text-muted">{data[active].detail}</span>
          </p>
        )}
      </div>
      <div
        role="img"
        aria-label={`${title}: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`}
        className="relative flex items-end gap-[2px] border-b border-line"
        style={{ height }}
        onMouseLeave={() => setHover(null)}
      >
        {[0.5, 1].map((f) => (
          <span key={f} aria-hidden className="absolute right-0 left-0 border-t border-dashed border-line-soft" style={{ bottom: height * f }} />
        ))}
        {data.map((d, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            aria-hidden
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onClick={() => setHover(i)}
            className="relative flex h-full min-w-0 flex-1 cursor-pointer items-end border-0 bg-transparent p-0"
          >
            <span
              className={`block w-full rounded-t-[4px] ${i === active ? 'bg-gold' : 'bg-pine'}`}
              style={{ height: d.value === 0 ? 0 : Math.max(2, (d.value / max) * (height - 8)) }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px]" aria-hidden>
        {data.map((d, i) => (
          <span key={i} className="min-w-0 flex-1 overflow-visible text-center text-[10px] whitespace-nowrap text-muted">
            {i % showEvery === 0 ? d.label.split(' ')[0] : ''}
          </span>
        ))}
      </div>
      <p className="m-0 mt-1 text-right text-[10px] text-muted">maks. {nf.format(max)}</p>
    </figure>
  );
}

/** Daftar batang horizontal untuk perbandingan kategori. */
function HList({ items, total }: { items: { label: string; n: number; extra?: string }[]; total?: number }) {
  const sum = total ?? items.reduce((s, x) => s + x.n, 0);
  const max = Math.max(1, ...items.map((x) => x.n));
  if (items.length === 0) return <p className="m-0 text-sm text-muted">Belum ada data.</p>;
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {items.map((x) => (
        <li key={x.label}>
          <div className="flex items-baseline justify-between gap-2 text-[13px]">
            <span className="min-w-0 truncate font-semibold">{x.label}</span>
            <span className="shrink-0 font-extrabold tabular-nums">
              {nf.format(x.n)}
              {sum > 0 && <span className="ml-1 font-semibold text-muted">({Math.round((x.n / sum) * 100)}%)</span>}
            </span>
          </div>
          {x.extra && <p className="m-0 text-[11px] text-muted">{x.extra}</p>}
          <div className="mt-1 h-2 rounded-full bg-line-soft" aria-hidden>
            <div className="h-2 rounded-full bg-pine" style={{ width: `${(x.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Breakdown({ title, data }: { title: string; data: KeyCount[] }) {
  return (
    <Card className="p-4">
      <SectionTitle>{title}</SectionTitle>
      <HList items={data.map((d) => ({ label: label(d.key), n: d.n }))} />
    </Card>
  );
}

/** Berkas bukti transfer yang tidak dipakai pesanan mana pun (menghemat kuota Storage). */
function OrphanProofs() {
  const [items, setItems] = useState<OrphanProof[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const check = () => {
    setBusy(true);
    setMsg(null);
    fetchOrphanProofs(7)
      .then(setItems)
      .catch((e) => setMsg(`Gagal memeriksa: ${e.message ?? e}. Pastikan SQL 0012_batas_penyalahgunaan.sql sudah dijalankan.`))
      .finally(() => setBusy(false));
  };

  const clean = () => {
    if (!items?.length) return;
    if (!window.confirm(`Hapus ${items.length} berkas bukti yang tidak dipakai pesanan mana pun? Berkas yang dihapus tidak bisa dikembalikan.`)) return;
    setBusy(true);
    removeOrphanProofs(items)
      .then((n) => {
        setMsg(`${nf.format(n)} berkas dihapus.`);
        setItems([]);
      })
      .catch((e) => setMsg(`Gagal menghapus: ${e.message ?? e}`))
      .finally(() => setBusy(false));
  };

  return (
    <Card className="p-4">
      <SectionTitle>Berkas bukti tak terpakai</SectionTitle>
      <p className="m-0 text-xs text-muted">
        Bukti transfer berumur lebih dari 7 hari yang tidak tercatat di pesanan mana pun. Menghapusnya menghemat kuota Storage.
      </p>
      {items && <p className="m-0 mt-2 text-sm font-semibold">{items.length ? `${nf.format(items.length)} berkas ditemukan.` : 'Tidak ada berkas tak terpakai.'}</p>}
      {msg && <p className="m-0 mt-2 text-xs break-words text-muted">{msg}</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" disabled={busy} onClick={check} className="h-10 cursor-pointer rounded-full border border-line bg-white px-4 text-xs font-bold disabled:opacity-50">
          Periksa
        </button>
        {!!items?.length && (
          <button type="button" disabled={busy} onClick={clean} className="h-10 cursor-pointer rounded-full border-0 bg-[#9B1C14] px-4 text-xs font-bold text-white disabled:opacity-50">
            Hapus {nf.format(items.length)} berkas
          </button>
        )}
      </div>
    </Card>
  );
}

function Overview() {
  const { isSuperAdmin } = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setBusy(true);
    setError(null);
    fetchDashboard(days)
      .then(setData)
      .catch((e) => setError(e.message ?? String(e)))
      .finally(() => setBusy(false));
  }, [days]);
  useEffect(load, [load]);

  if (error)
    return (
      <Card className="p-4">
        <p className="m-0 text-sm font-semibold text-[#9B1C14]">Gagal memuat statistik.</p>
        <p className="m-0 mt-1 text-xs break-words text-muted">{error}</p>
        <p className="m-0 mt-2 text-xs text-muted">
          Pastikan SQL tahap 3 (<code>0002_tahap3_dasbor_admin.sql</code>) sudah dijalankan di Supabase.
        </p>
        <button type="button" onClick={load} className="mt-3 h-10 cursor-pointer rounded-full border-0 bg-ink px-4 text-xs font-bold text-white">
          Coba lagi
        </button>
      </Card>
    );

  const t = data?.totals;
  const standalonePct = t && t.visitors > 0 ? Math.round((t.standalone / t.visitors) * 100) : 0;

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Chips<number>
          label="Rentang waktu"
          value={days}
          onChange={setDays}
          options={[
            { value: 7, label: '7 hari' },
            { value: 30, label: '30 hari' },
            { value: 90, label: '90 hari' },
          ]}
        />
        <button
          type="button"
          onClick={load}
          aria-label="Muat ulang"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-white"
        >
          <RefreshCw aria-hidden size={18} className={busy ? 'animate-spin' : ''} />
        </button>
      </div>

      {!data ? (
        <div className="h-64 animate-pulse rounded-[20px] bg-line" role="status" aria-label="Memuat" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <StatTile label="Pengunjung" value={t!.visitors} sub={`${nf.format(t!.today_visitors)} hari ini`} />
            <StatTile label="Halaman dibuka" value={t!.views} sub={`${nf.format(t!.today_views)} hari ini`} />
            <StatTile label="Pengunjung baru" value={t!.new_visitors} sub={`Total sepanjang waktu ${nf.format(t!.all_visitors)}`} />
            <StatTile label="Akun terdaftar" value={t!.users} sub={`+${nf.format(t!.new_users)} di rentang ini`} />
            <StatTile label="Buka sebagai aplikasi" value={`${standalonePct}%`} sub={`${nf.format(t!.standalone)} pengunjung`} />
            <StatTile label="Catatan jurnal" value={t!.journal_entries} sub="di rentang ini" />
          </div>

          <Card className="p-4">
            <Bars
              title="Pengunjung unik per hari (AST)"
              data={data.daily.map((d) => ({
                label: shortDay(d.day),
                value: d.visitors,
                detail: `${nf.format(d.visitors)} pengunjung · ${nf.format(d.views)} halaman`,
              }))}
            />
          </Card>

          <Card className="p-4">
            <SectionTitle>Halaman terpopuler</SectionTitle>
            <HList
              total={t!.views}
              items={data.pages.map((p) => ({ label: PAGE_NAMES[p.path] ?? p.path, n: p.views, extra: `${p.path} · ${nf.format(p.visitors)} pengunjung` }))}
            />
          </Card>

          <Card className="p-4">
            <Bars
              title="Halaman dibuka per jam (AST)"
              height={120}
              data={Array.from({ length: 24 }, (_, h) => {
                const n = data.hours.find((x) => x.hour === h)?.n ?? 0;
                return { label: `${String(h).padStart(2, '0')}:00`, value: n, detail: `${nf.format(n)} halaman` };
              })}
            />
          </Card>

          <Card className="p-4">
            <SectionTitle>Aksi pengunjung</SectionTitle>
            <HList items={data.events.filter((e) => e.key !== 'page_time').map((e) => ({ label: EVENT_NAMES[e.key] ?? e.key, n: e.n }))} />
          </Card>

          <Breakdown title="Perangkat" data={data.devices} />
          <Breakdown title="Sistem operasi" data={data.os} />
          <Breakdown title="Peramban" data={data.browsers} />
          <Breakdown title="Bahasa" data={data.langs} />
          <Breakdown title="Kota pilihan" data={data.cities} />
          <Breakdown title="Sumber kunjungan" data={data.referrers} />
          {isSuperAdmin && <OrphanProofs />}
          <p className="m-0 px-1 text-[11px] text-muted">
            Diperbarui {fullTime(data.generated_at)} AST. Statistik hanya mencakup pengunjung yang tidak mematikan "Statistik anonim".
          </p>
        </>
      )}
    </>
  );
}

function Logs() {
  const [kind, setKind] = useState<'views' | 'events'>('views');
  const [rows, setRows] = useState<(PageViewRow | EventRow)[]>([]);
  const [names, setNames] = useState<Map<string, { name: string; email: string }>>(new Map());
  const [page, setPage] = useState(0);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(
    async (p: number, reset: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const next = kind === 'views' ? await fetchPageViews(p) : await fetchEvents(p);
        setRows((r) => (reset ? next : [...r, ...next]));
        setDone(next.length < LOG_PAGE);
        setPage(p);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [kind],
  );

  useEffect(() => {
    setRows([]);
    loadPage(0, true);
  }, [loadPage]);

  useEffect(() => {
    fetchUserNames()
      .then(setNames)
      .catch(() => {});
  }, []);

  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(
      `haramain-${kind === 'views' ? 'kunjungan' : 'aksi'}-${stamp}.csv`,
      rows.map((r) => ({
        ...r,
        nama: r.user_id ? names.get(r.user_id)?.name ?? '' : '',
        email: r.user_id ? names.get(r.user_id)?.email ?? '' : '',
        waktu_ast: fullTime(r.created_at),
      })),
    );
  };

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Chips<'views' | 'events'>
          label="Jenis log"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'views', label: 'Kunjungan halaman' },
            { value: 'events', label: 'Aksi' },
          ]}
        />
        <button
          type="button"
          onClick={exportCsv}
          disabled={rows.length === 0}
          className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold disabled:opacity-50"
        >
          <Download aria-hidden size={16} /> CSV
        </button>
      </div>

      {error && <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">{error}</p>}

      <Card className="overflow-hidden">
        {rows.length === 0 && !busy ? (
          <p className="m-0 p-4 text-sm text-muted">Belum ada log.</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {rows.map((r) => {
              const isEvent = 'name' in r;
              const title = isEvent ? EVENT_NAMES[r.name] ?? r.name : PAGE_NAMES[r.path] ?? r.path;
              const who = r.user_id ? names.get(r.user_id) : undefined;
              const sub = isEvent ? `${r.path ?? ''}${Object.keys(r.props ?? {}).length ? ` · ${JSON.stringify(r.props)}` : ''}` : `${r.path}${r.referrer_host ? ` · dari ${r.referrer_host}` : ''}`;
              return (
                <li key={`${isEvent ? 'e' : 'v'}${r.id}`} className="flex items-start gap-3 border-b border-line-soft px-4 py-2.5 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-[13px] font-extrabold text-pine" title={who?.email}>
                      {r.user_id ? who?.name ?? 'Akun' : 'Tamu'}
                      {!r.user_id && <span className="font-mono text-[10px] font-semibold text-muted"> #{r.visitor_id.slice(0, 6)}</span>}
                    </p>
                    <p className="m-0 text-[13px] font-semibold">{title}</p>
                    <p className="m-0 truncate text-[11px] text-muted">{sub}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="m-0 text-[11px] font-semibold tabular-nums">{fullTime(r.created_at)}</p>
                    {who?.email && <p className="m-0 max-w-[140px] truncate text-[10px] text-muted">{who.email}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {!done && rows.length > 0 && (
        <button
          type="button"
          onClick={() => loadPage(page + 1, false)}
          disabled={busy}
          className="h-11 cursor-pointer rounded-2xl border border-ink bg-white text-sm font-bold disabled:opacity-60"
        >
          {busy ? 'Memuat…' : 'Muat lebih banyak'}
        </button>
      )}
      <p className="m-0 px-1 text-[11px] text-muted">Waktu dalam AST. #kode = 6 karakter awal ID acak perangkat pengunjung.</p>
    </>
  );
}

type RoleChoice = 'none' | 'admin' | 'super';
const roleOf = (u: AdminUser): RoleChoice => (!u.is_admin ? 'none' : u.admin_role === 'admin' ? 'admin' : 'super');

/** Super Admin: atur peran akun lain dan menu yang boleh dibuka Admin. */
function RoleEditor({ u, onChange }: { u: AdminUser; onChange: (u: AdminUser) => void }) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<RoleChoice>(roleOf(u));
  const [perms, setPerms] = useState<AdminArea[]>(u.admin_permissions ?? []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const current = roleOf(u);
  const revoking = role === 'none' && current !== 'none';

  const save = async () => {
    if (role === 'admin' && perms.length === 0) return setErr('Pilih minimal satu menu.');
    const who = u.full_name ? `${u.full_name} (${u.email})` : u.email;
    const msg =
      role === 'none'
        ? `Cabut semua akses admin ${who}?`
        : role === 'super'
          ? `Jadikan ${who} Super Admin? Akun ini bisa membuka semua menu dan mengatur admin lain.`
          : `Jadikan ${who} Admin dengan menu: ${ADMIN_AREAS.filter((a) => perms.includes(a.key))
              .map((a) => a.label)
              .join(', ')}?`;
    if (!window.confirm(msg)) return;
    setBusy(true);
    setErr('');
    try {
      await setAdminRole(u.id, role === 'none' ? null : role, role === 'admin' ? perms : []);
      onChange({
        ...u,
        is_admin: role !== 'none',
        admin_role: role === 'none' ? null : role,
        admin_permissions: role === 'admin' ? perms : [],
      });
      setOpen(false);
    } catch (e) {
      const m = (e as Error).message;
      setErr(/admin_set_admin|schema cache|does not exist/i.test(m) ? 'Jalankan dulu supabase/migrations/0013_peran_admin.sql di SQL Editor Supabase.' : m);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 cursor-pointer items-center gap-1.5 self-start rounded-xl border border-line bg-white px-3 text-xs font-bold"
      >
        <ShieldCheck aria-hidden size={15} className="text-pine" /> {current === 'none' ? 'Jadikan admin' : 'Atur peran admin'}
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-cream/30 p-3 text-[12px]">
      <p className="m-0 text-[13px] font-extrabold">Peran akun</p>
      <div className="flex flex-wrap gap-3">
        {(
          [
            ['none', 'Bukan admin'],
            ['admin', 'Admin (menu tertentu)'],
            ['super', 'Super Admin'],
          ] as [RoleChoice, string][]
        ).map(([v, l]) => (
          <label key={v} className="flex items-center gap-1.5">
            <input type="radio" name={`peran-${u.id}`} checked={role === v} onChange={() => setRole(v)} /> {l}
          </label>
        ))}
      </div>
      {role === 'admin' && (
        <fieldset className="m-0 flex flex-wrap gap-x-4 gap-y-1.5 border-0 p-0">
          <legend className="mb-1 text-[11px] font-semibold text-muted">Menu yang boleh dibuka</legend>
          {ADMIN_AREAS.map((a) => (
            <label key={a.key} className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={perms.includes(a.key)}
                onChange={(e) => setPerms((p) => (e.target.checked ? [...p, a.key] : p.filter((x) => x !== a.key)))}
              />
              {a.label}
            </label>
          ))}
        </fieldset>
      )}
      {role === 'super' && <p className="m-0 text-[11px] text-muted">Super Admin membuka semua menu dan bisa mengatur admin lain.</p>}
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">Gagal: {err}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-0 px-4 text-xs font-bold text-white disabled:opacity-60 ${revoking ? 'bg-[#9B1C14]' : 'bg-ink'}`}
        >
          {revoking ? <ShieldOff aria-hidden size={15} /> : <ShieldCheck aria-hidden size={15} />}
          {busy ? 'Menyimpan…' : 'Simpan peran'}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setRole(current);
            setPerms(u.admin_permissions ?? []);
            setErr('');
          }}
          className="h-9 cursor-pointer rounded-xl border border-line bg-white px-3 text-xs font-bold"
        >
          Batal
        </button>
      </div>
    </div>
  );
}

function UserCard({ u, onActivity, onChange }: { u: AdminUser; onActivity: () => void; onChange: (u: AdminUser) => void }) {
  const { user: me, isSuperAdmin } = useAuth();
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');
  const isMe = me?.id === u.id;
  const reset = async () => {
    if (!window.confirm(`Kirim email atur ulang kata sandi ke ${u.email}?`)) return;
    setState('busy');
    const e = await sendPasswordReset(u.email);
    if (e) {
      setErr(e);
      setState('error');
    } else setState('sent');
  };
  const dt = (iso: string | null) => (iso ? fullTime(iso).replace(/\.\d{2}$/, '') : '—');
  return (
    <li className="flex flex-col gap-2 border-b border-line-soft px-4 py-3.5 last:border-b-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 flex flex-wrap items-center gap-1.5 text-sm font-extrabold">
            {u.full_name || '(tanpa nama)'}
            {u.is_admin && (
              <span className="rounded-md bg-ink px-1.5 py-px text-[9px] font-extrabold text-white">
                {u.admin_role === 'admin' ? 'ADMIN' : 'SUPER ADMIN'}
              </span>
            )}
            {!u.email_confirmed_at && <span className="rounded-md bg-cream px-1.5 py-px text-[9px] font-extrabold text-[#6B4A0C]">BELUM KONFIRMASI</span>}
          </p>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-[13px] break-all">
            <Mail aria-hidden size={14} className="shrink-0 text-pine" />
            <a href={`mailto:${u.email}`} className="text-leaf">
              {u.email}
            </a>
          </p>
          <p className="m-0 mt-0.5 flex items-center gap-1.5 text-[13px]">
            <Phone aria-hidden size={14} className="shrink-0 text-pine" />
            {u.phone ? (
              <>
                <a href={`tel:${u.phone}`}>{u.phone}</a>
                <a href={whatsappUrl(u.phone)} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-0.5 text-xs font-bold text-leaf">
                  <MessageCircle aria-hidden size={13} /> WA
                </a>
              </>
            ) : (
              <span className="text-muted">Belum diisi</span>
            )}
          </p>
          <p className="m-0 mt-0.5 flex items-center gap-1.5 text-[13px]">
            <MapPin aria-hidden size={14} className="shrink-0 text-pine" />
            {u.location ? u.location : <span className="text-muted">Belum diisi</span>}
          </p>
        </div>
        <span className="shrink-0 text-right text-[11px] text-muted">
          {nf.format(u.journal_count)} jurnal
        </span>
      </div>
      <p className="m-0 text-[11px] text-muted">
        Daftar {dt(u.created_at)} · Terakhir masuk {dt(u.last_sign_in_at)}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onActivity}
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-ink px-3 text-xs font-bold text-white"
        >
          <Activity aria-hidden size={15} className="text-gold" /> Lihat aktivitas
        </button>
        {state === 'sent' ? (
          <p className="m-0 flex items-center gap-1.5 text-xs font-bold text-pine">
            <CheckCircle2 aria-hidden size={15} /> Email atur ulang terkirim ke {u.email}
          </p>
        ) : (
          <button
            type="button"
            onClick={reset}
            disabled={state === 'busy'}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold disabled:opacity-60"
          >
            <KeyRound aria-hidden size={15} /> {state === 'busy' ? 'Mengirim…' : 'Kirim reset kata sandi'}
          </button>
        )}
        {state === 'error' && <p className="m-0 w-full text-[11px] font-semibold text-[#9B1C14]">Gagal: {err}</p>}
      </div>
      {isSuperAdmin && !isMe && <RoleEditor u={u} onChange={onChange} />}
      {isSuperAdmin && isMe && <p className="m-0 text-[11px] font-semibold text-muted">Akun Anda (Super Admin). Peran akun sendiri tidak bisa diubah.</p>}
    </li>
  );
}

function Users() {
  const [activityOf, setActivityOf] = useState<AdminUser | null>(null);
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const total = rows[0]?.total_count ?? 0;

  const loadPage = useCallback(
    async (p: number, reset: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const next = await fetchUsers(query, p);
        setRows((r) => (reset ? next : [...r, ...next]));
        setPage(p);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [query],
  );

  useEffect(() => {
    loadPage(0, true);
  }, [loadPage]);

  const exportCsv = () =>
    downloadCsv(
      `haramain-pengguna-${new Date().toISOString().slice(0, 10)}.csv`,
      rows.map((u) => ({
        nama: u.full_name ?? '',
        email: u.email,
        no_hp: u.phone ?? '',
        lokasi: u.location ?? '',
        daftar_ast: fullTime(u.created_at),
        terakhir_masuk_ast: u.last_sign_in_at ? fullTime(u.last_sign_in_at) : '',
        email_terkonfirmasi: u.email_confirmed_at ? 'ya' : 'belum',
        admin: u.is_admin ? 'ya' : '',
        jumlah_jurnal: u.journal_count,
      })),
    );

  return (
    <>
      {activityOf && <UserActivity user={activityOf} eventNames={EVENT_NAMES} onClose={() => setActivityOf(null)} />}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(q.trim());
        }}
        className="flex gap-2"
      >
        <label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3">
          <Search aria-hidden size={18} className="text-muted" />
          <span className="sr-only">Cari pengguna</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nama, email, no. HP, lokasi"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
          />
        </label>
        <button type="submit" className="h-11 cursor-pointer rounded-xl border-0 bg-ink px-4 text-sm font-bold text-white">
          Cari
        </button>
      </form>

      <div className="flex items-center justify-between gap-2">
        <p className="m-0 text-xs font-semibold text-muted">
          {busy && rows.length === 0 ? 'Memuat…' : `${nf.format(total)} pengguna${query ? ` cocok dengan "${query}"` : ''}`}
        </p>
        <button
          type="button"
          onClick={exportCsv}
          disabled={rows.length === 0}
          className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold disabled:opacity-50"
        >
          <Download aria-hidden size={16} /> CSV
        </button>
      </div>

      {error && (
        <Card className="p-4">
          <p className="m-0 text-sm font-semibold text-[#9B1C14]">Gagal memuat pengguna.</p>
          <p className="m-0 mt-1 text-xs break-words text-muted">{error}</p>
          <p className="m-0 mt-2 text-xs text-muted">
            Pastikan SQL <code>0004_tahap3b_data_pengguna.sql</code> sudah dijalankan di Supabase.
          </p>
        </Card>
      )}

      {rows.length > 0 && (
        <Card className="overflow-hidden">
          <ul className="m-0 list-none p-0">
            {rows.map((u) => (
              <UserCard key={u.id} u={u} onActivity={() => setActivityOf(u)} onChange={(n) => setRows((r) => r.map((x) => (x.id === n.id ? n : x)))} />
            ))}
          </ul>
        </Card>
      )}
      {!busy && !error && rows.length === 0 && <p className="m-0 px-1 text-sm text-muted">Tidak ada pengguna.</p>}

      {rows.length < total && (
        <button
          type="button"
          onClick={() => loadPage(page + 1, false)}
          disabled={busy}
          className="h-11 cursor-pointer rounded-2xl border border-ink bg-white text-sm font-bold disabled:opacity-60"
        >
          {busy ? 'Memuat…' : 'Muat lebih banyak'}
        </button>
      )}
      <p className="m-0 px-1 text-[11px] leading-snug text-muted">
        No. HP & lokasi diisi pengguna sendiri saat mendaftar atau di Profil. Tombol reset mengirim tautan ke email pengguna; kata sandi tidak pernah terlihat oleh admin. Super Admin mengatur siapa yang menjadi admin dan menu apa saja yang boleh dibuka; peran akun sendiri tidak bisa diubah.
      </p>
    </>
  );
}

type Tab = 'overview' | 'users' | 'logs' | 'roaming' | 'store' | 'content' | 'saran' | 'fusha';
const TABS: Tab[] = ['overview', 'users', 'logs', 'roaming', 'store', 'content', 'saran', 'fusha'];
/** Menu (hak) yang dibutuhkan tiap tab. */
const TAB_AREA: Record<Tab, AdminArea> = {
  overview: 'statistik',
  users: 'pengguna',
  logs: 'statistik',
  roaming: 'roaming',
  store: 'store',
  content: 'konten',
  saran: 'saran',
  fusha: 'fusha',
};

export default function AdminPage() {
  const { user, isAdmin, isSuperAdmin, adminCan, loading } = useAuth();
  const [params] = useSearchParams();
  const initial = params.get('tab') as Tab | null;
  const [picked, setTab] = useState<Tab>(initial && TABS.includes(initial) ? initial : 'overview');
  const allowed = TABS.filter((t) => adminCan(TAB_AREA[t]));
  const tab: Tab = allowed.includes(picked) ? picked : (allowed[0] ?? 'overview');
  const [storePending, setStorePending] = useState(0);
  const [saranBaru, setSaranBaru] = useState(0);
  const [roamingPending, setRoamingPending] = useState(0);
  const [fushaMenunggu, setFushaMenunggu] = useState(0);
  useEffect(() => {
    if (!isAdmin) return;
    if (adminCan('saran')) countSaranBaru().then(setSaranBaru);
    if (adminCan('roaming')) adminCountPending().then(setRoamingPending);
    if (adminCan('store')) adminCountStorePending().then(setStorePending);
    if (adminCan('fusha')) adminCountPraktikMenunggu().then(setFushaMenunggu);
  }, [isAdmin, adminCan, tab]);

  return (
    <>
      <PageHeader title="Dasbor Admin" subtitle={isAdmin ? (isSuperAdmin ? 'Super Admin · Haramain Life' : 'Admin · Haramain Life') : 'Haramain Life'}>
        {isAdmin && (
          <DarkSegmented<Tab>
            label="Bagian dasbor"
            value={tab}
            onChange={setTab}
            options={(
              [
                { value: 'overview', label: 'Ringkasan' },
                { value: 'users', label: 'Pengguna' },
                { value: 'logs', label: 'Log' },
                { value: 'roaming', label: roamingPending ? `Roaming (${roamingPending})` : 'Roaming' },
                { value: 'store', label: storePending ? `Store (${storePending})` : 'Store' },
                { value: 'content', label: 'Konten' },
                { value: 'saran', label: saranBaru ? `Saran (${saranBaru})` : 'Saran' },
                { value: 'fusha', label: fushaMenunggu ? `Ujian Fusha (${fushaMenunggu})` : 'Ujian Fusha' },
              ] as { value: Tab; label: string }[]
            ).filter((o) => allowed.includes(o.value))}
          />
        )}
      </PageHeader>
      <Page>
        {loading ? (
          <div className="h-40 animate-pulse rounded-[20px] bg-line" role="status" aria-label="Memuat" />
        ) : user && isAdmin && allowed.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="m-0 text-sm text-muted">Akun admin ini belum diberi menu. Minta Super Admin mengaturnya di tab Pengguna.</p>
          </Card>
        ) : !user || !isAdmin ? (
          <Card className="flex flex-col items-center gap-3 p-6 text-center">
            <ShieldAlert aria-hidden size={36} className="text-gold-nav" />
            <p className="m-0 text-base font-extrabold">Khusus admin</p>
            <p className="m-0 text-sm text-muted">
              {user ? 'Akun ini belum terdaftar sebagai admin. Minta Super Admin menjadikan akun Anda admin di tab Pengguna, atau tambahkan lewat SQL (lihat docs/SUPABASE.md bagian 5).' : 'Masuk dengan akun admin untuk melihat dasbor.'}
            </p>
            {!user && (
              <Link to="/masuk?next=%2Fadmin" className="flex h-11 items-center rounded-full bg-gold px-5 text-sm font-extrabold text-ink">
                Masuk
              </Link>
            )}
          </Card>
        ) : tab === 'overview' ? (
          <Overview />
        ) : tab === 'users' ? (
          <Users />
        ) : tab === 'content' ? (
          <ContentAdmin />
        ) : tab === 'saran' ? (
          <SaranAdmin />
        ) : tab === 'fusha' ? (
          <FushaAdmin />
        ) : tab === 'roaming' ? (
          <RoamingAdmin />
        ) : tab === 'store' ? (
          <StoreAdmin />
        ) : (
          <Logs />
        )}
      </Page>
    </>
  );
}
