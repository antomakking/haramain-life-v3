import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';

/**
 * Pemilih lokasi bertingkat: Negara → Provinsi → Kota/Kabupaten.
 * - Indonesia: data Kepmendagri No. 300.2.2-2430 Tahun 2025 (kode wilayah yang juga dipakai Dukcapil).
 * - Luar negeri: basis data countries-states-cities (dr5hn).
 * Data dimuat dari /data/lokasi/ hanya saat dibutuhkan. Hasilnya disimpan sebagai satu teks:
 * "Kota/Kabupaten, Provinsi, Negara" agar kompatibel dengan kolom `location` yang sudah ada.
 */

type CountryRow = [iso: string, englishName: string];
type StateRow = [name: string, cities: string[]];

const BASE = '/data/lokasi';
const MAX_LEN = 80;
const cache = new Map<string, Promise<unknown>>();
function load<T>(path: string): Promise<T> {
  if (!cache.has(path)) {
    const p = fetch(`${BASE}/${path}`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return cache.get(path) as Promise<T>;
}

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(['id'], { type: 'region' });
  } catch {
    return null;
  }
})();
/** Nama negara dalam bahasa Indonesia (fallback nama Inggris). */
function countryName(iso: string, en: string): string {
  try {
    const n = regionNames?.of(iso);
    return n && n !== iso ? n : en;
  } catch {
    return en;
  }
}

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’`'ʿʾ]/g, '')
    .trim();

/** Gabungkan ke satu teks, maksimal 80 karakter (kolom `location`). */
export function composeLocation(city: string, province: string, country: string): string {
  if (!city || !country) return '';
  const full = [city, province, country].filter(Boolean).join(', ');
  if (full.length <= MAX_LEN) return full;
  const short = `${city}, ${country}`;
  return short.length <= MAX_LEN ? short : short.slice(0, MAX_LEN);
}

interface Option {
  value: string;
  label: string;
  /** Teks tambahan untuk pencarian (mis. nama Inggris). */
  alt?: string;
}

function Combo({
  label,
  placeholder,
  options,
  value,
  onSelect,
  disabled,
  loading,
  allowFree,
  hint,
}: {
  label: string;
  placeholder: string;
  options: Option[];
  value: string;
  onSelect: (v: string) => void;
  disabled?: boolean;
  loading?: boolean;
  /** Izinkan teks bebas bila tidak ada di daftar. */
  allowFree?: boolean;
  hint?: string;
}) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const selectedLabel = options.find((o) => o.value === value)?.label ?? value;
  const small = options.length <= 60;

  const results = useMemo(() => {
    const q = norm(query);
    if (!q) return small ? options : [];
    if (q.length < 3 && !small) return [];
    const scored: [number, Option][] = [];
    for (const o of options) {
      const l = norm(o.label);
      const a = o.alt ? norm(o.alt) : '';
      // Abaikan awalan "Kabupaten"/"Kota" agar "mak" langsung menemukan "Kota Makassar"
      const core = l.replace(/^(kabupaten|kota|kab\.?) /, '');
      let s = -1;
      if (core.startsWith(q) || l.startsWith(q) || a.startsWith(q)) s = 0;
      else if (l.includes(q) || a.includes(q)) s = 1;
      if (s >= 0) scored.push([s, o]);
    }
    scored.sort((x, y) => x[0] - y[0] || x[1].label.localeCompare(y[1].label, 'id'));
    return scored.slice(0, 60).map(([, o]) => o);
  }, [query, options, small]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pick = (v: string) => {
    onSelect(v);
    setQuery('');
    setOpen(false);
  };
  const free = allowFree && query.trim().length >= 3 && !results.some((o) => norm(o.label) === norm(query)) ? query.trim() : null;
  const total = results.length + (free ? 1 : 0);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, Math.max(total - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && open && total > 0) {
      e.preventDefault();
      if (active < results.length) pick(results[active].value);
      else if (free) pick(free);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && !disabled;
  const needMore = showList && !small && norm(query).length < 3;

  return (
    <div ref={box} className="relative flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold">
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-2 rounded-[14px] border bg-white px-3.5 ${disabled ? 'border-line bg-sand/50' : open ? 'border-ink' : 'border-[#D8CFBD]'}`}
        onClick={() => !disabled && input.current?.focus()}
      >
        {open ? <Search aria-hidden size={17} className="shrink-0 text-muted" /> : value ? <Check aria-hidden size={17} className="shrink-0 text-pine" /> : null}
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          disabled={disabled}
          value={open ? query : selectedLabel}
          placeholder={open && value ? selectedLabel : placeholder}
          onFocus={() => {
            setOpen(true);
            setQuery('');
            setActive(0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onKeyDown={onKey}
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none disabled:text-muted"
        />
        {loading ? (
          <Loader2 aria-hidden size={17} className="shrink-0 animate-spin text-muted" />
        ) : value && !disabled && !open ? (
          <button
            type="button"
            aria-label={`Hapus ${label}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect('');
            }}
            className="flex cursor-pointer border-0 bg-transparent p-1 text-muted"
          >
            <X aria-hidden size={16} />
          </button>
        ) : (
          <ChevronDown aria-hidden size={17} className="shrink-0 text-muted" />
        )}
      </div>
      {hint && !open && <p className="m-0 text-[11px] text-muted">{hint}</p>}
      {showList && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute top-[76px] right-0 left-0 z-30 m-0 max-h-64 list-none overflow-y-auto rounded-[14px] border border-line bg-white p-1 shadow-lg"
        >
          {needMore && <li className="px-3 py-2.5 text-[13px] text-muted">Ketik minimal 3 huruf untuk mencari…</li>}
          {!needMore && total === 0 && <li className="px-3 py-2.5 text-[13px] text-muted">{loading ? 'Memuat data…' : 'Tidak ditemukan'}</li>}
          {results.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(o.value)}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer rounded-[10px] px-3 py-2.5 text-[14px] ${i === active ? 'bg-mint' : ''} ${o.value === value ? 'font-bold' : ''}`}
            >
              {o.label}
            </li>
          ))}
          {free && (
            <li
              role="option"
              aria-selected={false}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(free)}
              onMouseEnter={() => setActive(results.length)}
              className={`cursor-pointer rounded-[10px] px-3 py-2.5 text-[13px] text-pine ${active === results.length ? 'bg-mint' : ''}`}
            >
              Gunakan “<b>{free}</b>”
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** Pecah teks tersimpan menjadi bagian-bagiannya (bila formatnya "Kota, Provinsi, Negara"). */
function parse(value: string): { city: string; province: string; country: string } | null {
  const parts = value.split(',').map((p) => p.trim());
  if (parts.length === 3) return { city: parts[0], province: parts[1], country: parts[2] };
  if (parts.length === 2) return { city: parts[0], province: '', country: parts[1] };
  return null;
}

export function LocationPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [countries, setCountries] = useState<CountryRow[] | null>(null);
  const [iso, setIso] = useState('ID');
  const [states, setStates] = useState<StateRow[] | null>(null);
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [loadingStates, setLoadingStates] = useState(false);
  const [error, setError] = useState(false);
  const init = useRef(value);
  const [legacy, setLegacy] = useState<string | null>(null);

  // Daftar negara + isi awal dari nilai tersimpan
  useEffect(() => {
    let alive = true;
    load<CountryRow[]>('countries.json')
      .then((list) => {
        if (!alive) return;
        setCountries(list);
        const v = init.current.trim();
        if (!v) return;
        const p = parse(v);
        const match = p && list.find(([c, en]) => norm(countryName(c, en)) === norm(p.country) || norm(en) === norm(p.country));
        if (p && match) {
          setIso(match[0]);
          setProvince(p.province);
          setCity(p.city);
        } else setLegacy(v);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);

  // Provinsi & kota untuk negara terpilih
  useEffect(() => {
    let alive = true;
    setStates(null);
    setLoadingStates(true);
    load<StateRow[]>(`n/${iso}.json`)
      .then((d) => alive && setStates(d))
      .catch(() => alive && setError(true))
      .finally(() => alive && setLoadingStates(false));
    return () => {
      alive = false;
    };
  }, [iso]);

  const countryOptions: Option[] = useMemo(
    () =>
      (countries ?? [])
        .map(([c, en]) => ({ value: c, label: countryName(c, en), alt: en }))
        .sort((a, b) => (a.value === 'ID' ? -1 : b.value === 'ID' ? 1 : a.label.localeCompare(b.label, 'id'))),
    [countries],
  );
  const countryLabel = countryOptions.find((o) => o.value === iso)?.label ?? 'Indonesia';
  const provinceOptions: Option[] = useMemo(() => (states ?? []).map(([n]) => ({ value: n, label: n })), [states]);
  const cityOptions: Option[] = useMemo(() => {
    const row = states?.find(([n]) => n === province);
    return (row?.[1] ?? []).map((n) => ({ value: n, label: n }));
  }, [states, province]);
  const isID = iso === 'ID';
  // Arab Saudi memakai istilah wilayah (mintaqah) yang setara provinsi; ibu kotanya sering bernama sama (Wilayah Makkah → Kota Makkah)
  const isSA = iso === 'SA';
  const noStates = states !== null && states.length === 0;

  // Laporkan nilai gabungan setiap kali pilihan berubah
  const emit = (c: string, p: string, ctry: string) => onChange(composeLocation(c, p, ctry));

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-3 rounded-[18px] border border-line bg-[#FBF8F1] p-3.5">
      <legend className="px-1 text-[13px] font-extrabold">Lokasi domisili</legend>
      {legacy && (
        <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs text-muted">
          Lokasi sebelumnya: <b className="text-ink">{legacy}</b>. Pilih ulang agar lebih lengkap.
        </p>
      )}
      {error && <p className="m-0 rounded-xl bg-[#FDECEA] px-3 py-2 text-xs text-live">Data wilayah gagal dimuat. Periksa koneksi lalu muat ulang halaman.</p>}
      <Combo
        label="Negara"
        placeholder="Cari negara…"
        options={countryOptions}
        value={iso}
        loading={!countries && !error}
        onSelect={(v) => {
          const next = v || 'ID';
          setIso(next);
          setProvince('');
          setCity('');
          setLegacy(null);
          onChange('');
        }}
      />
      {!noStates && (
        <Combo
          label={isID ? 'Provinsi' : isSA ? 'Wilayah (Mintaqah)' : 'Provinsi / Negara bagian'}
          placeholder={isID ? 'Pilih provinsi…' : isSA ? 'Pilih wilayah…' : 'Ketik 3 huruf untuk mencari…'}
          hint={isSA ? 'Wilayah setara provinsi. Contoh: Jeddah dan Kota Makkah sama-sama berada di Wilayah Makkah.' : undefined}
          options={provinceOptions}
          value={province}
          loading={loadingStates}
          disabled={!states}
          allowFree={!isID}
          onSelect={(v) => {
            setProvince(v);
            setCity('');
            onChange('');
          }}
        />
      )}
      <Combo
        label={isID ? 'Kota / Kabupaten' : isSA ? 'Kota / Muhafazah' : 'Kota'}
        placeholder={!province && !noStates ? (isSA ? 'Pilih wilayah dulu' : 'Pilih provinsi dulu') : cityOptions.length > 60 ? 'Ketik 3 huruf untuk mencari…' : 'Pilih atau ketik kota…'}
        options={cityOptions}
        value={city}
        disabled={!province && !noStates}
        allowFree={!isID}
        hint={isID ? 'Sumber: Kepmendagri No. 300.2.2-2430 Tahun 2025' : undefined}
        onSelect={(v) => {
          setCity(v);
          setLegacy(null);
          emit(v, province, isID ? 'Indonesia' : countryLabel);
        }}
      />
    </fieldset>
  );
}
