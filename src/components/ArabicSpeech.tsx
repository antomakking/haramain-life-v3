import { useCallback, useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { pick, type Lang } from '../i18n';

/**
 * Suara bahasa Arab bersama untuk halaman Bahasa Arab dan Belajar Fusha:
 * audio server (/api/tts) dengan cadangan suara perangkat.
 */
const S = {
  listen: { id: 'Dengarkan', en: 'Listen' },
  stop: { id: 'Berhenti', en: 'Stop' },
  noVoice: { id: 'Suara bahasa Arab belum tersedia di perangkat ini. Pasang suara “Arabic” di pengaturan Text-to-speech ponsel.', en: 'No Arabic voice on this device. Install an Arabic text-to-speech voice in your phone settings.' },
};

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Nama suara Arab laki-laki yang umum di Windows/Edge, macOS/iOS & Android. */
const MALE_VOICE = /hamed|naayf|shakir|fahed|zayed|omar|taim|hamdan|moaz|maged|tarik|bassel|rami|majed|male|ard-|arz-/i;

function arabicVoice(): SpeechSynthesisVoice | undefined {
  const ar = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ar'));
  return ar.find((v) => MALE_VOICE.test(v.name) || MALE_VOICE.test(v.voiceURI)) ?? ar.find((v) => v.lang === 'ar-SA') ?? ar[0];
}

/** Audio suara laki-laki dari server (Gemini TTS, di-cache). */
const ttsUrl = (text: string) => `/api/tts?t=${encodeURIComponent(text.trim())}`;

export function useSpeech() {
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
export type Speech = ReturnType<typeof useSpeech>;

export function SpeakButton({ id, text, sp, lang }: { id: string; text: string; sp: Speech; lang: Lang }) {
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

export function NoVoiceNote({ sp, lang }: { sp: Speech; lang: Lang }) {
  if (!sp.noVoice) return null;
  return <p className="m-0 rounded-2xl bg-sand px-3.5 py-2.5 text-xs leading-snug text-ink">{pick(S.noVoice, lang)}</p>;
}
