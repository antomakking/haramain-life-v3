import { Link, Navigate, useParams } from 'react-router';
import { ArrowRight, BookOpen, Info } from 'lucide-react';
import { PANDUAN_LIST, findPanduan, type PBlock, type Panduan } from '../data/panduan';
import { PageHeader } from '../components/PageHeader';
import { Card, Page } from '../components/ui';
import { useSeo } from '../components/Seo';

/** Artikel panduan terbuka untuk semua (tanpa login): sasaran utama pencarian Google. */

const fmtDate = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

function Block({ b }: { b: PBlock }) {
  switch (b.t) {
    case 'h':
      return <h2 className="m-0 mt-2 text-[17px] font-extrabold text-ink">{b.text}</h2>;
    case 'p':
      return <p className="m-0 text-[15px] leading-relaxed text-ink">{b.text}</p>;
    case 'list':
      return (
        <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-ink">
          {b.items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      );
    case 'steps':
      return (
        <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-ink">
          {b.items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      );
    case 'note':
      return (
        <div className="flex gap-2 rounded-2xl bg-cream/60 p-3 text-sm leading-relaxed text-ink">
          <Info aria-hidden size={18} className="mt-0.5 shrink-0 text-gold-deep" />
          <p className="m-0">{b.text}</p>
        </div>
      );
    case 'doa':
      return (
        <Card className="flex flex-col gap-2 p-4">
          <h3 className="m-0 text-[15px] font-extrabold text-ink">{b.title}</h3>
          {b.arabic && (
            <p dir="rtl" lang="ar" className="m-0 font-arabic text-[21px] leading-[2] text-ink">
              {b.arabic}
            </p>
          )}
          {b.latin && <p className="m-0 text-sm leading-relaxed text-muted italic">{b.latin}</p>}
          <p className="m-0 text-sm leading-relaxed text-ink">
            <span className="font-bold">Artinya: </span>
            {b.arti}
          </p>
          <p className="m-0 text-xs font-bold text-gold-deep">{b.ref}</p>
        </Card>
      );
  }
}

function Article({ g }: { g: Panduan }) {
  useSeo(g.title, g.description);
  const others = PANDUAN_LIST.filter((x) => x.slug !== g.slug);
  return (
    <div className="pb-6">
      <PageHeader title={g.h1} subtitle={`Panduan · Diperbarui ${fmtDate(g.updated)}`} />
      <Page>
        <article className="flex flex-col gap-3.5">
          <Link to="/panduan" className="text-xs font-bold text-gold-deep">
            Semua panduan
          </Link>
          <p className="m-0 text-[15px] leading-relaxed text-muted">{g.intro}</p>
          {g.blocks.map((b, i) => (
            <Block key={i} b={b} />
          ))}

          {g.faq.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="m-0 mt-2 text-[17px] font-extrabold text-ink">Pertanyaan yang sering ditanyakan</h2>
              {g.faq.map((f) => (
                <details key={f.q} className="rounded-2xl border border-line bg-white p-3.5">
                  <summary className="cursor-pointer text-[15px] font-bold text-ink">{f.q}</summary>
                  <p className="m-0 mt-2 text-sm leading-relaxed text-ink">{f.a}</p>
                </details>
              ))}
            </section>
          )}

          {g.related.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="m-0 mt-2 text-[17px] font-extrabold text-ink">Buka di Haramain Life</h2>
              {g.related.map((r) => (
                <Link
                  key={r.to}
                  to={r.to}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-white p-3.5 text-[15px] font-bold text-leaf no-underline"
                >
                  {r.label}
                  <ArrowRight aria-hidden size={18} />
                </Link>
              ))}
            </section>
          )}
        </article>

        <section className="flex flex-col gap-2">
          <h2 className="m-0 text-[17px] font-extrabold text-ink">Panduan lain</h2>
          {others.map((o) => (
            <Link key={o.slug} to={`/panduan/${o.slug}`} className="text-[15px] font-bold text-leaf">
              {o.h1}
            </Link>
          ))}
        </section>
      </Page>
    </div>
  );
}

function List() {
  return (
    <div className="pb-6">
      <PageHeader title="Panduan Umroh" subtitle="Doa, tata cara & tips praktis" />
      <Page>
        {PANDUAN_LIST.map((g) => (
          <Link key={g.slug} to={`/panduan/${g.slug}`} className="no-underline">
            <Card className="flex gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-pine">
                <BookOpen aria-hidden size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] leading-snug font-extrabold text-ink">{g.h1}</span>
                <span className="mt-1 block text-xs leading-snug text-muted">{g.description}</span>
              </span>
            </Card>
          </Link>
        ))}
      </Page>
    </div>
  );
}

export default function PanduanPage() {
  const { slug } = useParams();
  if (!slug) return <List />;
  const g = findPanduan(slug);
  if (!g) return <Navigate to="/panduan" replace />;
  return <Article g={g} />;
}
