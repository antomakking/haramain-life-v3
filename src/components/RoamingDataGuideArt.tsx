/**
 * Panduan bergambar menyalakan Roaming Data (Android & iPhone), digambar dengan
 * komponen agar senada dengan desain Haramain Life (hijau tua, emas, pasir) dan
 * tetap tajam di semua layar. Dipakai di RoamingActivationGuide.
 */
import { useState, type ReactNode } from 'react';
import { Bluetooth, ChevronRight, Plane, Settings, Signal, Smartphone, Wifi } from 'lucide-react';

type Lang = 'id' | 'en';
type OS = 'android' | 'ios';
type T = { id: string; en: string };
const t = (x: T, lang: Lang) => x[lang];

/* ---------- bagian kecil ---------- */

function Toggle({ on = true }: { on?: boolean }) {
  return (
    <span className={`relative inline-block h-[11px] w-[20px] shrink-0 rounded-full ${on ? 'bg-pine' : 'bg-line'}`}>
      <span className={`absolute top-[1.5px] size-2 rounded-full bg-white shadow ${on ? 'right-[1.5px]' : 'left-[1.5px]'}`} />
    </span>
  );
}

function Phone({ os, title, children }: { os: OS; title?: string; children: ReactNode }) {
  return (
    <div className="relative mx-auto aspect-[9/17] w-full max-w-[112px] rounded-[18px] bg-ink p-[4px] shadow-[0_6px_16px_-8px_rgba(19,38,29,.55)]">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[14px] bg-sand">
        {os === 'ios' ? (
          <span className="absolute top-[4px] left-1/2 h-[6px] w-[30px] -translate-x-1/2 rounded-full bg-ink" />
        ) : (
          <span className="absolute top-[4px] left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-ink" />
        )}
        <div className="flex h-[16px] shrink-0 items-end justify-between px-2 text-[5.5px] font-bold text-ink">
          <span>9:41</span>
          <span className="flex items-center gap-[2px]">
            <Signal aria-hidden size={6} strokeWidth={3} />
            <Wifi aria-hidden size={6} strokeWidth={3} />
          </span>
        </div>
        {title && <p className="m-0 px-2 pt-1 text-[7.5px] leading-tight font-extrabold text-ink">{title}</p>}
        <div className="flex flex-1 flex-col px-1.5 pt-1 pb-2">{children}</div>
      </div>
    </div>
  );
}

/** Baris menu pengaturan; `hit` = baris yang perlu ditekan (disorot emas). */
function Row({ icon, label, hit, right }: { icon?: ReactNode; label: string; hit?: boolean; right?: ReactNode }) {
  return (
    <div
      className={`flex items-center gap-1 rounded-[6px] px-1 py-[3.5px] text-[6px] leading-tight font-bold ${
        hit ? 'relative z-10 scale-[1.06] bg-white text-ink ring-[1.5px] ring-gold shadow-[0_3px_8px_-3px_rgba(132,90,9,.6)]' : 'text-muted'
      }`}
    >
      {icon && <span className={`grid size-[10px] shrink-0 place-items-center rounded-[3px] ${hit ? 'bg-pine text-gold' : 'bg-mint text-pine'}`}>{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {right ?? <ChevronRight aria-hidden size={6} className="shrink-0 opacity-60" />}
    </div>
  );
}

/** Layar beranda dengan ikon Pengaturan disorot. */
function HomeScreen({ label }: { label: string }) {
  return (
    <div className="grid flex-1 grid-cols-3 content-start gap-x-1 gap-y-1.5 px-0.5 pt-1.5">
      {Array.from({ length: 9 }).map((_, i) =>
        i === 4 ? (
          <div key={i} className="relative z-10 flex flex-col items-center gap-[2px]">
            <span className="grid size-[19px] place-items-center rounded-[6px] bg-pine text-gold ring-2 ring-gold ring-offset-1 ring-offset-sand">
              <Settings aria-hidden size={11} strokeWidth={2.4} />
            </span>
            <span className="text-[5px] font-extrabold text-ink">{label}</span>
          </div>
        ) : (
          <div key={i} className="flex flex-col items-center gap-[2px]">
            <span className={`size-[17px] rounded-[6px] ${i % 3 === 0 ? 'bg-mint' : i % 3 === 1 ? 'bg-cream' : 'bg-line'}`} />
            <span className="h-[2px] w-3 rounded bg-line" />
          </div>
        ),
      )}
    </div>
  );
}

/** Jari penunjuk kecil berwarna emas. */
function Tap() {
  return <span aria-hidden className="pointer-events-none absolute right-[10%] bottom-[16%] z-20 size-3 rounded-full border-2 border-white bg-gold/90 shadow" />;
}

/* ---------- isi tiap sistem ---------- */

type Step = { label: T; screen: (lang: Lang) => ReactNode };

const ANDROID: Step[] = [
  {
    label: { id: 'Buka Pengaturan (Setelan)', en: 'Open Settings' },
    screen: (lang) => (
      <Phone os="android">
        <HomeScreen label={lang === 'id' ? 'Setelan' : 'Settings'} />
        <Tap />
      </Phone>
    ),
  },
  {
    label: { id: 'Pilih Jaringan & Internet (Samsung: Koneksi)', en: 'Choose Network & Internet (Samsung: Connections)' },
    screen: (lang) => (
      <Phone os="android" title={lang === 'id' ? 'Setelan' : 'Settings'}>
        <div className="flex flex-col gap-[3px]">
          <Row icon={<Wifi aria-hidden size={6} />} label="Wi-Fi" />
          <Row icon={<Signal aria-hidden size={6} />} label={lang === 'id' ? 'Jaringan & Internet' : 'Network & Internet'} hit />
          <Row icon={<Bluetooth aria-hidden size={6} />} label="Bluetooth" />
          <Row icon={<Smartphone aria-hidden size={6} />} label={lang === 'id' ? 'Aplikasi' : 'Apps'} />
        </div>
      </Phone>
    ),
  },
  {
    label: { id: 'Buka Jaringan seluler, aktifkan Roaming', en: 'Open Mobile network, turn on Roaming' },
    screen: (lang) => (
      <Phone os="android" title={lang === 'id' ? 'Jaringan seluler' : 'Mobile network'}>
        <div className="flex flex-col gap-[3px]">
          <Row label={lang === 'id' ? 'Data seluler' : 'Mobile data'} right={<Toggle />} />
          <Row label={lang === 'id' ? 'Roaming data' : 'Data roaming'} hit right={<Toggle />} />
          <Row label={lang === 'id' ? 'Operator jaringan' : 'Network operators'} />
          <Row label="APN" />
        </div>
      </Phone>
    ),
  },
];

const IOS: Step[] = [
  {
    label: { id: 'Buka Pengaturan', en: 'Open Settings' },
    screen: (lang) => (
      <Phone os="ios">
        <HomeScreen label={lang === 'id' ? 'Pengaturan' : 'Settings'} />
        <Tap />
      </Phone>
    ),
  },
  {
    label: { id: 'Pilih Seluler', en: 'Choose Cellular' },
    screen: (lang) => (
      <Phone os="ios" title={lang === 'id' ? 'Pengaturan' : 'Settings'}>
        <div className="flex flex-col gap-[3px]">
          <Row icon={<Plane aria-hidden size={6} />} label={lang === 'id' ? 'Mode Pesawat' : 'Airplane Mode'} right={<Toggle on={false} />} />
          <Row icon={<Wifi aria-hidden size={6} />} label="Wi-Fi" />
          <Row icon={<Bluetooth aria-hidden size={6} />} label="Bluetooth" />
          <Row icon={<Signal aria-hidden size={6} />} label={lang === 'id' ? 'Seluler' : 'Cellular'} hit />
        </div>
      </Phone>
    ),
  },
  {
    label: { id: 'Pilihan Data Seluler, aktifkan Roaming Data', en: 'Cellular Data Options, turn on Data Roaming' },
    screen: (lang) => (
      <Phone os="ios" title={lang === 'id' ? 'Pilihan Data Seluler' : 'Cellular Data Options'}>
        <div className="flex flex-col gap-[3px]">
          <Row label={lang === 'id' ? 'Data Seluler' : 'Cellular Data'} right={<Toggle />} />
          <Row label={lang === 'id' ? 'Roaming Data' : 'Data Roaming'} hit right={<Toggle />} />
          <Row label={lang === 'id' ? 'Suara & Data' : 'Voice & Data'} />
          <Row label={lang === 'id' ? 'Mode Data' : 'Data Mode'} />
        </div>
      </Phone>
    ),
  },
];

function guessOS(): OS {
  if (typeof navigator === 'undefined') return 'android';
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'ios' : 'android';
}

export function RoamingDataGuideArt({ lang }: { lang: Lang }) {
  const [os, setOs] = useState<OS>(guessOS);
  const steps = os === 'android' ? ANDROID : IOS;

  return (
    <figure className="m-0 overflow-hidden rounded-[22px] bg-ink text-white">
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3">
        <div>
          <p className="m-0 text-[11px] font-bold tracking-[.14em] text-gold uppercase">{lang === 'id' ? 'Panduan bergambar' : 'Picture guide'}</p>
          <p className="m-0 mt-0.5 text-[17px] leading-tight font-extrabold">
            {lang === 'id' ? 'Nyalakan Roaming Data di HP' : 'Turn on Data Roaming'}
          </p>
        </div>
        <div role="tablist" aria-label={lang === 'id' ? 'Jenis HP' : 'Phone type'} className="grid grid-cols-2 gap-1 rounded-2xl bg-ink-2 p-1">
          {(['android', 'ios'] as OS[]).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={os === k}
              onClick={() => setOs(k)}
              className={`h-9 cursor-pointer rounded-xl border-0 text-[13px] font-extrabold transition-colors ${
                os === k ? 'bg-gold text-ink' : 'bg-transparent text-sub'
              }`}
            >
              {k === 'android' ? 'Android' : 'iPhone'}
            </button>
          ))}
        </div>
      </div>

      <ol className="m-0 grid list-none grid-cols-3 gap-2 rounded-t-[20px] bg-sand px-3 pt-4 pb-4 text-ink">
        {steps.map((s, i) => (
          <li key={`${os}-${i}`} className="flex min-w-0 flex-col gap-2">
            {s.screen(lang)}
            <div className="flex items-start gap-1.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-extrabold text-gold">{i + 1}</span>
              <span className="text-[11px] leading-snug font-bold">{t(s.label, lang)}</span>
            </div>
          </li>
        ))}
      </ol>

      <figcaption className="flex items-center gap-2 bg-sand px-4 pb-4 text-[11px] leading-snug text-muted">
        <Plane aria-hidden size={14} className="shrink-0 text-gold-deep" />
        {lang === 'id'
          ? 'Setibanya di Arab Saudi, matikan Mode Pesawat lalu pastikan Data Seluler dan Roaming Data menyala.'
          : 'When you land in Saudi Arabia, turn off Airplane Mode and make sure Mobile Data and Data Roaming are on.'}
      </figcaption>
    </figure>
  );
}
