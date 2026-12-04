import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import {
  BedDouble,
  BookOpen,
  Car,
  Check,
  ChevronRight,
  Ear,
  Hash,
  HeartPulse,
  Info,
  Landmark,
  Layers,
  MessagesSquare,
  Navigation,
  Play,
  RotateCcw,
  Search,
  ShoppingBag,
  Smile,
  Sparkles,
  Square,
  UtensilsCrossed,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { pick, useI18n, type Lang } from '../i18n';
import { ALL_PHRASES, CATEGORIES, DIALOGS, HEARD, type ArabMode, type Phrase, type Variant } from '../data/bahasaArab';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page, SectionTitle } from '../components/ui';

type T = { id: string; en: string };
const S = {
  title: { id: 'Bahasa Arab Haji & Umrah', en: 'Arabic for Hajj & Umrah' },
  sub: { id: 'Percakapan fusha & ammiyah Saudi', en: 'Standard & Saudi colloquial Arabic' },
  amm: { id: 'Ammiyah Saudi', en: 'Saudi dialect' },
  fusha: { id: 'Fusha (baku)', en: 'Fusha (standard)' },
  modeLabel: { id: 'Pilih ragam bahasa', en: 'Choose variety' },
  introT: { id: 'Fusha atau ammiyah?', en: 'Fusha or ammiyah?' },
  intro: {
    id: 'Fusha adalah bahasa Arab baku — dipahami semua orang Arab dan petugas dari negara mana pun. Ammiyah adalah bahasa sehari-hari warga Saudi; di Makkah & Madinah yang dipakai logat Hijaz. Untuk belanja dan naik taksi, ammiyah terdengar lebih akrab. Banyak penjual di sekitar Haram juga bisa sedikit bahasa Indonesia.',
    en: 'Fusha is standard Arabic, understood by every Arab and by staff of any nationality. Ammiyah is everyday Saudi speech; Makkah & Madinah use the Hijazi accent. For shopping and taxis ammiyah sounds friendlier.',
  },
  latinKey: { id: 'Cara baca latin: sy = ش, dz = ذ, ts = ث, dh = ض, zh = ظ, \' = ع. Orang Saudi sering membaca ق sebagai “g” (gahwah = kopi).', en: "Latin key: sy = ش, dz = ذ, ts = ث, dh = ض, zh = ظ, ' = ع. Saudis often say ق as “g”." },
  search: { id: 'Cari frasa (mis. harga, toilet, taksi)', en: 'Search phrases (e.g. price, toilet, taxi)' },
  results: { id: '{n} frasa ditemukan', en: '{n} phrases found' },
  dialogs: { id: 'Contoh percakapan', en: 'Sample conversations' },
  lines: { id: '{n} kalimat', en: '{n} lines' },
  phrases: { id: 'Frasa per situasi', en: 'Phrases by situation' },
  count: { id: '{n} frasa', en: '{n} phrases' },
  heard: { id: 'Sering Anda dengar', en: "Things you'll hear" },
  heardSub: { id: 'Ucapan petugas (askar) dan pedagang yang perlu Anda pahami', en: 'What guards and sellers often say to you' },
  practice: { id: 'Latihan kartu hafalan', en: 'Flashcard practice' },
  practiceSub: { id: '{k} dari {n} frasa sudah hafal', en: '{k} of {n} phrases learnt' },
  other: { id: 'Fusha', en: 'Fusha' },
  otherAmm: { id: 'Ammiyah', en: 'Ammiyah' },
  listen: { id: 'Dengarkan', en: 'Listen' },
  stop: { id: 'Berhenti', en: 'Stop' },
  playAll: { id: 'Putar semua', en: 'Play all' },
  you: { id: 'Anda', en: 'You' },
  noVoice: { id: 'Suara bahasa Arab belum tersedia di perangkat ini. Pasang suara “Arabic” di pengaturan Text-to-speech ponsel.', en: 'No Arabic voice on this device. Install an Arabic text-to-speech voice in your phone settings.' },
  back: { id: 'Kembali ke Bahasa Arab', en: 'Back to Arabic' },
  all: { id: 'Semua', en: 'All' },
  showAnswer: { id: 'Lihat jawaban', en: 'Show answer' },
  again: { id: 'Ulangi lagi', en: 'Again' },
  known: { id: 'Sudah hafal', en: 'Got it' },
  howSay: { id: 'Bagaimana mengatakan:', en: 'How do you say:' },
  done: { id: 'Semua frasa di set ini sudah hafal. Mā syā Allāh!', en: 'You know every phrase in this set!' },
  reset: { id: 'Ulangi dari awal', en: 'Start over' },
  progress: { id: '{k}/{n} hafal', en: '{k}/{n} learnt' },
} satisfies Record<string, T>;

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

const CAT_ICON: Record<string, LucideIcon> = {
  salam: Smile,
  dasar: Sparkles,
  masjid: Landmark,
  transport: Car,
  hotel: BedDouble,
  belanja: ShoppingBag,
  makan: UtensilsCrossed,
  angka: Hash,
  arah: Navigation,
  sehat: HeartPulse,
};

/* ---------- Ragam bahasa (tersimpan) ---------- */
const MODE_KEY = 'hl-arab-mode';
const modeSubs = new Set<() => void>();
function readMode(): ArabMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'fusha' ? 'fusha' : 'amm';
  } catch {
    return 'amm';
  }
}
function setMode(m: ArabMode) {
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch {
    /* abaikan */
  }
  modeSubs.forEach((f) => f());
}
function useMode(): ArabMode {
  return useSyncExternalStore(
    (f) => {
      modeSubs.add(f);
      return () => modeSubs.delete(f);
    },
    readMode,
    () => 'amm',
  );
}

/* ---------- Frasa yang sudah hafal ---------- */
const KNOWN_KEY = 'hl-arab-known';
const knownSubs = new Set<() => void>();
let knownCache: string | null = null;
function readKnownRaw(): string {
  if (knownCache !== null) return knownCache;
  try {
    knownCache = localStorage.getItem(KNOWN_KEY) ?? '[]';
  } catch {
    knownCache = '[]';
  }
  return knownCache;
}
function writeKnown(list: string[]) {
  knownCache = JSON.stringify(list);
  try {
    localStorage.setItem(KNOWN_KEY, knownCache);
  } catch {
    /* abaikan */
  }
  knownSubs.forEach((f) => f());
}
function useKnown(): Set<string> {
  const raw = useSyncExternalStore(
    (f) => {
      knownSubs.add(f);
      return () => knownSubs.delete(f);
    },
    readKnownRaw,
    () => '[]',
  );
  return useMemo(() => {
    try {
      return new Set(JSON.parse(raw) as string[]);
    } catch {
      return new Set<string>();
    }
  }, [raw]);
}

/* ---------- Suara (Text-to-Speech peramban) ---------- */
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Nama suara Arab laki-laki yang umum di Windows/Edge, macOS/iOS & Android. */
const MALE_VOICE = /hamed|naayf|shakir|fahed|zayed|omar|taim|hamdan|moaz|maged|tarik|bassel|rami|majed|male|ard-|arz-/i;

function arabicVoice(): SpeechSynthesisVoice | undefined {
  const ar = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ar'));
  return ar.find((v) => MALE_VOICE.test(v.name) || MALE_VOICE.test(v.voiceURI)) ?? ar.find((v) => v.lang === 'ar-SA') ?? ar[0];
}

/** Audio suara laki-laki dari server (Gemini TTS, di-cache). */
const ttsUrl = (text: string) => `/api/tts?t=${encodeURIComponent(text.trim())}`;

function useSpeech() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [noVoice, setNoVoice] = useState(false);
  const queue = useRef<{ id: string; text: string }[]>([]);
  const audio = useRef<HTMLAudioElement | null>(null);
  // Bila server suara gagal (mis. kuota habis), pakai suara perangkat untuk sisa sesi.
  const serverDown = useRef(false);

  const stop = useCallback(() => {
    queue.current = [];
    if (audio.current) {
      audio.current.onended = audio.current.onerror = null;
      audio.current.pause();
    }
    if (canSpeak) window.speechSynthesis.cancel();
    setPlaying(null);
  }, []);

  const speakDevice = useCallback((item: { id: string; text: string }, next: () => void) => {
    if (!canSpeak) {
      setNoVoice(true);
      queue.current = [];
      setPlaying(null);
      return;
    }
    const u = new SpeechSynthesisUtterance(item.text);
    u.lang = 'ar-SA';
    const v = arabicVoice();
    if (v) u.voice = v;
    else if (window.speechSynthesis.getVoices().length > 0) setNoVoice(true);
    u.rate = 0.85;
    u.pitch = 0.9;
    u.onend = () => next();
    u.onerror = () => {
      queue.current = [];
      setPlaying(null);
    };
    window.speechSynthesis.speak(u);
  }, []);

  const next = useCallback(() => {
    const item = queue.current.shift();
    if (!item) {
      setPlaying(null);
      return;
    }
    setPlaying(item.id);
    if (serverDown.current) return speakDevice(item, next);
    const a = audio.current ?? (audio.current = new Audio());
    a.onended = () => next();
    a.onerror = () => {
      serverDown.current = true;
      speakDevice(item, next);
    };
    a.src = ttsUrl(item.text);
    a.play().catch(() => {
      a.onerror = null;
      serverDown.current = true;
      speakDevice(item, next);
    });
  }, [speakDevice]);

  const play = useCallback(
    (items: { id: string; text: string }[]) => {
      stop();
      queue.current = [...items];
      next();
    },
    [next, stop],
  );

  useEffect(() => () => stop(), [stop]);
  return { playing, play, stop, noVoice };
}
type Speech = ReturnType<typeof useSpeech>;

function SpeakButton({ id, text, sp, lang }: { id: string; text: string; sp: Speech; lang: Lang }) {
  const on = sp.playing === id;
  return (
    <button
      type="button"
      onClick={() => (on ? sp.stop() : sp.play([{ id, text }]))}
      aria-label={pick(on ? S.stop : S.listen, lang)}
      className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 ${on ? 'bg-gold text-ink' : 'bg-mint text-pine'}`}
    >
      {on ? <Square aria-hidden size={16} fill="currentColor" /> : <Volume2 aria-hidden size={18} />}
    </button>
  );
}

function NoVoiceNote({ sp, lang }: { sp: Speech; lang: Lang }) {
  if (!sp.noVoice) return null;
  return <p className="m-0 rounded-2xl bg-sand px-3.5 py-2.5 text-xs leading-snug text-ink">{pick(S.noVoice, lang)}</p>;
}

function ModeToggle() {
  const { lang } = useI18n();
  const mode = useMode();
  return (
    <DarkSegmented<ArabMode>
      label={pick(S.modeLabel, lang)}
      value={mode}
      onChange={setMode}
      options={[
        { value: 'amm', label: pick(S.amm, lang) },
        { value: 'fusha', label: pick(S.fusha, lang) },
      ]}
    />
  );
}

function ArabicText({ v, size = 'text-[24px]' }: { v: Variant; size?: string }) {
  return (
    <>
      <p dir="rtl" lang="ar" className={`m-0 font-arabic leading-[1.7] ${size}`}>
        {v.ar}
      </p>
      <p className="m-0 text-[13px] font-semibold text-pine italic">{v.lat}</p>
    </>
  );
}

function PhraseCard({ p, sp }: { p: Phrase; sp: Speech }) {
  const { lang } = useI18n();
  const mode = useMode();
  const main = p[mode];
  const other = p[mode === 'amm' ? 'fusha' : 'amm'];
  const differs = other.lat.replace(/[^a-z]/gi, '') !== main.lat.replace(/[^a-z]/gi, '');
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-start gap-3">
        <h3 className="m-0 min-w-0 flex-1 text-[15px] leading-snug font-extrabold">{pick(p.mean, lang)}</h3>
        <SpeakButton id={p.key} text={main.ar} sp={sp} lang={lang} />
      </div>
      <ArabicText v={main} />
      {differs && (
        <p className="m-0 text-xs text-muted">
          <b>{pick(mode === 'amm' ? S.other : S.otherAmm, lang)}:</b>{' '}
          <span dir="rtl" lang="ar" className="font-arabic text-[15px]">
            {other.ar}
          </span>{' '}
          · <i>{other.lat}</i>
        </p>
      )}
      {p.note && <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs leading-snug">{pick(p.note, lang)}</p>}
    </Card>
  );
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ'‘’ʿ]/g, '');

/* ---------- Halaman utama ---------- */
function Home() {
  const { lang } = useI18n();
  const sp = useSpeech();
  const known = useKnown();
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const k = norm(q.trim());
    if (k.length < 2) return [];
    return ALL_PHRASES.filter((p) => norm(`${p.mean.id} ${p.mean.en} ${p.fusha.lat} ${p.amm.lat}`).includes(k) || `${p.fusha.ar} ${p.amm.ar}`.includes(q.trim()));
  }, [q]);
  const knownCount = ALL_PHRASES.filter((p) => known.has(p.key)).length;

  return (
    <>
      <PageHeader title={pick(S.title, lang)} subtitle={pick(S.sub, lang)}>
        <ModeToggle />
      </PageHeader>
      <Page>
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3">
          <Search aria-hidden size={18} className="text-muted" />
          <input
            type="text"
            role="searchbox"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={pick(S.search, lang)}
            aria-label={pick(S.search, lang)}
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Hapus" className="cursor-pointer border-0 bg-transparent p-1 text-muted">
              <X aria-hidden size={18} />
            </button>
          )}
        </div>

        {q.trim().length >= 2 ? (
          <>
            <p className="m-0 px-1 text-xs font-bold text-muted">{fill(pick(S.results, lang), { n: results.length })}</p>
            <NoVoiceNote sp={sp} lang={lang} />
            {results.map((p) => (
              <PhraseCard key={p.key} p={p} sp={sp} />
            ))}
          </>
        ) : (
          <>
            <Card className="flex flex-col gap-2 p-4">
              <h2 className="m-0 flex items-center gap-2 text-[15px] font-extrabold">
                <Info aria-hidden size={18} className="text-gold-deep" /> {pick(S.introT, lang)}
              </h2>
              <p className="m-0 text-[13px] leading-relaxed">{pick(S.intro, lang)}</p>
              <p className="m-0 text-xs leading-relaxed text-muted">{pick(S.latinKey, lang)}</p>
            </Card>

            <Link to="/bahasa-arab/latihan" className="flex items-center gap-3.5 rounded-[22px] bg-ink p-4 text-white no-underline">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-gold text-ink">
                <Layers aria-hidden size={28} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-extrabold">{pick(S.practice, lang)}</span>
                <span className="block text-xs text-sub">{fill(pick(S.practiceSub, lang), { k: knownCount, n: ALL_PHRASES.length })}</span>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink-2">
                  <span className="block h-full rounded-full bg-gold" style={{ width: `${(knownCount / ALL_PHRASES.length) * 100}%` }} />
                </span>
              </span>
              <ChevronRight aria-hidden size={20} className="shrink-0 text-gold" />
            </Link>

            <section>
              <SectionTitle>{pick(S.dialogs, lang)}</SectionTitle>
              <div className="flex flex-col gap-2.5">
                {DIALOGS.map((d) => (
                  <Link key={d.id} to={`/bahasa-arab/dialog/${d.id}`} className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white p-3.5 text-inherit no-underline">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-mint">
                      <MessagesSquare aria-hidden size={22} className="text-pine" strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-extrabold">{pick(d.title, lang)}</span>
                      <span className="block text-xs leading-snug text-muted">
                        {pick(d.scene, lang)} · {fill(pick(S.lines, lang), { n: d.lines.length })}
                      </span>
                    </span>
                    <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <SectionTitle>{pick(S.phrases, lang)}</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map((c) => {
                  const Icon = CAT_ICON[c.id] ?? BookOpen;
                  return (
                    <Link key={c.id} to={`/bahasa-arab/frasa/${c.id}`} className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-3.5 text-inherit no-underline">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-mint">
                        <Icon aria-hidden size={22} className="text-pine" strokeWidth={1.8} />
                      </span>
                      <span>
                        <span className="block text-[13px] leading-snug font-extrabold">{pick(c.title, lang)}</span>
                        <span className="mt-0.5 block text-[11px] font-semibold text-muted">{fill(pick(S.count, lang), { n: c.phrases.length })}</span>
                      </span>
                    </Link>
                  );
                })}
                <Link to="/bahasa-arab/dengar" className="col-span-2 flex items-center gap-3.5 rounded-[20px] border border-line bg-white p-3.5 text-inherit no-underline">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-mint">
                    <Ear aria-hidden size={22} className="text-pine" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-extrabold">{pick(S.heard, lang)}</span>
                    <span className="block text-[11px] leading-snug text-muted">{pick(S.heardSub, lang)}</span>
                  </span>
                  <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
                </Link>
              </div>
            </section>
          </>
        )}
      </Page>
    </>
  );
}

function BackLink() {
  const { lang } = useI18n();
  return (
    <Link to="/bahasa-arab" className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
      {pick(S.back, lang)} <ChevronRight aria-hidden size={16} />
    </Link>
  );
}

/* ---------- Frasa per kategori ---------- */
function CategoryView({ id }: { id: string }) {
  const { lang } = useI18n();
  const sp = useSpeech();
  const c = CATEGORIES.find((x) => x.id === id);
  if (!c) return <Navigate to="/bahasa-arab" replace />;
  return (
    <>
      <PageHeader title={pick(c.title, lang)} subtitle={pick(c.desc, lang)}>
        <ModeToggle />
      </PageHeader>
      <Page>
        <NoVoiceNote sp={sp} lang={lang} />
        {c.phrases.map((p) => (
          <PhraseCard key={p.key} p={p} sp={sp} />
        ))}
        <BackLink />
      </Page>
    </>
  );
}

/* ---------- Dialog ---------- */
function DialogView({ id }: { id: string }) {
  const { lang } = useI18n();
  const mode = useMode();
  const sp = useSpeech();
  const d = DIALOGS.find((x) => x.id === id);
  if (!d) return <Navigate to="/bahasa-arab" replace />;
  const all = d.lines.map((l, i) => ({ id: `${d.id}-${i}`, text: l[mode].ar }));
  return (
    <>
      <PageHeader title={pick(d.title, lang)} subtitle={pick(d.scene, lang)}>
        <ModeToggle />
      </PageHeader>
      <Page>
        {(
          <button
            type="button"
            onClick={() => (sp.playing ? sp.stop() : sp.play(all))}
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink text-sm font-extrabold text-white"
          >
            {sp.playing ? <Square aria-hidden size={16} fill="currentColor" /> : <Play aria-hidden size={18} fill="currentColor" />}
            {pick(sp.playing ? S.stop : S.playAll, lang)}
          </button>
        )}
        <NoVoiceNote sp={sp} lang={lang} />
        <div className="flex flex-col gap-3">
          {d.lines.map((l, i) => {
            const me = l.who === 'me';
            const key = `${d.id}-${i}`;
            const v = l[mode];
            return (
              <div key={key} className={`flex flex-col ${me ? 'items-end' : 'items-start'}`}>
                <span className="mb-1 px-1 text-[11px] font-bold text-muted">{me ? pick(S.you, lang) : pick(d.them, lang)}</span>
                <div
                  className={`flex w-[88%] flex-col gap-1.5 rounded-[20px] border p-3.5 ${me ? 'rounded-tr-md border-[#EAD9A8] bg-[#FBF3DC]' : 'rounded-tl-md border-line bg-white'} ${
                    sp.playing === key ? 'ring-2 ring-gold' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <ArabicText v={v} size="text-[22px]" />
                    </div>
                    <SpeakButton id={key} text={v.ar} sp={sp} lang={lang} />
                  </div>
                  <p className="m-0 text-[13px] leading-snug">{pick(l.mean, lang)}</p>
                </div>
              </div>
            );
          })}
        </div>
        <BackLink />
      </Page>
    </>
  );
}

/* ---------- Sering didengar ---------- */
function HeardView() {
  const { lang } = useI18n();
  const sp = useSpeech();
  return (
    <>
      <PageHeader title={pick(S.heard, lang)} subtitle={pick(S.heardSub, lang)} />
      <Page>
        <NoVoiceNote sp={sp} lang={lang} />
        {HEARD.map((h, i) => (
          <Card key={h.lat} className="flex items-start gap-3 p-4">
            <div className="min-w-0 flex-1">
              <ArabicText v={h} size="text-[22px]" />
              <p className="m-0 mt-1 text-[14px] font-extrabold">{pick(h.mean, lang)}</p>
              <p className="m-0 text-[11px] font-semibold text-muted">{pick(h.who, lang)}</p>
            </div>
            <SpeakButton id={`heard-${i}`} text={h.ar} sp={sp} lang={lang} />
          </Card>
        ))}
        <BackLink />
      </Page>
    </>
  );
}

/* ---------- Latihan kartu ---------- */
function PracticeView() {
  const { lang } = useI18n();
  const mode = useMode();
  const sp = useSpeech();
  const known = useKnown();
  const [set, setSet] = useState('all');
  const [skipped, setSkipped] = useState<string[]>([]);
  const [reveal, setReveal] = useState(false);

  const pool = useMemo(() => {
    const list = set === 'all' ? ALL_PHRASES : (CATEGORIES.find((c) => c.id === set)?.phrases ?? []);
    // Urutan acak setiap kali set dipilih agar latihan tidak selalu dimulai dari frasa yang sama
    return [...list].sort(() => Math.random() - 0.5);
  }, [set]);
  const unknown = pool.filter((p) => !known.has(p.key));
  // Kartu berikutnya: yang belum hafal dan belum dilewati di putaran ini
  const fresh = unknown.filter((p) => !skipped.includes(p.key));
  const card = fresh[0] ?? unknown[0];
  const knownInSet = pool.length - unknown.length;

  const go = (markKnown: boolean) => {
    if (!card) return;
    sp.stop();
    if (markKnown) writeKnown([...known, card.key]);
    else setSkipped((s) => (fresh.length <= 1 ? [] : [...s, card.key]));
    setReveal(false);
  };
  const reset = () => {
    writeKnown([...known].filter((k) => !pool.some((p) => p.key === k)));
    setSkipped([]);
    setReveal(false);
  };

  const options = [{ value: 'all', label: pick(S.all, lang) }, ...CATEGORIES.map((c) => ({ value: c.id, label: pick(c.title, lang) }))];

  return (
    <>
      <PageHeader title={pick(S.practice, lang)} subtitle={fill(pick(S.progress, lang), { k: knownInSet, n: pool.length })}>
        <ModeToggle />
      </PageHeader>
      <Page>
        <div role="radiogroup" aria-label={pick(S.phrases, lang)} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {options.map((o) => {
            const on = o.value === set;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setSet(o.value);
                  setSkipped([]);
                  setReveal(false);
                }}
                className={`h-10 shrink-0 cursor-pointer rounded-full border px-4 text-[13px] font-bold whitespace-nowrap ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'}`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-pine transition-all" style={{ width: `${pool.length ? (knownInSet / pool.length) * 100 : 0}%` }} />
        </div>

        {card ? (
          <Card className="flex min-h-[280px] flex-col gap-3 p-5">
            <p className="m-0 text-xs font-bold text-muted">{pick(S.howSay, lang)}</p>
            <h2 className="m-0 text-[20px] leading-snug font-extrabold">{pick(card.mean, lang)}</h2>
            {reveal ? (
              <div className="flex flex-col gap-1 rounded-2xl bg-mint/60 p-4">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <ArabicText v={card[mode]} size="text-[26px]" />
                  </div>
                  <SpeakButton id={card.key} text={card[mode].ar} sp={sp} lang={lang} />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setReveal(true)}
                className="mt-auto h-12 cursor-pointer rounded-2xl border-2 border-dashed border-line bg-transparent text-sm font-extrabold text-pine"
              >
                {pick(S.showAnswer, lang)}
              </button>
            )}
            {reveal && (
              <div className="mt-auto grid grid-cols-2 gap-2.5">
                <button type="button" onClick={() => go(false)} className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-line bg-white text-sm font-extrabold text-ink">
                  <RotateCcw aria-hidden size={16} /> {pick(S.again, lang)}
                </button>
                <button type="button" onClick={() => go(true)} className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-0 bg-pine text-sm font-extrabold text-white">
                  <Check aria-hidden size={18} /> {pick(S.known, lang)}
                </button>
              </div>
            )}
          </Card>
        ) : (
          <Card className="flex flex-col items-center gap-3 p-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mint text-pine">
              <Check aria-hidden size={28} />
            </span>
            <p className="m-0 text-[15px] font-extrabold">{pick(S.done, lang)}</p>
          </Card>
        )}
        <NoVoiceNote sp={sp} lang={lang} />
        {knownInSet > 0 && (
          <button type="button" onClick={reset} className="flex cursor-pointer items-center justify-center gap-1.5 border-0 bg-transparent py-2 text-sm font-bold text-muted">
            <RotateCcw aria-hidden size={15} /> {pick(S.reset, lang)}
          </button>
        )}
        <BackLink />
      </Page>
    </>
  );
}

export default function ArabicPage() {
  const { section, id } = useParams();
  if (!section) return <Home />;
  if (section === 'latihan') return <PracticeView />;
  if (section === 'dengar') return <HeardView />;
  if (section === 'frasa' && id) return <CategoryView key={id} id={id} />;
  if (section === 'dialog' && id) return <DialogView key={id} id={id} />;
  return <Navigate to="/bahasa-arab" replace />;
}
