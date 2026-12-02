/**
 * Tab "Konten" di dasbor admin: kelola Berita, Fawaid (poster), dan Video pilihan.
 */
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  deleteContent,
  fetchContent,
  parseYouTubeId,
  saveContent,
  uploadImage,
  ytThumb,
  type ContentInput,
  type ContentItem,
  type ContentKind,
} from '../../lib/content';
import { Card, Chips, SectionTitle } from '../../components/ui';

const KIND_LABEL: Record<ContentKind, string> = { berita: 'Berita', fawaid: 'Fawaid', video: 'Video' };

interface Draft {
  title: string;
  summary: string;
  body: string;
  link_url: string;
  source_name: string;
  scholar: string;
  city: '' | 'makkah' | 'madinah';
  youtube: string;
  image_url: string;
  image_path: string;
  published: boolean;
}

const EMPTY: Draft = { title: '', summary: '', body: '', link_url: '', source_name: '', scholar: '', city: '', youtube: '', image_url: '', image_path: '', published: true };

function fromItem(i: ContentItem): Draft {
  return {
    title: i.title,
    summary: i.summary ?? '',
    body: i.body ?? '',
    link_url: i.link_url ?? '',
    source_name: i.source_name ?? '',
    scholar: i.scholar ?? '',
    city: i.city ?? '',
    youtube: i.youtube_id ?? '',
    image_url: i.image_url ?? '',
    image_path: i.image_path ?? '',
    published: i.published,
  };
}

const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-pine';

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-bold">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-muted">{hint}</span>}
    </label>
  );
}

function ContentForm({ kind, editing, onDone }: { kind: ContentKind; editing: ContentItem | null; onDone: () => void }) {
  const [d, setD] = useState<Draft>(editing ? fromItem(editing) : EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      const { path, url } = await uploadImage(file, kind);
      setD((x) => ({ ...x, image_path: path, image_url: url }));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  // Isi judul & nama kanal otomatis dari oEmbed YouTube
  const fillFromYouTube = async () => {
    const id = parseYouTubeId(d.youtube);
    if (!id) return;
    try {
      const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
      if (!res.ok) return;
      const j = (await res.json()) as { title?: string; author_name?: string };
      setD((x) => ({ ...x, title: x.title || (j.title ?? '').slice(0, 200), scholar: x.scholar || (j.author_name ?? '').slice(0, 150) }));
    } catch {
      /* abaikan */
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    const youtube_id = kind === 'video' ? parseYouTubeId(d.youtube) : null;
    if (kind === 'video' && !youtube_id) return setErr('Tautan YouTube tidak valid.');
    if (kind === 'fawaid' && !d.image_url) return setErr('Unggah poster terlebih dahulu.');
    if (!d.title.trim()) return setErr('Judul wajib diisi.');
    if (d.link_url && !/^https:\/\//.test(d.link_url)) return setErr('Tautan sumber harus diawali https://');
    if (d.image_url && !/^https:\/\//.test(d.image_url)) return setErr('URL gambar harus diawali https://');
    const input: ContentInput = {
      kind,
      title: d.title.trim(),
      summary: d.summary.trim() || null,
      body: kind === 'berita' ? d.body.trim() || null : null,
      link_url: d.link_url.trim() || null,
      source_name: d.source_name.trim() || null,
      scholar: d.scholar.trim() || null,
      city: d.city || null,
      youtube_id,
      image_url: d.image_url || null,
      image_path: d.image_path || null,
      published: d.published,
    };
    setBusy(true);
    try {
      await saveContent(input, editing?.id);
      onDone();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="m-0 text-base font-extrabold">
            {editing ? 'Ubah' : 'Tambah'} {KIND_LABEL[kind]}
          </h3>
          <button type="button" onClick={onDone} aria-label="Tutup formulir" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-white">
            <X aria-hidden size={18} />
          </button>
        </div>

        {kind === 'video' && (
          <Field label="Tautan YouTube *" hint="Contoh: https://www.youtube.com/watch?v=… atau youtube.com/live/…">
            <input className={inputCls} value={d.youtube} onChange={(e) => set('youtube', e.target.value)} onBlur={fillFromYouTube} inputMode="url" required />
          </Field>
        )}

        <Field label="Judul *">
          <input className={inputCls} value={d.title} onChange={(e) => set('title', e.target.value)} maxLength={200} required dir="auto" />
        </Field>

        {kind !== 'berita' && (
          <Field label={kind === 'video' ? 'Syaikh / kanal' : 'Syaikh / pemateri'}>
            <input className={inputCls} value={d.scholar} onChange={(e) => set('scholar', e.target.value)} maxLength={150} dir="auto" />
          </Field>
        )}

        {kind === 'fawaid' && (
          <Field label="Masjid">
            <select className={inputCls} value={d.city} onChange={(e) => set('city', e.target.value as Draft['city'])}>
              <option value="">—</option>
              <option value="makkah">Masjidil Haram</option>
              <option value="madinah">Masjid Nabawi</option>
            </select>
          </Field>
        )}

        {kind !== 'video' && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold">{kind === 'fawaid' ? 'Poster *' : 'Gambar (opsional)'}</span>
            {d.image_url ? (
              <div className="relative self-start">
                <img src={d.image_url} alt="" className="max-h-56 rounded-xl border border-line" />
                <button
                  type="button"
                  onClick={() => setD((x) => ({ ...x, image_url: '', image_path: '' }))}
                  aria-label="Hapus gambar"
                  className="absolute top-1.5 right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-black/60 text-white"
                >
                  <X aria-hidden size={16} />
                </button>
              </div>
            ) : (
              <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line bg-sand text-xs font-bold text-muted">
                <ImagePlus aria-hidden size={22} />
                {busy ? 'Mengunggah…' : 'Pilih gambar (JPG/PNG/WEBP, maks. 5 MB)'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} disabled={busy} />
              </label>
            )}
          </div>
        )}

        <Field label={kind === 'fawaid' ? 'Keterangan / ringkasan' : kind === 'video' ? 'Keterangan (opsional)' : 'Ringkasan'}>
          <textarea className={`${inputCls} min-h-20`} value={d.summary} onChange={(e) => set('summary', e.target.value)} maxLength={600} dir="auto" />
        </Field>

        {kind === 'berita' && (
          <>
            <Field label="Isi berita">
              <textarea className={`${inputCls} min-h-40`} value={d.body} onChange={(e) => set('body', e.target.value)} maxLength={20000} dir="auto" />
            </Field>
            <Field label="Nama sumber" hint="Kosongkan bila tulisan sendiri (tampil sebagai Haramain Life).">
              <input className={inputCls} value={d.source_name} onChange={(e) => set('source_name', e.target.value)} maxLength={120} />
            </Field>
            <Field label="Tautan sumber (opsional)">
              <input className={inputCls} value={d.link_url} onChange={(e) => set('link_url', e.target.value)} inputMode="url" placeholder="https://" />
            </Field>
          </>
        )}

        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={d.published} onChange={(e) => set('published', e.target.checked)} className="h-5 w-5 accent-[#1E4A35]" />
          Terbitkan sekarang
        </label>

        {err && (
          <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] p-2.5 text-xs font-bold text-[#9B1C14]">
            {err}
          </p>
        )}
        <button type="submit" disabled={busy} className="min-h-11 cursor-pointer rounded-xl border-0 bg-ink text-sm font-extrabold text-white disabled:opacity-60">
          {busy ? 'Menyimpan…' : 'Simpan'}
        </button>
      </form>
    </Card>
  );
}

export default function ContentAdmin() {
  const [kind, setKind] = useState<ContentKind>('berita');
  const [items, setItems] = useState<ContentItem[] | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState<{ editing: ContentItem | null } | null>(null);

  const load = useCallback(() => {
    setItems(null);
    setError('');
    fetchContent(kind, 100)
      .then(setItems)
      .catch((e: Error) => {
        setItems([]);
        setError(/content_items|schema cache/.test(e.message) ? 'Tabel konten belum ada. Jalankan SQL 0005_konten_berita_fawaid_video.sql di Supabase.' : e.message);
      });
  }, [kind]);
  useEffect(load, [load]);

  const togglePublish = async (i: ContentItem) => {
    try {
      await saveContent({ kind: i.kind, title: i.title, published: !i.published }, i.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const remove = async (i: ContentItem) => {
    if (!window.confirm(`Hapus "${i.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await deleteContent(i);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Chips<ContentKind>
        label="Jenis konten"
        value={kind}
        onChange={(k) => {
          setKind(k);
          setForm(null);
        }}
        options={[
          { value: 'berita', label: 'Berita' },
          { value: 'fawaid', label: 'Fawaid (poster)' },
          { value: 'video', label: 'Video pilihan' },
        ]}
      />

      {form ? (
        <ContentForm
          key={`${kind}-${form.editing?.id ?? 'baru'}`}
          kind={kind}
          editing={form.editing}
          onDone={() => {
            setForm(null);
            load();
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setForm({ editing: null })}
          className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-sm font-extrabold text-ink"
        >
          <Plus aria-hidden size={18} /> Tambah {KIND_LABEL[kind]}
        </button>
      )}

      {error && (
        <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] p-3 text-xs font-bold text-[#9B1C14]">
          {error}
        </p>
      )}

      <section>
        <SectionTitle right={items && <span className="text-xs font-semibold text-muted">{items.length} item</span>}>{KIND_LABEL[kind]}</SectionTitle>
        {items === null ? (
          <div className="h-24 animate-pulse rounded-[20px] bg-line" role="status" aria-label="Memuat" />
        ) : items.length === 0 ? (
          <Card className="p-4 text-center text-[13px] text-muted">Belum ada konten.</Card>
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((i) => {
              const thumb = i.kind === 'video' && i.youtube_id ? ytThumb(i.youtube_id) : i.image_url;
              return (
                <Card key={i.id} className="flex items-center gap-3 p-2.5">
                  {thumb ? (
                    <img src={thumb} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-line object-cover" />
                  ) : (
                    <span className="h-14 w-14 shrink-0 rounded-lg bg-mint" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="m-0 line-clamp-2 text-[13px] leading-snug font-bold" dir="auto">
                      {i.title}
                    </p>
                    <p className={`m-0 text-[11px] font-bold ${i.published ? 'text-pine' : 'text-live'}`}>
                      {i.published ? 'Terbit' : 'Draf'} · {new Date(i.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => togglePublish(i)} aria-label={i.published ? 'Jadikan draf' : 'Terbitkan'} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-muted">
                      {i.published ? <EyeOff aria-hidden size={16} /> : <Eye aria-hidden size={16} />}
                    </button>
                    <button type="button" onClick={() => setForm({ editing: i })} aria-label="Ubah" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-muted">
                      <Pencil aria-hidden size={16} />
                    </button>
                    <button type="button" onClick={() => remove(i)} aria-label="Hapus" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-live">
                      <Trash2 aria-hidden size={16} />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
