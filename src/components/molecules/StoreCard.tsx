import type { MangaStore } from '../../types/store';
import { formatDistanceMiles } from '../../utils/distance';
import { sanitizeHttpUrl } from '../../utils/safeUrl';
import { Badge } from '../atoms/Badge';

interface StoreCardProps {
  store: MangaStore;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function StoreCard({ store, selected, onSelect }: StoreCardProps) {
  const distanceLabel =
    store.distanceMiles !== null && store.distanceMiles !== undefined
      ? formatDistanceMiles(store.distanceMiles)
      : null;
  const website = sanitizeHttpUrl(store.website);

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(store.id)}
        aria-current={selected ? 'true' : undefined}
        className={`w-full rounded-lg border px-3 py-3 text-left transition ${
          selected
            ? 'border-accent bg-paper-raised shadow-sm'
            : 'border-line bg-paper-raised/70 hover:border-ink-muted'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-ink">{store.name}</h3>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {distanceLabel ? (
              <span className="text-sm font-semibold text-accent" aria-label={`${distanceLabel} away`}>
                {distanceLabel}
              </span>
            ) : null}
            {store.shopType ? <Badge>{store.shopType}</Badge> : null}
          </div>
        </div>
        {store.address ? <p className="mt-1 text-sm text-ink-muted">{store.address}</p> : null}
        <p className="mt-2 text-xs text-ink-muted">
          <a
            href={store.osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-accent"
            onClick={(e) => e.stopPropagation()}
          >
            View on OpenStreetMap
          </a>
          {website ? (
            <>
              {' · '}
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-accent"
                onClick={(e) => e.stopPropagation()}
              >
                Website
              </a>
            </>
          ) : null}
        </p>
      </button>
    </li>
  );
}
