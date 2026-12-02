import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, Download, Gift, Lock, Search, ShoppingCart } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { useAuth } from '../state/Auth';
import { trackEvent } from '../lib/analytics';
import { PRODUCTS, formatRupiah, type Product } from '../data/products';
import { PageHeader } from '../components/PageHeader';
import { DarkSegmented, Page } from '../components/ui';

type Cat = 'all' | Product['category'];

const tone: Record<Product['tone'], { bg: string; icon: string }> = {
  dark: { bg: 'bg-ink', icon: 'text-gold' },
  gold: { bg: 'bg-cream', icon: 'text-ink' },
  mint: { bg: 'bg-mint', icon: 'text-pine' },
};

export default function StorePage() {
  const { t, lang } = useI18n();
  const { cartCount, addToCart } = useAppState();
  const { user } = useAuth();
  const [checkoutMsg, setCheckoutMsg] = useState(false);
  const [cat, setCat] = useState<Cat>('all');
  const [q, setQ] = useState('');

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return PRODUCTS.filter((p) => (cat === 'all' || p.category === cat) && (!term || pick(p.name, lang).toLowerCase().includes(term)));
  }, [cat, q, lang]);

  const title = cat === 'all' ? t('all_products') : cat === 'ebook' ? t('cat_ebook') : t('cat_gift');

  return (
    <>
      <PageHeader
        title={t('store_title')}
        back={false}
        right={
          <Link
            to={user ? '/store' : '/masuk?next=%2Fstore'}
            aria-label={`${t('cart')} (${cartCount})`}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-edge text-white"
          >
            <ShoppingCart aria-hidden size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-ink">
                {cartCount}
              </span>
            )}
          </Link>
        }
      >
        <label className="flex h-12 items-center gap-2.5 rounded-2xl border border-ink-line bg-ink-2 px-4">
          <Search aria-hidden size={20} className="text-sub" />
          <span className="sr-only">{t('search')}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search_products')}
            className="flex-1 border-0 bg-transparent text-sm text-white outline-none placeholder:text-sub"
          />
        </label>
        <DarkSegmented<Cat>
          label={t('search')}
          value={cat}
          onChange={setCat}
          options={[
            { value: 'all', label: t('cat_all') },
            { value: 'ebook', label: t('cat_ebook') },
            { value: 'gift', label: t('cat_gift') },
          ]}
        />
      </PageHeader>
      <Page>
        <div className="flex items-center gap-3 rounded-[18px] bg-cream px-4 py-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink">
            <Download aria-hidden size={20} className="text-gold" />
          </span>
          <p className="m-0 text-[13px] leading-snug font-semibold text-[#3D2A06]">{t('store_info')}</p>
        </div>

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="m-0 text-lg font-extrabold">{title}</h2>
            <span className="text-xs font-semibold text-muted">{t('n_products', { n: shown.length })}</span>
          </div>
          {shown.length === 0 ? (
            <p className="text-sm text-muted">{t('no_results')}</p>
          ) : (
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
              {shown.map((p) => {
                const Icon = p.category === 'ebook' ? BookOpen : Gift;
                return (
                  <li key={p.id} className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-white">
                    <div className={`relative flex h-[120px] items-center justify-center ${tone[p.tone].bg}`}>
                      <Icon aria-hidden size={44} strokeWidth={1.5} className={tone[p.tone].icon} />
                      <span className="absolute top-2 left-2 rounded-md bg-white px-[7px] py-0.5 text-[9px] font-extrabold">
                        {p.category === 'ebook' ? 'E-BOOK' : lang === 'en' ? 'SOUVENIR' : 'OLEH-OLEH'}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-1 px-3 pt-2.5 pb-3">
                      <span className="text-[13px] leading-snug font-bold">{pick(p.name, lang)}</span>
                      <span className="text-[11px] text-muted">{pick(p.meta, lang)}</span>
                      <span className="mt-0.5 text-sm font-extrabold text-gold-deep">{p.price === null ? t('price_soon') : formatRupiah(p.price)}</span>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(p.id);
                          trackEvent('add_to_cart', { product: p.id });
                        }}
                        className="mt-auto h-10 cursor-pointer rounded-xl border-0 bg-ink text-[13px] font-bold text-white"
                      >
                        {t('add_cart')}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#C9BFA8] bg-white px-4 py-3.5">
          <Lock aria-hidden size={22} />
          <p className="m-0 flex-1 text-xs leading-snug text-muted">{checkoutMsg ? t('checkout_soon') : t('store_login_note')}</p>
          {user ? (
            <button
              type="button"
              onClick={() => setCheckoutMsg(true)}
              disabled={cartCount === 0}
              className="flex h-10 cursor-pointer items-center rounded-full border-0 bg-gold px-3.5 text-[13px] font-extrabold text-ink disabled:opacity-50"
            >
              {t('checkout', { n: cartCount })}
            </button>
          ) : (
            <Link to="/masuk?next=%2Fstore" className="flex h-10 items-center rounded-full bg-gold px-3.5 text-[13px] font-extrabold text-ink">
              {cartCount > 0 ? t('checkout', { n: cartCount }) : t('login')}
            </Link>
          )}
        </div>
      </Page>
    </>
  );
}
