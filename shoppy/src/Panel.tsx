import { useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Check, EllipsisVertical, Heart, ListChecks, Loader2, Plus, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { START_SUGGESTIONS, Product, productById } from './data';
import type { Shoppy } from './useShoppy';
import { Badge, Button, Chip, Count, IconButton, IconCircle, Skeleton, Tag, cn } from './ui';

/* ───────────────────────── Compact product card ───────────────────────── */

function CompactCard({ product, ctx, s }: { product: Product; ctx: 'list' | 'favs'; s: Shoppy }) {
  const inList = s.added.includes(product.id);
  const isFav = s.favs.includes(product.id);
  const flash = ctx === 'list' && s.lastAdded === product.id;
  return (
    <article
      className={cn(
        'animate-slide-in flex gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-xs',
        flash && 'animate-flash',
      )}
    >
      <img src={product.image} alt={product.name} className="size-[88px] shrink-0 rounded-lg object-cover" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start gap-1">
          <h3 className="flex-1 text-sm font-semibold text-gray-900">{product.name}</h3>
          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton className="-mr-1 -mt-1 size-7 shrink-0" aria-label={`More actions for ${product.name}`}>
                <EllipsisVertical className="size-4" />
              </IconButton>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content
                align="end"
                sideOffset={4}
                className="animate-fade-in z-50 w-52 rounded-lg border border-gray-200 bg-white p-1 shadow-lg outline-none"
              >
                {ctx === 'favs' && (
                  <MenuItem onSelect={() => s.toggleAdd(product.id)} icon={<ListChecks className="size-4" />}>
                    {inList ? 'Remove from list' : 'Add to list'}
                  </MenuItem>
                )}
                <MenuItem onSelect={() => s.toggleFav(product.id)} icon={<Heart className={cn('size-4', isFav && 'fill-brand-600 text-brand-600')} />}>
                  {isFav ? 'Remove from favorites' : 'Add to favorites'}
                </MenuItem>
                {ctx === 'list' && (
                  <>
                    <Menu.Separator className="my-1 h-px bg-gray-100" />
                    <MenuItem onSelect={() => s.removeFromList(product.id)} icon={<span className="text-base leading-none">×</span>}>
                      Remove from list
                    </MenuItem>
                  </>
                )}
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        </div>
        <p className="line-clamp-2 text-xs text-gray-600">{product.description}</p>
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-gray-900">${product.price}</span>
          {product.priceChange && (
            <Badge tone="success">{product.priceChange}</Badge>
          )}
        </div>
        <p className="text-xs text-gray-600">{product.retailer}</p>
      </div>
    </article>
  );
}

function MenuItem({ children, icon, onSelect }: { children: React.ReactNode; icon: React.ReactNode; onSelect: () => void }) {
  return (
    <Menu.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 outline-none data-[highlighted]:bg-gray-50"
    >
      <span className="flex size-4 items-center justify-center text-gray-500">{icon}</span>
      {children}
    </Menu.Item>
  );
}

function EmptyBox({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="animate-fade-in flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 px-6 py-8 text-center">
      <IconCircle size={44}>{icon}</IconCircle>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600">{body}</p>
    </div>
  );
}

/* ───────────────────────── Criteria ───────────────────────── */

const Label = ({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) => (
  <label htmlFor={htmlFor} className="text-sm font-medium text-gray-700">{children}</label>
);

const inputCls =
  'h-10 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-base text-gray-900 shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-gray-500 focus:border-brand-300 focus:ring-4 focus:ring-brand-100 disabled:bg-gray-50';

const digits = (v: string) => parseInt(v.replace(/\D/g, ''), 10) || 0;

function CriteriaStart({ s }: { s: Shoppy }) {
  return (
    <div className="animate-fade-in flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 p-6 text-center">
      <IconCircle size={44}><Search className="size-5" /></IconCircle>
      <h3 className="text-sm font-semibold text-gray-900">No criteria yet</h3>
      <p className="text-sm text-gray-600">
        As you describe what you’re looking for, criteria like price, size, materials, and availability will appear here for you to fine-tune.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {START_SUGGESTIONS.map(([label, chip]) => (
          <Chip key={label} selected={s.selected.includes(chip)} onClick={() => s.toggleChip(chip)}>
            {s.selected.includes(chip) ? label : `+ ${label}`}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function SkeletonPrice() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="flex gap-3">
        <div className="flex flex-1 flex-col gap-1.5"><Skeleton className="h-4 w-16" /><Skeleton className="h-10 w-full rounded-lg" /></div>
        <div className="flex flex-1 flex-col gap-1.5"><Skeleton className="h-4 w-16" /><Skeleton className="h-10 w-full rounded-lg" /></div>
      </div>
      <Skeleton className="h-2 w-full rounded-full" />
    </div>
  );
}

function CriteriaLive({ s }: { s: Shoppy }) {
  const c = s.criteria;
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const addRef = useRef<HTMLInputElement>(null);
  const commit = () => {
    s.addMaterial(draft.trim());
    setDraft('');
    setAdding(false);
  };
  const st = s.stage;

  return (
    <div className="flex flex-col gap-5">
      {/* 1 — price */}
      {st >= 1 ? (
        <section className="animate-fade-up flex flex-col gap-3" aria-label="Price">
          <div className="flex gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Label htmlFor="min-price">Min price</Label>
              <input id="min-price" inputMode="numeric" className={inputCls} value={`$${c.minPrice}`}
                onChange={(e) => s.patchCriteria({ minPrice: Math.min(digits(e.target.value), c.maxPrice) })} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Label htmlFor="max-price">Max price</Label>
              <input id="max-price" inputMode="numeric" className={inputCls} value={`$${c.maxPrice}`}
                onChange={(e) => s.patchCriteria({ maxPrice: Math.min(digits(e.target.value), 5000) })} />
            </div>
          </div>
          <Slider.Root
            className="relative flex h-5 w-full touch-none select-none items-center"
            min={0} max={1200} step={25}
            value={[Math.min(c.minPrice, 1200), Math.min(c.maxPrice, 1200)]}
            onValueChange={([a, b]) => s.patchCriteria({ minPrice: a, maxPrice: b })}
            aria-label="Price range"
          >
            <Slider.Track className="relative h-2 grow rounded-full bg-gray-100">
              <Slider.Range className="absolute h-full rounded-full bg-brand-600" />
            </Slider.Track>
            {['Minimum price', 'Maximum price'].map((l) => (
              <Slider.Thumb key={l} aria-label={l}
                className="block size-5 rounded-full border-2 border-brand-600 bg-white shadow-xs outline-none transition-shadow hover:shadow-[0_0_0_4px_#f4ebff] focus-visible:shadow-[0_0_0_4px_#f4ebff]" />
            ))}
          </Slider.Root>
        </section>
      ) : <SkeletonPrice />}

      {/* 2 — width */}
      {st >= 2 ? (
        <section className="animate-fade-up flex flex-col gap-1.5">
          <Label htmlFor="max-width">Max width</Label>
          <input id="max-width" inputMode="numeric" className={inputCls} value={`${c.maxWidth} in`}
            onChange={(e) => s.patchCriteria({ maxWidth: Math.min(digits(e.target.value), 120) })} />
        </section>
      ) : (
        <div className="flex flex-col gap-1.5" aria-hidden><Skeleton className="h-4 w-20" /><Skeleton className="h-10 w-full rounded-lg" /></div>
      )}

      {/* 3 — materials */}
      {st >= 3 ? (
        <section className="animate-fade-up flex flex-col gap-2">
          <Label>Materials &amp; finish</Label>
          <div className="flex flex-wrap gap-2">
            {c.materials.map((m, i) => (
              <span key={m} style={{ animationDelay: `${i * 110}ms` }} className="animate-pop inline-flex">
                <Tag onRemove={() => s.removeMaterial(m)}>{m}</Tag>
              </span>
            ))}
          </div>
          {adding ? (
            <input
              ref={addRef}
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => (draft.trim() ? commit() : setAdding(false))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commit();
                if (e.key === 'Escape') { setDraft(''); setAdding(false); }
              }}
              placeholder="e.g. Recycled steel, then press Enter"
              className={cn(inputCls, 'h-9 text-sm')}
              aria-label="Add a material or finish"
            />
          ) : (
            <Button variant="link" className="self-start" icon={<Plus className="size-5" />} onClick={() => setAdding(true)}>
              Add more
            </Button>
          )}
        </section>
      ) : (
        <div className="flex flex-col gap-2" aria-hidden>
          <Skeleton className="h-4 w-32" />
          <div className="flex gap-2"><Skeleton className="h-7 w-36 rounded-md" /><Skeleton className="h-7 w-24 rounded-md" /></div>
          <div className="flex gap-2"><Skeleton className="h-7 w-28 rounded-md" /><Skeleton className="h-7 w-28 rounded-md" /></div>
        </div>
      )}

      {/* 4 — availability */}
      {st >= 4 ? (
        <section className="animate-fade-up flex flex-col gap-2">
          <Label>Availability</Label>
          {([['pickup', 'Local pickup (New York area)'], ['ship', 'Ship to New York']] as const).map(([k, label]) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
              <Checkbox.Root
                checked={c[k]}
                onCheckedChange={(v) => s.patchCriteria({ [k]: v === true })}
                className="flex size-4 items-center justify-center rounded border border-gray-300 bg-white outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600"
              >
                <Checkbox.Indicator><Check className="size-3 animate-pop text-white" strokeWidth={3} /></Checkbox.Indicator>
              </Checkbox.Root>
              {label}
            </label>
          ))}
        </section>
      ) : (
        <div className="flex flex-col gap-2" aria-hidden><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-52" /><Skeleton className="h-5 w-40" /></div>
      )}

      {/* extra criteria added from suggestions / chat */}
      {c.extra.length > 0 && st >= 5 && (
        <section className="animate-fade-up flex flex-col gap-2">
          <Label>More criteria</Label>
          <div className="flex flex-wrap gap-2">
            {c.extra.map((m) => <Tag key={m} onRemove={() => s.removeExtra(m)}>{m}</Tag>)}
          </div>
        </section>
      )}

      {/* 5 — actions + AI suggestions */}
      {st >= 5 ? (
        <div className="animate-fade-up flex flex-col gap-5">
          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => s.apply()} loading={s.applyLoading} disabled={s.busy && !s.applyLoading}>
              Apply changes
            </Button>
            <Button variant="secondary" className="flex-1" onClick={s.reset} disabled={s.busy}>
              Reset to default
            </Button>
          </div>
          <hr className="border-gray-200" />
          <div className="flex flex-col gap-3">
            <Button variant="secondary" onClick={s.suggestMore} disabled={s.suggestLoading || !s.poolLeft}
              icon={s.suggestLoading ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5 text-gray-500" />}>
              {s.suggestLoading ? 'Thinking…' : s.poolLeft ? 'Suggest more criteria (AI)' : 'No more suggestions'}
            </Button>
            {s.suggestions.length > 0 && (
              <>
                <p className="text-xs font-medium text-gray-600">Suggested for this search</p>
                <div className="flex flex-wrap gap-2">
                  {s.suggestions.map((x, i) => (
                    <span key={x} className="animate-pop inline-flex" style={{ animationDelay: `${i * 40}ms` }}>
                      <Chip onClick={() => s.addSuggestion(x)}>+ {x}</Chip>
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5" aria-hidden>
          <div className="flex gap-3"><Skeleton className="h-10 flex-1 rounded-lg" /><Skeleton className="h-10 flex-1 rounded-lg" /></div>
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Right panel ───────────────────────── */

const triggerCls =
  'inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-semibold text-gray-500 outline-none transition-colors hover:text-gray-700 focus-visible:ring-4 focus-visible:ring-gray-100 data-[state=active]:bg-gray-50 data-[state=active]:text-gray-900';

export function Panel({ s }: { s: Shoppy }) {
  const meta =
    s.phase === 'start'
      ? 'Products · No results yet'
      : s.phase === 'loading'
        ? 'Products · Searching…'
        : s.resultsLoading
          ? 'Products · Updating results…'
          : `Products · ${s.shownIds.length} ${s.shownIds.length === 1 ? 'result' : 'results'}${s.added.length ? ` · ${s.added.length} added` : ''}`;

  const addedProducts = s.added.map(productById);
  const favProducts = s.favs.map(productById);

  return (
    <aside className="flex w-[360px] shrink-0 flex-col border-l border-gray-200 bg-white">
      <div className="flex items-start gap-2 px-6 pt-6">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-gray-900">Standing Desk</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600" aria-live="polite">
            {(s.phase === 'loading' || s.resultsLoading) && <Loader2 className="size-3.5 animate-spin text-brand-600" aria-hidden />}
            {meta}
          </p>
        </div>
        <IconButton aria-label="List options"><EllipsisVertical className="size-5" /></IconButton>
      </div>

      <Tabs.Root value={s.tab} onValueChange={(v) => s.setTab(v as typeof s.tab)} className="flex min-h-0 flex-1 flex-col">
        <Tabs.List aria-label="Search panel" className="mx-6 mt-5 grid grid-cols-3 gap-1">
          <Tabs.Trigger value="criteria" className={triggerCls}>Criteria <Count n={s.criteriaCount} /></Tabs.Trigger>
          <Tabs.Trigger value="favs" className={triggerCls}><Heart className="size-[18px] shrink-0" aria-hidden /> Favs <Count n={s.favs.length} /></Tabs.Trigger>
          <Tabs.Trigger value="list" className={triggerCls}>List <Count n={s.added.length} /></Tabs.Trigger>
        </Tabs.List>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5">
          <Tabs.Content value="criteria" className="animate-fade-in outline-none">
            {s.phase === 'start' ? <CriteriaStart s={s} /> : <CriteriaLive s={s} />}
          </Tabs.Content>

          <Tabs.Content value="favs" className="animate-fade-in outline-none">
            {favProducts.length === 0 ? (
              <EmptyBox icon={<Heart className="size-5" />} title="No favorites yet" body="Tap the heart on any desk to save it here for later." />
            ) : (
              <div className="flex flex-col gap-3">{favProducts.map((p) => <CompactCard key={p.id} product={p} ctx="favs" s={s} />)}</div>
            )}
          </Tabs.Content>

          <Tabs.Content value="list" className="animate-fade-in outline-none">
            {addedProducts.length === 0 ? (
              <EmptyBox icon={<ShoppingBag className="size-5" />} title="Your list is empty" body="Add a desk from the results and it will show up here." />
            ) : (
              <div className="flex flex-col gap-3">{addedProducts.map((p) => <CompactCard key={p.id} product={p} ctx="list" s={s} />)}</div>
            )}
          </Tabs.Content>
        </div>
      </Tabs.Root>
    </aside>
  );
}
