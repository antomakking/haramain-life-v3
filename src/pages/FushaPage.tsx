import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { Award, BookOpenText, Check, ChevronLeft, ChevronRight, Clock, GraduationCap, Info, Lock, MessagesSquare, Mic, Play, RotateCcw, Square, X } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page, SectionTitle } from '../components/ui';
import { useAuth } from '../state/Auth';
import { isValidPhone, normalizePhone } from '../lib/phone';
import { countWords, PRAKTIK_MIN, PRAKTIK_TUGAS, refreshPraktik, submitPraktik, usePraktik, type Praktik } from '../lib/fushaPraktik';
import { NoVoiceNote, SpeakButton, useSpeech, type Speech } from '../components/ArabicSpeech';
import { EXAM_SKILLS, findLevel, findUnit, LEVELS, levelExam, PASS_SCORE, shuffle, unitQuestions, type Level, type Question, type Unit } from '../data/fusha';
import { EXAM_PASS, examOpen, examPassed, levelDoneCount, levelOpen, levelPassed, markMaterialRead, prevLevel, resetLevel, saveExamResult, saveQuizScore, SKILL_MIN, toggleCanDo, unitDone, unitOpen, useFusha, type ExamResult } from '../lib/fushaProgress';

const S = {
  title: { id: 'Belajar Fusha A1–C2', en: 'Learn Fusha A1–C2' },
  sub: { id: 'Bahasa Arab baku berjenjang', en: 'Graded Modern Standard Arabic' },
  introT: { id: 'Tentang jenjang ini', en: 'About these levels' },
  intro: {
    id: 'Jenjang A1–C2 mengikuti skala global CEFR (kerangka acuan bahasa Eropa) yang juga dipakai banyak lembaga bahasa Arab, dengan padanan perkiraan skala ACTFL. Setiap unit berisi kosakata berharakat, tata bahasa (nahwu dan sharaf), bacaan, percakapan, latihan kartu, dan kuis.',
    en: 'Levels A1–C2 follow the CEFR global scale, with approximate ACTFL equivalents. Each unit has vowelled vocabulary, grammar, reading, dialogue, flashcards and a quiz. Lesson notes are in Indonesian.',
  },
  howT: { id: 'Cara belajar', en: 'How to study' },
  how: {
    id: 'Belajar dimulai dari A1, unit 1. Baca materi, ulangi kosakata di latihan kartu, lalu kerjakan kuis. Unit berikutnya terbuka setelah kuis unit ini lulus dengan nilai minimal 70. Ujian jenjang terbuka setelah semua unit tuntas. Ujian jenjang punya dua bagian. Ujian tertulis menguji istima\' (menyimak), qira\'ah (membaca), dan kitabah (menulis); lulus bila nilai total minimal 75 dan tidak ada keterampilan di bawah 60. Ujian praktik terdiri dari esai sesuai jenjang dan wawancara lisan 10–15 menit bersama penguji; lulus bila nilai kalam dan esai masing-masing minimal 60. Jenjang berikutnya terbuka setelah keduanya lulus. Progres tersimpan di akun Anda.',
    en: 'Start at A1, unit 1. Read the lesson, review with flashcards, then take the quiz. The next unit opens once this quiz scores 70 or above. The level exam opens after every unit is complete. It has two parts. The written exam tests listening, reading and writing; you pass with a total of 75 or above and no skill below 60. The practical exam is an essay for the level plus a 10–15 minute oral interview with an examiner; you pass with 60 or above for both speaking and the essay. The next level opens once both are passed. Progress is saved to your account.',
  },
  units: { id: '{k}/{n} unit tuntas', en: '{k}/{n} units complete' },
  exam: { id: 'Ujian jenjang', en: 'Level exam' },
  examSub: { id: '21 soal: istima\', qira\'ah, kitabah · lulus total ≥ 75, tiap bagian ≥ 60', en: '21 questions: listening, reading, writing · pass total ≥ 75, each part ≥ 60' },
  skill_istima: { id: 'Istima\' (menyimak)', en: 'Listening' },
  skill_qiraah: { id: 'Qira\'ah (membaca)', en: 'Reading' },
  skill_kitabah: { id: 'Kitabah (menulis)', en: 'Writing' },
  listen: { id: 'Putar suara', en: 'Play audio' },
  examPassFull: { id: 'Lulus jenjang ini, bārakallāhu fīk!', en: 'You passed this level. Well done!' },
  examFailTotal: { id: 'Belum lulus: nilai total perlu minimal 75.', en: 'Not passed yet: the total must be 75 or above.' },
  examFailSkill: { id: 'Belum lulus: {k} masih di bawah 60, walau nilai totalnya cukup.', en: 'Not passed yet: {k} is below 60, even though the total is enough.' },
  examFailBoth: { id: 'Belum lulus: nilai total perlu minimal 75 dan {k} masih di bawah 60.', en: 'Not passed yet: the total must be 75 or above and {k} is below 60.' },
  examBest: { id: 'Nilai terbaik {s}', en: 'Best score {s}' },
  examPassed: { id: 'Lulus ujian tertulis {c}', en: 'Passed the {c} written exam' },
  praktikNext: { id: 'Ujian tertulis lulus. Lanjutkan ke ujian praktik (esai dan wawancara) di halaman jenjang.', en: 'Written exam passed. Continue to the practical exam (essay and interview) on the level page.' },
  pT: { id: 'Ujian praktik', en: 'Practical exam' },
  pLocked: { id: 'Terkunci. Lulus ujian tertulis dulu.', en: 'Locked. Pass the written exam first.' },
  pIntro: { id: 'Tulis esai di bawah, lalu kirim. Penguji akan menghubungi Anda untuk wawancara lisan sekitar {m} menit. Lulus bila nilai kalam (wawancara) dan nilai esai masing-masing minimal 60.', en: 'Write the essay below and send it. An examiner will contact you for an oral interview of about {m} minutes. You pass with 60 or above for both speaking and the essay.' },
  pSub: { id: 'Esai {a}–{b} kata · wawancara ±{m} menit', en: 'Essay {a}–{b} words · ±{m}-minute interview' },
  pEssayLbl: { id: 'Esai', en: 'Essay' },
  pEdit: { id: 'Ubah esai', en: 'Edit essay' },
  pTask: { id: 'Tugas esai', en: 'Essay task' },
  pWords: { id: '{k} kata (diminta {a}–{b} kata)', en: '{k} words ({a}–{b} requested)' },
  pTooShort: { id: 'Esai minimal {a} kata.', en: 'The essay needs at least {a} words.' },
  pTooLong: { id: 'Esai maksimal {b} kata.', en: 'The essay can be at most {b} words.' },
  pEssayPh: { id: 'اُكْتُبْ هُنَا…', en: 'اُكْتُبْ هُنَا…' },
  pContact: { id: 'No. WhatsApp untuk dihubungi penguji', en: 'WhatsApp number for the examiner' },
  pContactBad: { id: 'Isi nomor WhatsApp yang bisa dihubungi.', en: 'Enter a WhatsApp number we can reach.' },
  pSend: { id: 'Kirim esai dan minta wawancara', en: 'Send essay and request interview' },
  pResend: { id: 'Kirim ulang esai', en: 'Send the essay again' },
  pSending: { id: 'Mengirim…', en: 'Sending…' },
  pWait: { id: 'Esai terkirim. Penguji akan menghubungi {k} untuk wawancara lisan.', en: 'Essay sent. An examiner will contact {k} for the oral interview.' },
  pPass: { id: 'Ujian praktik lulus. Jenjang {c} lulus penuh.', en: 'Practical exam passed. Level {c} is fully passed.' },
  pPassTop: { id: 'Ujian praktik lulus. Anda lulus jenjang tertinggi, bārakallāhu fīk!', en: 'Practical exam passed. You passed the highest level. Well done!' },
  pFail: { id: 'Belum lulus. Perbaiki esai lalu kirim ulang untuk dinilai lagi.', en: 'Not passed yet. Improve the essay and send it again.' },
  pScores: { id: 'Kalam {k} · Esai {e}', en: 'Speaking {k} · Essay {e}' },
  pNote: { id: 'Catatan penguji: {n}', en: 'Examiner note: {n}' },
  pYourEssay: { id: 'Esai Anda', en: 'Your essay' },
  pLogin: { id: 'Masuk dulu untuk mengajukan ujian praktik, karena penguji perlu menghubungi Anda.', en: 'Sign in to request the practical exam, so the examiner can reach you.' },
  pLoginBtn: { id: 'Masuk', en: 'Sign in' },
  loading: { id: 'Memuat…', en: 'Loading…' },
  soon: { id: 'Segera hadir', en: 'Coming soon' },
  soonDesc: {
    id: 'Kursus bahasa Arab fusha berjenjang A1–C2 sedang kami siapkan: materi per unit, kuis, ujian tertulis, dan ujian praktik bersama penguji. Insya Allah segera dibuka untuk umum.',
    en: 'A graded A1–C2 standard Arabic course is on its way: lessons, quizzes, a written exam and a practical exam with an examiner. It will open to everyone soon, in shā\' Allāh.',
  },
  examHint: { id: 'Terkunci. Tuntaskan semua unit dulu ({k}/{n}).', en: 'Locked. Finish every unit first ({k}/{n}).' },
  levelLocked: { id: 'Terkunci. Lulus ujian tertulis dan ujian praktik {c} dulu.', en: 'Locked. Pass the {c} written and practical exams first.' },
  unitLocked: { id: 'Terkunci. Lulus kuis unit {n} dulu (nilai 70 ke atas).', en: 'Locked. Pass the unit {n} quiz first (70 or above).' },
  nextOpen: { id: 'Unit berikutnya sudah terbuka.', en: 'The next unit is now open.' },
  examNowOpen: { id: 'Semua unit tuntas. Ujian jenjang sudah terbuka.', en: 'Every unit is complete. The level exam is now open.' },
  levelNowOpen: { id: 'Jenjang {c} sudah terbuka.', en: 'Level {c} is now open.' },
  topLevel: { id: 'Ini jenjang tertinggi. Bārakallāhu fīk!', en: 'This is the highest level. Well done!' },
  canDo: { id: 'Saya bisa…', en: 'I can…' },
  canDoSub: { id: 'Centang yang sudah Anda kuasai', en: 'Tick what you can already do' },
  unitList: { id: 'Unit', en: 'Units' },
  summary: { id: 'Ringkasan jenjang', en: 'Level summary' },
  actfl: { id: 'Padanan ACTFL: {a}', en: 'ACTFL equivalent: {a}' },
  unitN: { id: 'Unit {n}', en: 'Unit {n}' },
  material: { id: 'Materi', en: 'Lesson' },
  practice: { id: 'Latihan', en: 'Practice' },
  quiz: { id: 'Kuis', en: 'Quiz' },
  tabs: { id: 'Bagian unit', en: 'Unit section' },
  goals: { id: 'Tujuan', en: 'Goals' },
  vocab: { id: 'Kosakata', en: 'Vocabulary' },
  grammar: { id: 'Tata bahasa', en: 'Grammar' },
  reading: { id: 'Bacaan', en: 'Reading' },
  dialog: { id: 'Percakapan', en: 'Dialogue' },
  showMean: { id: 'Tampilkan terjemahan', en: 'Show translation' },
  hideMean: { id: 'Sembunyikan terjemahan', en: 'Hide translation' },
  playAll: { id: 'Putar semua', en: 'Play all' },
  stop: { id: 'Berhenti', en: 'Stop' },
  readDone: { id: 'Selesai membaca, lanjut latihan', en: 'Done reading, go to practice' },
  readMarked: { id: 'Materi sudah dibaca', en: 'Lesson read' },
  cardOf: { id: 'Kartu {k} dari {n}', en: 'Card {k} of {n}' },
  dirIdAr: { id: 'Arti → Arab', en: 'Meaning → Arabic' },
  dirArId: { id: 'Arab → Arti', en: 'Arabic → Meaning' },
  dirLabel: { id: 'Arah latihan', en: 'Practice direction' },
  reveal: { id: 'Lihat jawaban', en: 'Show answer' },
  again: { id: 'Ulangi', en: 'Again' },
  know: { id: 'Sudah hafal', en: 'Got it' },
  practiceDone: { id: 'Semua kartu di unit ini sudah Anda hafal. Lanjutkan ke kuis.', en: 'You know every card in this unit. Go to the quiz.' },
  toQuiz: { id: 'Kerjakan kuis', en: 'Take the quiz' },
  restart: { id: 'Ulangi dari awal', en: 'Start over' },
  qOf: { id: 'Soal {k} dari {n}', en: 'Question {k} of {n}' },
  check: { id: 'Periksa', en: 'Check' },
  next: { id: 'Soal berikutnya', en: 'Next question' },
  finish: { id: 'Lihat hasil', en: 'See result' },
  right: { id: 'Benar', en: 'Correct' },
  wrong: { id: 'Belum tepat. Jawaban: ', en: 'Not quite. Answer: ' },
  score: { id: 'Nilai Anda {s}', en: 'Your score {s}' },
  passed: { id: 'Tuntas! Mā syā Allāh.', en: 'Passed! Well done.' },
  failed: { id: 'Belum mencapai 70. Ulangi materinya lalu coba lagi.', en: 'Below 70. Review the lesson and try again.' },
  retry: { id: 'Coba lagi', en: 'Try again' },
  best: { id: 'Terbaik {s}', en: 'Best {s}' },
  prev: { id: 'Unit sebelumnya', en: 'Previous unit' },
  nextUnit: { id: 'Unit berikutnya', en: 'Next unit' },
  backLevel: { id: 'Kembali ke jenjang {c}', en: 'Back to level {c}' },
  backAll: { id: 'Kembali ke semua jenjang', en: 'Back to all levels' },
  reset: { id: 'Hapus progres jenjang ini', en: 'Reset this level' },
  resetAsk: { id: 'Hapus semua nilai dan centang di jenjang {c}?', en: 'Clear every score and tick in level {c}?' },
  resetRelock: { id: ' Jenjang sesudahnya akan terkunci lagi sampai ujian tertulis ini lulus kembali. Hasil ujian praktik tetap tersimpan.', en: ' Later levels will lock again until this written exam is passed again. The practical exam result stays saved.' },
  backArabic: { id: 'Kembali ke Bahasa Arab', en: 'Back to Arabic' },
} satisfies Record<string, { id: string; en: string }>;

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
const HAS_AR = /[؀-ۿ]/;

const skillName = (k: string, lang: Parameters<typeof pick>[1]) => pick(S[`skill_${k}` as 'skill_istima'], lang);
/** "Istima' 86 · Qira'ah 71 · Kitabah 57" */
const skillLine = (r: ExamResult, lang: Parameters<typeof pick>[1]) =>
  EXAM_SKILLS.filter((k) => r.s?.[k] != null)
    .map((k) => `${skillName(k, lang).split(' (')[0]} ${r.s[k]}`)
    .join(' · ');

/** Teks Indonesia dengan potongan Arab bertanda {…}. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/\{([^}]*)\}/);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} dir="rtl" lang="ar" className="mx-0.5 inline-block font-arabic text-[1.3em] leading-[1.6]">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** Teks yang bisa berisi Arab saja (opsi kuis, sel tabel). */
function Auto({ text, className = '' }: { text: string; className?: string }) {
  if (text.includes('{')) return <Rich text={text} />;
  return HAS_AR.test(text) && !/[a-z]{3}/i.test(text) ? (
    <span dir="rtl" lang="ar" className={`font-arabic text-[1.25em] leading-[1.7] ${className}`}>
      {text}
    </span>
  ) : (
    <span className={className}>{text}</span>
  );
}

function Bar({ value, max, dark = false }: { value: number; max: number; dark?: boolean }) {
  return (
    <span className={`block h-1.5 overflow-hidden rounded-full ${dark ? 'bg-ink-2' : 'bg-line'}`}>
      <span className={`block h-full rounded-full ${dark ? 'bg-gold' : 'bg-pine'}`} style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </span>
  );
}

/* ---------- Beranda Fusha ---------- */
/** Id akun untuk memuat ujian praktik: undefined selama sesi masih dibaca. */
function useUid() {
  const { user, loading } = useAuth();
  return loading ? undefined : (user?.id ?? null);
}

function FushaHome() {
  const { lang } = useI18n();
  const p = useFusha();
  usePraktik(useUid());
  return (
    <>
      <PageHeader title={pick(S.title, lang)} subtitle={pick(S.sub, lang)} />
      <Page>
        <Card className="flex flex-col gap-2 p-4">
          <h2 className="m-0 flex items-center gap-2 text-[15px] font-extrabold">
            <Info aria-hidden size={18} className="text-gold-deep" /> {pick(S.introT, lang)}
          </h2>
          <p className="m-0 text-[13px] leading-relaxed">{pick(S.intro, lang)}</p>
          <p className="m-0 text-xs leading-relaxed text-muted">{pick(S.how, lang)}</p>
        </Card>
        <section className="flex flex-col gap-2.5">
          {LEVELS.map((l) => {
            const ids = l.units.map((u) => u.id);
            const done = levelDoneCount(p, ids);
            const passed = levelPassed(p, l.id);
            if (!levelOpen(p, l.id)) {
              return (
                <div key={l.id} aria-disabled="true" className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white opacity-60 p-3.5">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-line text-[18px] font-extrabold text-muted">{l.code}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-[15px] font-extrabold text-muted">{l.name}</span>
                      <span dir="rtl" lang="ar" className="truncate font-arabic text-[15px] text-muted">
                        {l.nameAr}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted">{fill(pick(S.levelLocked, lang), { c: prevLevel(l.id)?.code ?? '' })}</span>
                  </span>
                  <Lock aria-label="Terkunci" size={18} className="shrink-0 text-muted" />
                </div>
              );
            }
            return (
              <Link key={l.id} to={`/bahasa-arab/fusha/${l.id}`} className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white p-3.5 text-inherit no-underline">
                <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[16px] ${passed ? 'bg-gold text-ink' : 'bg-ink text-white'}`}>
                  <span className="text-[18px] leading-none font-extrabold">{l.code}</span>
                  {passed && <Award aria-hidden size={14} className="mt-0.5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-[15px] font-extrabold">{l.name}</span>
                    <span dir="rtl" lang="ar" className="truncate font-arabic text-[15px] text-pine">
                      {l.nameAr}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">{fill(pick(S.units, lang), { k: done, n: l.units.length })}</span>
                  <span className="mt-2 block">
                    <Bar value={done} max={l.units.length} />
                  </span>
                </span>
                <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
              </Link>
            );
          })}
        </section>
        <Link to="/bahasa-arab" className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
          {pick(S.backArabic, lang)} <ChevronRight aria-hidden size={16} />
        </Link>
      </Page>
    </>
  );
}

/* ---------- Halaman jenjang ---------- */
function LevelView({ level }: { level: Level }) {
  const { lang } = useI18n();
  const p = useFusha();
  const ids = level.units.map((u) => u.id);
  const done = levelDoneCount(p, ids);
  const exam = p.x[level.id];
  const result = p.e[level.id];
  const passedExam = examPassed(result);
  const ticked = p.c[level.id] ?? [];
  const hasAny = ids.some((id) => p.u[id]) || exam != null || ticked.length > 0;

  return (
    <>
      <PageHeader title={`${level.code} · ${level.name}`} subtitle={fill(pick(S.units, lang), { k: done, n: level.units.length })} />
      <Page>
        <Card className="flex flex-col gap-2 p-4">
          <p dir="rtl" lang="ar" className="m-0 font-arabic text-[22px] text-pine">
            {level.nameAr}
          </p>
          <p className="m-0 text-[13px] leading-relaxed">{level.summary}</p>
          <p className="m-0 text-xs text-muted">{fill(pick(S.actfl, lang), { a: level.actfl })}</p>
        </Card>

        <section>
          <SectionTitle>{pick(S.unitList, lang)}</SectionTitle>
          <div className="flex flex-col gap-2.5">
            {level.units.map((u, i) => {
              const st = p.u[u.id];
              const ok = unitDone(p, u.id);
              if (!unitOpen(p, level.id, u.id)) {
                return (
                  <div key={u.id} aria-disabled="true" className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white opacity-60 p-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-line text-[15px] font-extrabold text-muted">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-extrabold text-muted">{u.title}</span>
                      <span className="block text-[11px] font-semibold text-muted">{fill(pick(S.unitLocked, lang), { n: i })}</span>
                    </span>
                    <Lock aria-label="Terkunci" size={18} className="shrink-0 text-muted" />
                  </div>
                );
              }
              return (
                <Link key={u.id} to={`/bahasa-arab/fusha/${level.id}/${u.id}`} className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white p-3.5 text-inherit no-underline">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] text-[15px] font-extrabold ${ok ? 'bg-pine text-white' : 'bg-mint text-pine'}`}>
                    {ok ? <Check aria-hidden size={20} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-extrabold">{u.title}</span>
                    <span dir="rtl" lang="ar" className="block font-arabic text-[15px] leading-snug text-pine">
                      {u.titleAr}
                    </span>
                    <span className="block text-[11px] font-semibold text-muted">
                      {st?.q != null ? fill(pick(S.best, lang), { s: st.q }) : st?.m ? pick(S.readMarked, lang) : fill(pick(S.unitN, lang), { n: i + 1 })}
                    </span>
                  </span>
                  <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
                </Link>
              );
            })}
          </div>
        </section>

        {!examOpen(p, level.id) ? (
          <div aria-disabled="true" className="flex items-center gap-3.5 rounded-[22px] border border-line bg-white opacity-60 p-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-line text-muted">
              <GraduationCap aria-hidden size={28} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-extrabold text-muted">{pick(S.exam, lang)}</span>
              <span className="block text-xs text-muted">{fill(pick(S.examHint, lang), { k: done, n: level.units.length })}</span>
            </span>
            <Lock aria-label="Terkunci" size={20} className="shrink-0 text-muted" />
          </div>
        ) : (
        <Link to={`/bahasa-arab/fusha/${level.id}/ujian`} className="flex items-center gap-3.5 rounded-[22px] bg-ink p-4 text-white no-underline">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-gold text-ink">
            <GraduationCap aria-hidden size={28} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-extrabold">{pick(S.exam, lang)}</span>
            <span className="block text-xs text-sub">
              {result
                ? (passedExam ? fill(pick(S.examPassed, lang), { c: level.code }) + ' · ' : '') + fill(pick(S.examBest, lang), { s: result.t })
                : pick(S.examSub, lang)}
            </span>
            {result && <span className="mt-1 block text-[11px] text-sub">{skillLine(result, lang)}</span>}
          </span>
          <ChevronRight aria-hidden size={20} className="shrink-0 text-gold" />
        </Link>
        )}

        <PraktikSection level={level} writtenPassed={passedExam} writtenScore={result?.t} />

        <section>
          <SectionTitle right={<span className="text-xs font-bold text-muted">{`${ticked.length}/${level.canDo.length}`}</span>}>{pick(S.canDo, lang)}</SectionTitle>
          <Card className="flex flex-col divide-y divide-line">
            <p className="m-0 px-4 pt-3 pb-2 text-xs text-muted">{pick(S.canDoSub, lang)}</p>
            {level.canDo.map((c, i) => {
              const on = ticked.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleCanDo(level.id, i)}
                  className="flex cursor-pointer items-start gap-3 border-0 bg-transparent px-4 py-3 text-left text-[13px] leading-snug text-ink"
                >
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${on ? 'border-pine bg-pine text-white' : 'border-line bg-white'}`}>
                    {on && <Check aria-hidden size={14} />}
                  </span>
                  <span>
                    <Rich text={c} />
                  </span>
                </button>
              );
            })}
          </Card>
        </section>

        {hasAny && (
          <button
            type="button"
            onClick={() => {
              const relock = passedExam && level.id !== 'c2' ? pick(S.resetRelock, lang) : '';
              if (window.confirm(fill(pick(S.resetAsk, lang), { c: level.code }) + relock)) resetLevel(level.id, ids);
            }}
            className="flex cursor-pointer items-center justify-center gap-1.5 border-0 bg-transparent py-2 text-sm font-bold text-muted"
          >
            <RotateCcw aria-hidden size={15} /> {pick(S.reset, lang)}
          </button>
        )}
        <Link to="/bahasa-arab/fusha" className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
          {pick(S.backAll, lang)} <ChevronRight aria-hidden size={16} />
        </Link>
      </Page>
    </>
  );
}

/* ---------- Materi ---------- */
/* ---------- Ujian praktik (esai + wawancara, dinilai penguji admin) ---------- */
function PraktikSection({ level, writtenPassed, writtenScore }: { level: Level; writtenPassed: boolean; writtenScore?: number }) {
  const { lang } = useI18n();
  const { user, profile, displayName, loading } = useAuth();
  const uid = loading ? undefined : (user?.id ?? null);
  const pr = usePraktik(uid);
  const row: Praktik | undefined = pr.rows[level.id];
  const task = PRAKTIK_TUGAS[level.id];
  const [esai, setEsai] = useState('');
  const [kontak, setKontak] = useState('');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const isTop = level.id === 'c2';

  // Muat ulang saat halaman jenjang dibuka, agar nilai dari penguji langsung terlihat.
  useEffect(() => {
    if (uid) refreshPraktik(uid, true);
  }, [uid]);
  useEffect(() => {
    if (row?.esai) setEsai((v) => v || row.esai);
    const k = row?.kontak || profile?.phone || '';
    if (k) setKontak((v) => v || k);
  }, [row?.esai, row?.kontak, profile?.phone]);

  if (!task) return null;
  const words = countWords(esai);
  const header = (
    <div className="flex items-center gap-3">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] ${row?.status === 'lulus' ? 'bg-gold text-ink' : writtenPassed || row ? 'bg-mint text-pine' : 'bg-line text-muted'}`}>
        {row?.status === 'lulus' ? <Award aria-hidden size={24} /> : <Mic aria-hidden size={24} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-extrabold ${writtenPassed || row ? '' : 'text-muted'}`}>{pick(S.pT, lang)}</span>
        <span className="block text-xs text-muted">{fill(pick(S.pSub, lang), { a: task.min, b: task.max, m: task.menit })}</span>
      </span>
      {!writtenPassed && !row && <Lock aria-label="Terkunci" size={20} className="shrink-0 text-muted" />}
    </div>
  );

  if (!writtenPassed && !row) {
    return (
      <div aria-disabled="true" className="flex flex-col gap-2 rounded-[22px] border border-line bg-white p-4 opacity-60">
        {header}
        <p className="m-0 text-xs text-muted">{pick(S.pLocked, lang)}</p>
      </div>
    );
  }

  if (uid === undefined || (uid && !pr.loaded)) {
    return (
      <Card className="flex flex-col gap-2 p-4">
        {header}
        <div className="h-16 animate-pulse rounded-xl bg-line" role="status" aria-label={pick(S.loading, lang)} />
      </Card>
    );
  }

  if (!uid) {
    return (
      <Card className="flex flex-col gap-3 p-4">
        {header}
        <p className="m-0 text-[13px] leading-relaxed">{pick(S.pLogin, lang)}</p>
        <Link
          to={`/masuk?next=${encodeURIComponent(`/bahasa-arab/fusha/${level.id}`)}`}
          className="flex h-11 items-center justify-center rounded-full bg-gold px-5 text-sm font-extrabold text-ink no-underline"
        >
          {pick(S.pLoginBtn, lang)}
        </Link>
      </Card>
    );
  }

  const send = async () => {
    setErr('');
    if (words < task.min) return setErr(fill(pick(S.pTooShort, lang), { a: task.min }));
    if (words > Math.ceil(task.max * 1.2)) return setErr(fill(pick(S.pTooLong, lang), { b: task.max }));
    if (!isValidPhone(kontak)) return setErr(pick(S.pContactBad, lang));
    setBusy(true);
    const e = await submitPraktik({ level: level.id, esai, kontak: normalizePhone(kontak), nama: profile?.full_name ?? displayName, skorTulis: writtenScore ?? null });
    setBusy(false);
    if (e) setErr(e);
    else setEditing(false);
  };

  const showForm = writtenPassed && (!row || row.status === 'belum_lulus' || editing);
  const scored = row && row.kalam != null && row.nilai_esai != null;

  return (
    <Card className={`flex flex-col gap-3 p-4 ${row?.status === 'lulus' ? 'border-gold' : ''}`}>
      {header}

      {row?.status === 'lulus' && (
        <p className="m-0 text-[13px] font-bold leading-snug text-pine">{isTop ? pick(S.pPassTop, lang) : fill(pick(S.pPass, lang), { c: level.code })}</p>
      )}
      {row?.status === 'menunggu' && !editing && (
        <p className="m-0 flex items-start gap-2 rounded-xl bg-sand px-3 py-2 text-[13px] leading-snug">
          <Clock aria-hidden size={16} className="mt-0.5 shrink-0 text-gold-deep" />
          <span>{fill(pick(S.pWait, lang), { k: row.kontak })}</span>
        </p>
      )}
      {row?.status === 'belum_lulus' && <p className="m-0 text-[13px] font-bold leading-snug text-red-700">{pick(S.pFail, lang)}</p>}
      {scored && (
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['Kalam', row.kalam as number],
              [pick(S.pEssayLbl, lang), row.nilai_esai as number],
            ] as [string, number][]
          ).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-sand px-3 py-2 text-center">
              <span className="block text-[11px] font-bold text-muted">{k}</span>
              <span className={`block text-xl font-extrabold ${v < PRAKTIK_MIN ? 'text-red-700' : 'text-pine'}`}>{v}</span>
            </div>
          ))}
        </div>
      )}
      {row?.catatan && <p className="m-0 text-xs leading-relaxed text-muted">{fill(pick(S.pNote, lang), { n: row.catatan })}</p>}

      {showForm ? (
        <>
          <p className="m-0 text-[13px] leading-relaxed">{fill(pick(S.pIntro, lang), { m: task.menit })}</p>
          <div className="flex flex-col gap-1 rounded-xl bg-sand px-3 py-2.5">
            <span className="text-[11px] font-extrabold text-muted">{pick(S.pTask, lang)}</span>
            <span dir="rtl" lang="ar" className="font-arabic text-[17px] text-pine">
              {task.esaiAr}
            </span>
            <span className="text-[13px] leading-snug">{task.esai}</span>
          </div>
          <label className="flex flex-col gap-1">
            <textarea
              dir="rtl"
              lang="ar"
              value={esai}
              onChange={(e) => setEsai(e.target.value)}
              rows={Math.min(14, 4 + Math.round(task.max / 40))}
              placeholder={pick(S.pEssayPh, lang)}
              aria-label={pick(S.pTask, lang)}
              className="w-full resize-y rounded-2xl border border-line bg-white p-3 font-arabic text-[18px] leading-loose"
            />
            <span className={`text-xs font-bold ${words < task.min || words > task.max ? 'text-gold-deep' : 'text-pine'}`}>
              {fill(pick(S.pWords, lang), { k: words, a: task.min, b: task.max })}
            </span>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold text-muted">{pick(S.pContact, lang)}</span>
            <input
              type="tel"
              inputMode="tel"
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              placeholder="08…"
              className="h-11 rounded-2xl border border-line bg-white px-3 text-sm"
            />
          </label>
          {err && <p className="m-0 text-xs font-bold text-red-700">{err}</p>}
          <button
            type="button"
            onClick={send}
            disabled={busy}
            className="h-12 cursor-pointer rounded-full border-0 bg-ink text-sm font-extrabold text-white disabled:opacity-60"
          >
            {busy ? pick(S.pSending, lang) : row ? pick(S.pResend, lang) : pick(S.pSend, lang)}
          </button>
        </>
      ) : (
        row && (
          <details className="rounded-xl border border-line px-3 py-2">
            <summary className="cursor-pointer text-xs font-bold text-muted">{pick(S.pYourEssay, lang)}</summary>
            <p dir="rtl" lang="ar" className="m-0 mt-2 font-arabic text-[17px] leading-loose whitespace-pre-wrap">
              {row.esai}
            </p>
          </details>
        )
      )}
      {row?.status === 'menunggu' && !editing && writtenPassed && (
        <button type="button" onClick={() => setEditing(true)} className="cursor-pointer border-0 bg-transparent text-sm font-bold text-pine">
          {pick(S.pEdit, lang)}
        </button>
      )}
    </Card>
  );
}

function ArRow({ id, ar, mean, sub, sp }: { id: string; ar: string; mean?: ReactNode; sub?: string; sp: Speech }) {
  const { lang } = useI18n();
  return (
    <div className="flex items-start gap-2.5 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p dir="rtl" lang="ar" className="m-0 font-arabic text-[22px] leading-[1.7]">
          {ar}
        </p>
        {sub && <p className="m-0 text-[12px] font-semibold text-pine italic">{sub}</p>}
        {mean && <p className="m-0 text-[13px] leading-snug text-ink">{mean}</p>}
      </div>
      <SpeakButton id={id} text={ar} sp={sp} lang={lang} />
    </div>
  );
}

function PlayAll({ sp, items, id }: { sp: Speech; items: { id: string; text: string }[]; id: string }) {
  const { lang } = useI18n();
  const on = !!sp.playing && items.some((x) => x.id === sp.playing);
  return (
    <button
      type="button"
      onClick={() => (on ? sp.stop() : sp.play(items))}
      data-group={id}
      className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 text-xs font-extrabold ${on ? 'bg-gold text-ink' : 'bg-mint text-pine'}`}
    >
      {on ? <Square aria-hidden size={13} fill="currentColor" /> : <Play aria-hidden size={14} fill="currentColor" />}
      {pick(on ? S.stop : S.playAll, lang)}
    </button>
  );
}

function MaterialTab({ unit, sp, onDone }: { unit: Unit; sp: Speech; onDone: () => void }) {
  const { lang } = useI18n();
  const p = useFusha();
  const [showMean, setShowMean] = useState(true);
  const read = !!p.u[unit.id]?.m;
  const readingItems = (unit.reading?.ar ?? []).map((t, i) => ({ id: `${unit.id}-r${i}`, text: t }));
  const dialogItems = (unit.dialog?.lines ?? []).map((l, i) => ({ id: `${unit.id}-d${i}`, text: l.ar }));

  return (
    <>
      <Card className="flex flex-col gap-1.5 p-4">
        <h2 className="m-0 text-[15px] font-extrabold">{pick(S.goals, lang)}</h2>
        <ul className="m-0 flex flex-col gap-1 pl-5 text-[13px] leading-snug">
          {unit.goals.map((g) => (
            <li key={g}>
              <Rich text={g} />
            </li>
          ))}
        </ul>
      </Card>

      <section>
        <SectionTitle right={<PlayAll id="v" sp={sp} items={unit.vocab.map((w, i) => ({ id: `${unit.id}-v${i}`, text: w.ar }))} />}>{pick(S.vocab, lang)}</SectionTitle>
        <Card className="flex flex-col divide-y divide-line">
          {unit.vocab.map((w, i) => (
            <ArRow key={w.ar} id={`${unit.id}-v${i}`} ar={w.ar} sub={w.lat} mean={w.id} sp={sp} />
          ))}
        </Card>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionTitle>{pick(S.grammar, lang)}</SectionTitle>
        {unit.grammar.map((g, gi) => (
          <Card key={g.title} className="flex flex-col gap-2.5 p-4">
            <h3 className="m-0 text-[15px] font-extrabold">
              <Rich text={g.title} />
            </h3>
            {g.body.map((b, i) => (
              <p key={i} className="m-0 text-[13px] leading-relaxed">
                <Rich text={b} />
              </p>
            ))}
            {g.table && (
              <div className="-mx-1 overflow-x-auto">
                <table className="w-full border-collapse text-[13px]">
                  <thead>
                    <tr>
                      {g.table.head.map((h) => (
                        <th key={h} className="border-b border-line px-2 py-1.5 text-left text-xs font-extrabold text-muted">
                          <Auto text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((c, ci) => (
                          <td key={ci} dir="auto" className="border-b border-line/60 px-2 py-1.5 align-top leading-snug">
                            <Auto text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {g.examples && g.examples.length > 0 && (
              <div className="-mx-4 -mb-4 flex flex-col divide-y divide-line rounded-b-[20px] border-t border-line bg-mint/30">
                {g.examples.map((e, i) => (
                  <ArRow key={i} id={`${unit.id}-g${gi}-${i}`} ar={e.ar} mean={e.id} sp={sp} />
                ))}
              </div>
            )}
          </Card>
        ))}
      </section>

      {unit.reading && (
        <section>
          <SectionTitle right={<PlayAll id="r" sp={sp} items={readingItems} />}>{pick(S.reading, lang)}</SectionTitle>
          <Card className="flex flex-col gap-1 p-0">
            <div className="flex items-center justify-between gap-2 px-4 pt-3">
              <h3 className="m-0 text-[14px] font-extrabold">{unit.reading.title}</h3>
              <button type="button" onClick={() => setShowMean((s) => !s)} className="cursor-pointer border-0 bg-transparent p-0 text-xs font-bold text-pine">
                {pick(showMean ? S.hideMean : S.showMean, lang)}
              </button>
            </div>
            <div className="flex flex-col divide-y divide-line">
              {unit.reading.ar.map((t, i) => (
                <ArRow key={i} id={`${unit.id}-r${i}`} ar={t} mean={showMean ? unit.reading!.id[i] : undefined} sp={sp} />
              ))}
            </div>
            {unit.reading.note && (
              <p className="m-0 border-t border-line px-4 py-2.5 text-xs leading-snug text-muted">
                <Rich text={unit.reading.note} />
              </p>
            )}
          </Card>
        </section>
      )}

      {unit.dialog && (
        <section>
          <SectionTitle right={<PlayAll id="d" sp={sp} items={dialogItems} />}>{pick(S.dialog, lang)}</SectionTitle>
          <Card className="flex flex-col gap-2.5 p-4">
            <h3 className="m-0 flex items-center gap-2 text-[14px] font-extrabold">
              <MessagesSquare aria-hidden size={18} className="text-pine" /> {unit.dialog.title}
            </h3>
            {unit.dialog.lines.map((l, i) => {
              const on = sp.playing === `${unit.id}-d${i}`;
              return (
                <div key={i} className={`flex flex-col gap-0.5 ${l.who === 1 ? 'items-end' : 'items-start'}`}>
                  <span className="px-1 text-[11px] font-bold text-muted">{unit.dialog!.people[l.who]}</span>
                  <button
                    type="button"
                    onClick={() => (on ? sp.stop() : sp.play([{ id: `${unit.id}-d${i}`, text: l.ar }]))}
                    className={`max-w-[88%] cursor-pointer rounded-[18px] border-0 px-3.5 py-2.5 text-left ${l.who === 1 ? 'rounded-tr-md bg-ink text-white' : 'rounded-tl-md bg-mint text-ink'} ${on ? 'ring-2 ring-gold' : ''}`}
                  >
                    <span dir="rtl" lang="ar" className="block font-arabic text-[20px] leading-[1.7]">
                      {l.ar}
                    </span>
                    {showMean && <span className={`block text-[12px] leading-snug ${l.who === 1 ? 'text-sub' : 'text-muted'}`}>{l.id}</span>}
                  </button>
                </div>
              );
            })}
          </Card>
        </section>
      )}

      <button
        type="button"
        onClick={() => {
          markMaterialRead(unit.id);
          onDone();
        }}
        className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-pine text-sm font-extrabold text-white"
      >
        {read ? <Check aria-hidden size={18} /> : <BookOpenText aria-hidden size={18} />} {pick(S.readDone, lang)}
      </button>
    </>
  );
}

/* ---------- Latihan kartu ---------- */
function PracticeTab({ unit, sp, onQuiz }: { unit: Unit; sp: Speech; onQuiz: () => void }) {
  const { lang } = useI18n();
  const [dir, setDir] = useState<'idar' | 'arid'>('idar');
  const [deck, setDeck] = useState(() => shuffle(unit.vocab));
  const [known, setKnown] = useState(0);
  const [reveal, setReveal] = useState(false);
  const total = unit.vocab.length;
  const card = deck[0];

  const go = (gotIt: boolean) => {
    sp.stop();
    setReveal(false);
    setDeck((d) => (gotIt ? d.slice(1) : [...d.slice(1), d[0]]));
    if (gotIt) setKnown((k) => k + 1);
  };
  const restart = () => {
    setDeck(shuffle(unit.vocab));
    setKnown(0);
    setReveal(false);
  };

  return (
    <>
      <DarkSegmentedLight
        label={pick(S.dirLabel, lang)}
        value={dir}
        onChange={(v) => {
          setDir(v);
          setReveal(false);
        }}
        options={[
          { value: 'idar', label: pick(S.dirIdAr, lang) },
          { value: 'arid', label: pick(S.dirArId, lang) },
        ]}
      />
      <Bar value={known} max={total} />
      {card ? (
        <Card className="flex min-h-[260px] flex-col gap-3 p-5">
          <p className="m-0 text-xs font-bold text-muted">{fill(pick(S.cardOf, lang), { k: known + 1, n: total })}</p>
          {dir === 'idar' ? (
            <h2 className="m-0 text-[20px] leading-snug font-extrabold">{card.id}</h2>
          ) : (
            <div className="flex items-start gap-2">
              <p dir="rtl" lang="ar" className="m-0 min-w-0 flex-1 font-arabic text-[30px] leading-[1.7]">
                {card.ar}
              </p>
              <SpeakButton id={`p-${card.ar}`} text={card.ar} sp={sp} lang={lang} />
            </div>
          )}
          {reveal ? (
            <div className="flex flex-col gap-1 rounded-2xl bg-mint/60 p-4">
              {dir === 'idar' ? (
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p dir="rtl" lang="ar" className="m-0 font-arabic text-[28px] leading-[1.7]">
                      {card.ar}
                    </p>
                    {card.lat && <p className="m-0 text-[13px] font-semibold text-pine italic">{card.lat}</p>}
                  </div>
                  <SpeakButton id={`p-${card.ar}`} text={card.ar} sp={sp} lang={lang} />
                </div>
              ) : (
                <p className="m-0 text-[18px] font-extrabold">{card.id}</p>
              )}
            </div>
          ) : (
            <button type="button" onClick={() => setReveal(true)} className="mt-auto h-12 cursor-pointer rounded-2xl border-2 border-dashed border-line bg-transparent text-sm font-extrabold text-pine">
              {pick(S.reveal, lang)}
            </button>
          )}
          {reveal && (
            <div className="mt-auto grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => go(false)} className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-line bg-white text-sm font-extrabold text-ink">
                <RotateCcw aria-hidden size={16} /> {pick(S.again, lang)}
              </button>
              <button type="button" onClick={() => go(true)} className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-0 bg-pine text-sm font-extrabold text-white">
                <Check aria-hidden size={18} /> {pick(S.know, lang)}
              </button>
            </div>
          )}
        </Card>
      ) : (
        <Card className="flex flex-col items-center gap-3 p-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mint text-pine">
            <Check aria-hidden size={28} />
          </span>
          <p className="m-0 text-[15px] font-extrabold">{pick(S.practiceDone, lang)}</p>
          <button type="button" onClick={onQuiz} className="h-11 cursor-pointer rounded-2xl border-0 bg-pine px-5 text-sm font-extrabold text-white">
            {pick(S.toQuiz, lang)}
          </button>
        </Card>
      )}
      {known > 0 && (
        <button type="button" onClick={restart} className="flex cursor-pointer items-center justify-center gap-1.5 border-0 bg-transparent py-2 text-sm font-bold text-muted">
          <RotateCcw aria-hidden size={15} /> {pick(S.restart, lang)}
        </button>
      )}
    </>
  );
}

/** Pilihan bersegmen di latar terang. */
function DarkSegmentedLight<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-1.5 rounded-[14px] bg-line/60 p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`h-10 cursor-pointer rounded-[11px] border-0 text-[13px] font-bold ${on ? 'bg-ink text-white' : 'bg-transparent text-ink'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Kuis & ujian ---------- */
function QuizRunner({
  make,
  onScore,
  best,
  passNote,
  exam = false,
  sp,
}: {
  make: () => Question[];
  onScore: (s: number, skills?: Record<string, number>) => void;
  best?: number;
  passNote?: string;
  /** Ujian jenjang: dinilai per keterampilan dengan standar EXAM_PASS dan SKILL_MIN. */
  exam?: boolean;
  sp?: Speech;
}) {
  const { lang } = useI18n();
  const build = () => make().map((q) => ({ q, opts: shuffle(q.opts) }));
  const [qs, setQs] = useState(build);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [bySkill, setBySkill] = useState<Record<string, [number, number]>>({});
  const [result, setResult] = useState<number | null>(null);
  const [skills, setSkills] = useState<Record<string, number>>({});

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [i, result]);

  if (result != null) {
    const er: ExamResult = { t: result, s: skills };
    const pass = exam ? examPassed(er) : result >= PASS_SCORE;
    const weak = EXAM_SKILLS.filter((k) => skills[k] != null && skills[k] < SKILL_MIN).map((k) => skillName(k, lang));
    const failMsg = !exam
      ? pick(S.failed, lang)
      : result < EXAM_PASS && weak.length
        ? fill(pick(S.examFailBoth, lang), { k: weak.join(', ') })
        : weak.length
          ? fill(pick(S.examFailSkill, lang), { k: weak.join(', ') })
          : pick(S.examFailTotal, lang);
    return (
      <Card className="flex flex-col items-center gap-3 p-6 text-center">
        <span className={`flex h-16 w-16 items-center justify-center rounded-full ${pass ? 'bg-gold text-ink' : 'bg-sand text-ink'}`}>{pass ? <Award aria-hidden size={30} /> : <RotateCcw aria-hidden size={26} />}</span>
        <p className="m-0 text-[22px] font-extrabold">{fill(pick(S.score, lang), { s: result })}</p>
        <p className="m-0 text-[13px] leading-snug">{pass ? pick(exam ? S.examPassFull : S.passed, lang) : failMsg}</p>
        {exam && (
          <div className="grid w-full grid-cols-3 gap-2">
            {EXAM_SKILLS.filter((k) => skills[k] != null).map((k) => (
              <div key={k} className={`rounded-2xl px-2 py-2 ${skills[k] < SKILL_MIN ? 'bg-red-50 text-red-700' : 'bg-mint text-pine'}`}>
                <p className="m-0 text-[18px] font-extrabold">{skills[k]}</p>
                <p className="m-0 text-[11px] leading-tight font-semibold">{skillName(k, lang)}</p>
              </div>
            ))}
          </div>
        )}
        {pass && passNote && <p className="m-0 text-[13px] font-bold leading-snug text-pine">{passNote}</p>}
        {best != null && <p className="m-0 text-xs text-muted">{fill(pick(S.best, lang), { s: Math.max(best, result) })}</p>}
        <button
          type="button"
          onClick={() => {
            setQs(build());
            setI(0);
            setChosen(null);
            setRight(0);
            setBySkill({});
            setSkills({});
            setResult(null);
          }}
          className="flex h-11 cursor-pointer items-center gap-1.5 rounded-2xl border-0 bg-pine px-5 text-sm font-extrabold text-white"
        >
          <RotateCcw aria-hidden size={16} /> {pick(S.retry, lang)}
        </button>
      </Card>
    );
  }

  const cur = qs[i];
  if (!cur) return null;
  const answer = cur.q.opts[0];
  const last = i === qs.length - 1;
  const next = () => {
    sp?.stop();
    const ok = chosen === answer ? 1 : 0;
    const r = right + ok;
    const k = cur.q.skill;
    const bs = k ? { ...bySkill, [k]: [(bySkill[k]?.[0] ?? 0) + ok, (bySkill[k]?.[1] ?? 0) + 1] as [number, number] } : bySkill;
    if (last) {
      const s = Math.round((r / qs.length) * 100);
      const sk = Object.fromEntries((Object.entries(bs) as [string, [number, number]][]).map(([key, [a, n]]) => [key, Math.round((a / n) * 100)]));
      onScore(s, exam ? sk : undefined);
      setSkills(sk);
      setResult(s);
    } else {
      setBySkill(bs);
      setRight(r);
      setI(i + 1);
      setChosen(null);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="m-0 text-xs font-bold text-muted">{fill(pick(S.qOf, lang), { k: i + 1, n: qs.length })}</p>
        {best != null && <p className="m-0 text-xs font-bold text-muted">{fill(pick(S.best, lang), { s: best })}</p>}
      </div>
      <Bar value={i} max={qs.length} />
      <Card className="flex flex-col gap-3 p-5">
        {exam && cur.q.skill && <p className="m-0 text-[11px] font-extrabold tracking-wide text-gold-deep uppercase">{skillName(cur.q.skill, lang)}</p>}
        <h2 className="m-0 text-[17px] leading-snug font-extrabold">
          <Rich text={cur.q.q} />
        </h2>
        {cur.q.audio && sp && (
          <button
            type="button"
            onClick={() => sp.play([{ id: `x-${i}`, text: cur.q.audio! }])}
            className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-mint text-[15px] font-extrabold text-pine"
          >
            <Play aria-hidden size={20} /> {pick(S.listen, lang)}
          </button>
        )}
        {chosen != null && cur.q.audio && (
          <p dir="rtl" lang="ar" className="m-0 text-center font-arabic text-[22px] text-pine">
            {cur.q.audio}
          </p>
        )}
        <div className="flex flex-col gap-2">
          {cur.opts.map((o) => {
            const isAns = o === answer;
            const picked = chosen === o;
            const state = chosen == null ? '' : isAns ? 'border-pine bg-mint' : picked ? 'border-red-400 bg-red-50' : 'opacity-60';
            return (
              <button
                key={o}
                type="button"
                disabled={chosen != null}
                onClick={() => setChosen(o)}
                className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border border-line bg-white px-4 py-2 text-left text-[14px] font-semibold text-ink disabled:cursor-default ${state}`}
              >
                <span className="min-w-0 flex-1" dir="auto">
                  <Auto text={o} />
                </span>
                {chosen != null && isAns && <Check aria-hidden size={18} className="shrink-0 text-pine" />}
                {picked && !isAns && <X aria-hidden size={18} className="shrink-0 text-red-500" />}
              </button>
            );
          })}
        </div>
        {chosen != null && (
          <div className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-snug ${chosen === answer ? 'bg-mint/60' : 'bg-sand'}`}>
            <p className="m-0 font-extrabold">
              {chosen === answer ? (
                pick(S.right, lang)
              ) : (
                <>
                  {pick(S.wrong, lang)}
                  <Auto text={answer} />
                </>
              )}
            </p>
            {cur.q.why && (
              <p className="m-0 mt-1">
                <Rich text={cur.q.why} />
              </p>
            )}
          </div>
        )}
        {chosen != null && (
          <button type="button" onClick={next} className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-0 bg-pine text-sm font-extrabold text-white">
            {pick(last ? S.finish : S.next, lang)} <ChevronRight aria-hidden size={18} />
          </button>
        )}
      </Card>
    </>
  );
}

/* ---------- Halaman unit ---------- */
type Tab = 'm' | 'p' | 'q';

function UnitView({ level, unit }: { level: Level; unit: Unit }) {
  const { lang } = useI18n();
  const sp = useSpeech();
  const p = useFusha();
  const [tab, setTab] = useState<Tab>('m');
  const idx = level.units.indexOf(unit);
  const prev = level.units[idx - 1];
  const next = level.units[idx + 1];
  const switchTab = (t: Tab) => {
    sp.stop();
    setTab(t);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHeader title={unit.title} subtitle={`${level.code} · ${fill(pick(S.unitN, lang), { n: idx + 1 })} · ${unit.titleAr}`}>
        <DarkSegmented<Tab>
          label={pick(S.tabs, lang)}
          value={tab}
          onChange={switchTab}
          options={[
            { value: 'm', label: pick(S.material, lang) },
            { value: 'p', label: pick(S.practice, lang) },
            { value: 'q', label: pick(S.quiz, lang) },
          ]}
        />
      </PageHeader>
      <Page>
        <NoVoiceNote sp={sp} lang={lang} />
        {tab === 'm' && <MaterialTab unit={unit} sp={sp} onDone={() => switchTab('p')} />}
        {tab === 'p' && <PracticeTab unit={unit} sp={sp} onQuiz={() => switchTab('q')} />}
        {tab === 'q' && (
          <QuizRunner
            make={() => unitQuestions(unit)}
            onScore={(s) => saveQuizScore(unit.id, s)}
            best={p.u[unit.id]?.q}
            passNote={next ? pick(S.nextOpen, lang) : examOpen(p, level.id) ? pick(S.examNowOpen, lang) : undefined}
          />
        )}

        <div className="grid grid-cols-2 gap-2.5">
          {prev ? (
            <Link to={`/bahasa-arab/fusha/${level.id}/${prev.id}`} className="flex h-12 items-center justify-center gap-1 rounded-2xl border border-line bg-white text-[13px] font-extrabold text-ink no-underline">
              <ChevronLeft aria-hidden size={16} /> {pick(S.prev, lang)}
            </Link>
          ) : (
            <span />
          )}
          {next && !unitOpen(p, level.id, next.id) ? (
            <span aria-disabled="true" className="flex h-12 items-center justify-center gap-1 rounded-2xl border border-line bg-white opacity-60 text-[13px] font-extrabold text-muted">
              <Lock aria-hidden size={15} /> {pick(S.nextUnit, lang)}
            </span>
          ) : !next && !examOpen(p, level.id) ? (
            <span aria-disabled="true" className="flex h-12 items-center justify-center gap-1 rounded-2xl border border-line bg-white opacity-60 text-[13px] font-extrabold text-muted">
              <Lock aria-hidden size={15} /> {pick(S.exam, lang)}
            </span>
          ) : next ? (
            <Link to={`/bahasa-arab/fusha/${level.id}/${next.id}`} className="flex h-12 items-center justify-center gap-1 rounded-2xl border border-line bg-white text-[13px] font-extrabold text-ink no-underline">
              {pick(S.nextUnit, lang)} <ChevronRight aria-hidden size={16} />
            </Link>
          ) : (
            <Link to={`/bahasa-arab/fusha/${level.id}/ujian`} className="flex h-12 items-center justify-center gap-1 rounded-2xl border-0 bg-ink text-[13px] font-extrabold text-white no-underline">
              <GraduationCap aria-hidden size={16} /> {pick(S.exam, lang)}
            </Link>
          )}
        </div>
        <Link to={`/bahasa-arab/fusha/${level.id}`} className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
          {fill(pick(S.backLevel, lang), { c: level.code })} <ChevronRight aria-hidden size={16} />
        </Link>
      </Page>
    </>
  );
}

function ExamView({ level }: { level: Level }) {
  const { lang } = useI18n();
  const p = useFusha();
  const sp = useSpeech();
  const make = useMemo(() => () => levelExam(level), [level]);
  return (
    <>
      <PageHeader title={`${pick(S.exam, lang)} ${level.code}`} subtitle={pick(S.examSub, lang)} />
      <Page>
        <NoVoiceNote sp={sp} lang={lang} />
        <QuizRunner
          make={make}
          sp={sp}
          exam
          onScore={(t, skills) => saveExamResult(level.id, { t, s: skills ?? {} })}
          best={p.x[level.id]}
          passNote={pick(S.praktikNext, lang)}
        />
        <Link to={`/bahasa-arab/fusha/${level.id}`} className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
          {fill(pick(S.backLevel, lang), { c: level.code })} <ChevronRight aria-hidden size={16} />
        </Link>
      </Page>
    </>
  );
}

/** Belajar Fusha masih "Segera hadir" untuk umum; hanya admin yang bisa membuka. */
function FushaSoon() {
  const { lang } = useI18n();
  return (
    <>
      <PageHeader title={pick(S.title, lang)} subtitle={pick(S.sub, lang)} />
      <Page>
        <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
              <GraduationCap aria-hidden size={24} className="text-ink" />
            </span>
            <span className="rounded-lg border border-gold/60 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-gold">{pick(S.soon, lang)}</span>
          </div>
          <h2 className="m-0 text-xl leading-snug font-extrabold">{pick(S.title, lang)}</h2>
          <p className="m-0 text-[13px] leading-relaxed text-sub">{pick(S.soonDesc, lang)}</p>
        </section>
        <Link to="/bahasa-arab" className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
          {pick(S.backArabic, lang)} <ChevronRight aria-hidden size={16} />
        </Link>
      </Page>
    </>
  );
}

export default function FushaPage() {
  const { level: lv, unit: un } = useParams();
  const { isAdmin, loading } = useAuth();
  const { lang } = useI18n();
  if (loading) return <PageHeader title={pick(S.title, lang)} subtitle={pick(S.sub, lang)} />;
  if (!isAdmin) return <FushaSoon />;
  if (!lv) return <FushaHome />;
  const level = findLevel(lv);
  if (!level) return <Navigate to="/bahasa-arab/fusha" replace />;
  return <Guarded level={level} un={un} />;
}

/** Hanya membuka jenjang, unit, dan ujian yang sudah terbuka; selain itu kembali ke halaman di atasnya. */
function Guarded({ level, un }: { level: Level; un?: string }) {
  const p = useFusha();
  const pr = usePraktik(useUid());
  if (!pr.loaded && level.id !== 'a1') {
    return (
      <Page>
        <div className="h-40 animate-pulse rounded-[20px] bg-line" role="status" aria-label="Memuat" />
      </Page>
    );
  }
  if (!levelOpen(p, level.id)) return <Navigate to="/bahasa-arab/fusha" replace />;
  if (!un) return <LevelView level={level} />;
  if (un === 'ujian') {
    if (!examOpen(p, level.id)) return <Navigate to={`/bahasa-arab/fusha/${level.id}`} replace />;
    return <ExamView key={level.id} level={level} />;
  }
  const unit = findUnit(level, un);
  if (!unit || !unitOpen(p, level.id, unit.id)) return <Navigate to={`/bahasa-arab/fusha/${level.id}`} replace />;
  return <UnitView key={unit.id} level={level} unit={unit} />;
}

