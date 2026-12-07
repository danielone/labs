import { Avatar, Badge, cn } from './ui';

const ITEMS: [string, number | null][] = [
  ['Standing desks', null],
  ['Ergonomic chairs', 18],
  ['Monitor arms', 11],
  ['Desk lamps', 15],
  ['Cable management', 8],
];

export function Sidebar({ standingCount, onReset }: { standingCount: number; onReset: () => void }) {
  return (
    <aside className="flex w-[280px] shrink-0 flex-col border-r border-gray-200 bg-white px-4 pb-4 pt-6">
      <button
        type="button"
        onClick={onReset}
        title="Start over"
        aria-label="Shoppy — start over"
        className="flex items-end gap-0.5 self-start rounded-lg py-1 pl-3 pr-2 outline-none transition-opacity hover:opacity-70 active:opacity-50 focus-visible:ring-4 focus-visible:ring-brand-100"
      >
        <span className="text-display-xs font-semibold tracking-[-0.01em] text-brand-900">Shoppy</span>
        <span className="mb-[7px] size-2 rounded-full bg-brand-600" aria-hidden />
      </button>

      <nav className="mt-8" aria-label="Products">
        <div className="px-3 pb-1 pt-2 text-sm font-semibold text-gray-900">Products</div>
        <ul className="flex flex-col gap-1">
          {ITEMS.map(([label, count], i) => {
            const n = count ?? standingCount;
            const active = i === 0;
            return (
              <li key={label}>
                <button
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-4 focus-visible:ring-gray-100',
                    active ? 'bg-gray-50 font-semibold text-gray-900' : 'font-medium text-gray-700 hover:bg-gray-50',
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  <span>{label}</span>
                  <span key={n} className="animate-fade-in text-xs font-medium text-gray-700">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-gray-200 px-2 pt-4">
        <Avatar initials="DS" />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-gray-900">Daniel Schwartz</div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-xs text-gray-600">Free Account</span>
            <button className="rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand-100">
              <Badge tone="brand" className="transition-colors hover:bg-brand-100">Upgrade</Badge>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
