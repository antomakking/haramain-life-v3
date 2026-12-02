import { useState, type FormEvent } from 'react';
import { CheckCircle2, ChevronDown, MessageSquarePlus, Star } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { useAuth } from '../state/Auth';
import { SARAN_CATEGORIES, submitSaran, type SaranCategory } from '../lib/saran';
import { Chips } from './ui';

/** Form saran pengembangan aplikasi (di halaman Profil). */
export function SaranForm() {
  const { t } = useI18n();
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<SaranCategory>('fitur');
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const len = message.trim().length;
  const valid = len >= 10 && len <= 2000;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setErr('');
    const res = await submitSaran(
      {
        category,
        rating,
        message,
        name: auth.user ? (auth.displayName ?? '') : name,
        contact: auth.user ? (auth.profile?.phone || auth.user.email || '') : contact,
      },
      auth.user?.id ?? null,
    );
    setBusy(false);
    if (res === null) {
      setSent(true);
      setMessage('');
      setRating(null);
    } else setErr(res === 'limit' ? t('sr_err_limit') : t('sr_err'));
  };

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-pine';

  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex min-h-16 w-full cursor-pointer items-center gap-3 border-0 bg-white px-4 py-3 text-left"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-mint">
          <MessageSquarePlus aria-hidden size={22} className="text-pine" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">{t('sr_title')}</span>
          <span className="block text-xs text-muted">{t('sr_desc')}</span>
        </span>
        <ChevronDown aria-hidden size={20} className={`shrink-0 text-[#8A9A90] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open &&
        (sent ? (
          <div className="flex flex-col items-center gap-3 border-t border-line-soft px-4 py-6 text-center">
            <CheckCircle2 aria-hidden size={40} className="text-pine" />
            <p role="status" className="m-0 text-sm font-bold">
              {t('sr_thanks')}
            </p>
            <button type="button" onClick={() => setSent(false)} className="h-10 cursor-pointer rounded-full border border-ink bg-white px-5 text-sm font-bold">
              {t('sr_again')}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-4 border-t border-line-soft px-4 pt-4 pb-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-extrabold text-muted">{t('sr_category')}</span>
              <Chips<SaranCategory>
                label={t('sr_category')}
                value={category}
                onChange={setCategory}
                options={SARAN_CATEGORIES.map((c) => ({ value: c, label: t(`sr_cat_${c}` as TKey) }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-muted" id="sr-rating">
                {t('sr_rating')}
              </span>
              <div role="radiogroup" aria-labelledby="sr-rating" className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={t('sr_star', { n })}
                    onClick={() => setRating(rating === n ? null : n)}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent"
                  >
                    <Star aria-hidden size={26} className={rating && n <= rating ? 'fill-gold text-gold-nav' : 'text-line'} />
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-muted">{t('sr_message')}</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={2000}
                required
                placeholder={t('sr_message_ph')}
                className={`${inputCls} resize-y py-2.5 leading-relaxed`}
              />
              <span className={`text-right text-[11px] ${len > 0 && len < 10 ? 'text-[#9B1C14]' : 'text-muted'}`}>
                {len < 10 ? t('sr_min') : `${len}/2000`}
              </span>
            </label>

            {auth.user ? (
              <p className="m-0 text-xs text-muted">{t('sr_as_user', { name: auth.displayName ?? auth.user.email ?? '' })}</p>
            ) : (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-extrabold text-muted">{t('sr_name')}</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" className={`${inputCls} h-11`} />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-extrabold text-muted">{t('sr_contact')}</span>
                  <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} className={`${inputCls} h-11`} />
                </label>
              </>
            )}

            {err && (
              <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
                {err}
              </p>
            )}
            <button
              type="submit"
              disabled={!valid || busy}
              className="h-12 cursor-pointer rounded-2xl border-0 bg-gold text-sm font-extrabold text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t('sr_sending') : t('sr_send')}
            </button>
          </form>
        ))}
    </section>
  );
}
