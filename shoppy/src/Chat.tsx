import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Heart, Plus, SearchX, Send, Sparkles } from 'lucide-react';
import { CHIPS, Product, productById } from './data';
import type { Msg, Shoppy } from './useShoppy';
import { Avatar, Badge, Button, Chip, IconButton, IconCircle, Skeleton, cn } from './ui';

/* ───────────────────────── Product card (carousel) ───────────────────────── */

export function ProductCard({
  product,
  added,
  fav,
  onAdd,
  onFav,
  index,
}: {
  product: Product;
  added: boolean;
  fav: boolean;
  onAdd: () => void;
  onFav: () => void;
  index: number;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <article
      className="animate-fade-up w-[200px] shrink-0 snap-start overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs transition-shadow hover:shadow-md"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="relative h-[140px] w-full overflow-hidden bg-gray-100">
        {!loaded && <div className="skeleton absolute inset-0" />}
        <img
          src={product.image}
          alt={`${product.name} by ${product.brand}`}
          onLoad={() => setLoaded(true)}
          className={cn('h-full w-full object-cover transition-all duration-500', loaded ? 'scale-100 opacity-100' : 'scale-105 opacity-0')}
        />
      </div>
      <div className="flex flex-col gap-2 p-3">
        <div className="text-xs font-medium text-gray-600">{product.brand}</div>
        <h3 className="min-h-[20px] text-sm font-semibold text-gray-900">{product.name}</h3>
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-gray-900">${product.price}</span>
          <span className="text-xs text-gray-600">{product.spec}</span>
        </div>
        <div className="flex gap-1.5">
          {product.badges.map(([label, tone]) => (
            <Badge key={label} tone={tone}>{label}</Badge>
          ))}
        </div>
        <p className="min-h-9 text-xs text-gray-600">{product.fulfillment}</p>
        <div className="flex items-center gap-2">
          <Button
            variant={added ? 'secondary' : 'primary'}
            size="sm"
            className="flex-1"
            onClick={onAdd}
            aria-pressed={added}
            icon={added ? <CheckCircle2 className="size-5 animate-pop text-gray-400" /> : <Plus className="size-5" />}
          >
            {added ? 'Added' : 'Add'}
          </Button>
          <button
            onClick={onFav}
            aria-pressed={fav}
            aria-label={fav ? `Remove ${product.name} from favorites` : `Favorite ${product.name}`}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-500 shadow-xs outline-none transition-all hover:bg-gray-50 active:scale-95 focus-visible:ring-4 focus-visible:ring-gray-100"
          >
            <Heart
              key={String(fav)}
              className={cn('size-5', fav && 'animate-pop fill-brand-600 text-brand-600')}
            />
          </button>
        </div>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="w-[200px] shrink-0 snap-start overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs" aria-hidden>
      <Skeleton className="h-[140px] w-full rounded-none" />
      <div className="flex flex-col gap-2 p-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-5 w-28" />
        <div className="flex gap-1.5"><Skeleton className="h-5 w-16 rounded-full" /><Skeleton className="h-5 w-16 rounded-full" /></div>
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    </div>
  );
}

/* ───────────────────────── Carousel ───────────────────────── */

function Carousel({ ids, s }: { ids: string[] | null; s: Shoppy }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: true });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ids]);
  const scrollBy = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * 432, behavior: 'smooth' });

  return (
    <section aria-label="Top matches" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-gray-900">Top matches</h2>
        <span className="text-xs text-gray-600" aria-live="polite">
          {ids === null ? 'Searching…' : `${ids.length} ${ids.length === 1 ? 'result' : 'results'} · best match first`}
        </span>
        {ids !== null && ids.length > 1 && (
          <div className="ml-auto flex gap-1">
            <IconButton onClick={() => scrollBy(-1)} disabled={!edges.left} aria-label="Scroll results left"><ChevronLeft className="size-5" /></IconButton>
            <IconButton onClick={() => scrollBy(1)} disabled={!edges.right} aria-label="Scroll results right"><ChevronRight className="size-5" /></IconButton>
          </div>
        )}
      </div>

      {ids !== null && ids.length === 0 ? (
        <div className="animate-fade-in flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">
          <IconCircle size={44}><SearchX className="size-5" /></IconCircle>
          <p className="text-sm font-semibold text-gray-900">No desks match these criteria</p>
          <p className="max-w-sm text-sm text-gray-600">Try raising the max price, widening the max width, or resetting your criteria.</p>
          <Button variant="secondary" size="sm" onClick={s.reset} disabled={s.busy} className="mt-2">Reset to default</Button>
        </div>
      ) : (
        <div
          ref={ref}
          onScroll={update}
          tabIndex={0}
          aria-label="Product results, scroll horizontally"
          className="no-scrollbar -mx-px flex snap-x snap-mandatory gap-4 overflow-x-auto px-px pb-2 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          {ids === null
            ? [0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)
            : ids.map((id, i) => (
                <ProductCard
                  key={id}
                  index={i}
                  product={productById(id)}
                  added={s.added.includes(id)}
                  fav={s.favs.includes(id)}
                  onAdd={() => s.toggleAdd(id)}
                  onFav={() => s.toggleFav(id)}
                />
              ))}
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── Messages ───────────────────────── */

function StreamText({ text, onDone }: { text: string; onDone: () => void }) {
  const words = text.split(' ');
  const [n, setN] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (n >= words.length) {
      if (!done.current) {
        done.current = true;
        onDone();
      }
      return;
    }
    const t = setTimeout(() => setN(n + 1), 32);
    return () => clearTimeout(t);
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className={n < words.length ? 'caret' : undefined}>
      {words.slice(0, n).join(' ')}
    </span>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex h-5 items-center gap-1" role="status" aria-label="Shoppy is typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="animate-dot size-1.5 rounded-full bg-gray-400" style={{ animationDelay: `${i * 0.16}s` }} />
      ))}
    </span>
  );
}

function Message({ m, s }: { m: Msg; s: Shoppy }) {
  if (m.kind === 'carousel') return <div className="animate-fade-up"><Carousel ids={m.ids ?? null} s={s} /></div>;
  if (m.role === 'user') {
    return (
      <div className="animate-fade-up flex items-start justify-end gap-3">
        <div className="max-w-[540px] rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-900">{m.text}</div>
        <Avatar initials="DS" />
      </div>
    );
  }
  return (
    <div className="animate-fade-up flex flex-col gap-3">
      <div className="rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900">
        {m.status === 'typing' && <TypingDots />}
        {m.status === 'stream' && <StreamText text={m.text ?? ''} onDone={() => s.finishStream(m.id)} />}
        {m.status === 'done' && m.text}
      </div>
      {m.status === 'done' && m.chips && (
        <div className="flex flex-wrap gap-2">
          {m.chips.map((c, i) => (
            <div key={c} className="animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <Chip onClick={() => s.send(c)} disabled={s.busy}>{c}</Chip>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Empty state (screen 1) ───────────────────────── */

function EmptyState({ s }: { s: Shoppy }) {
  return (
    <div className={cn('flex flex-col items-center gap-4 text-center', s.leaving ? 'animate-fade-out' : 'animate-fade-in')}>
      <IconCircle><Sparkles className="size-7" /></IconCircle>
      <h1 className="text-xl font-semibold text-gray-900">
        To find you the best <strong className="font-bold">Standing Desk</strong>,
        <br />
        tell me more about what are you shopping for?
      </h1>
      <p className="max-w-[440px] text-sm text-gray-600">
        Tell me more about what you need — product, size, materials, budget, delivery — and I’ll find matches and build your search criteria as we go.
      </p>
      <p className="max-w-[440px] text-sm text-gray-600">
        Check one or more of the criteria below to build the prompt, then hit send when you’re ready.
      </p>
      <div className="flex max-w-[540px] flex-wrap justify-center gap-2">
        {CHIPS.map((c) => (
          <Chip key={c} selected={s.selected.includes(c)} onClick={() => s.toggleChip(c)} disabled={s.leaving}>
            {c}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Composer ───────────────────────── */

function Composer({ s }: { s: Shoppy }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [s.text]);
  const canSend = s.text.trim().length > 0 && !s.busy;
  return (
    <div className="mx-auto flex w-full max-w-[800px] items-end gap-3 px-8 pb-6 pt-3">
      <label className="sr-only" htmlFor="composer">Message Shoppy</label>
      <textarea
        id="composer"
        ref={ref}
        rows={1}
        value={s.text}
        disabled={s.busy && s.phase !== 'start'}
        onFocus={s.focusComposer}
        onChange={(e) => s.setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            s.send();
          }
        }}
        placeholder={s.busy ? 'Shoppy is working on it…' : 'Ask Shoppy to refine, compare, or find alternatives…'}
        className="min-h-11 flex-1 resize-none rounded-lg border border-gray-300 bg-white px-3.5 py-[9px] text-base text-gray-900 shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-gray-500 focus:border-brand-300 focus:ring-4 focus:ring-brand-100 disabled:bg-gray-50"
      />
      <Button size="lg" iconOnly onClick={() => s.send()} disabled={!canSend} aria-label="Send message">
        <Send className="size-5" />
      </Button>
    </div>
  );
}

/* ───────────────────────── Chat pane ───────────────────────── */

export function Chat({ s }: { s: Shoppy }) {
  const scroller = useRef<HTMLDivElement>(null);
  const last = s.msgs[s.msgs.length - 1];
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const t = setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }), 60);
    return () => clearTimeout(t);
  }, [s.msgs.length, last?.status, last?.ids]);

  const showEmpty = s.phase === 'start' || s.leaving;
  return (
    <main className="flex min-w-0 flex-1 flex-col bg-white">
      <div ref={scroller} className="flex-1 overflow-y-auto" aria-live="polite">
        <div className={cn('mx-auto w-full max-w-[800px] px-8', showEmpty ? 'flex min-h-full items-center justify-center' : 'flex flex-col gap-6 py-6')}>
          {showEmpty ? <EmptyState s={s} /> : s.msgs.map((m) => <Message key={m.id} m={m} s={s} />)}
        </div>
      </div>
      <Composer s={s} />
    </main>
  );
}
