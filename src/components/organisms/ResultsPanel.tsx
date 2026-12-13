import type { MangaStore, SearchStatus } from '../../types/store';
import { Spinner } from '../atoms/Spinner';
import { Badge } from '../atoms/Badge';
import { EmptyState } from '../molecules/EmptyState';
import { StoreList } from './StoreList';

interface ResultsPanelProps {
  status: SearchStatus;
  stores: MangaStore[];
  displayName: string | null;
  fromCache: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ResultsPanel({
  status,
  stores,
  displayName,
  fromCache,
  selectedId,
  onSelect,
}: ResultsPanelProps) {
  if (status === 'idle') {
    return (
      <EmptyState
        title="Ready when you are"
        message="Enter a city or ZIP above."
      />
    );
  }

  if (status === 'loading') {
    return <Spinner label="Searching OpenStreetMap…" />;
  }

  if (status === 'empty') {
    return (
      <EmptyState
        title="No shops found"
        message="Try a broader city name, a nearby ZIP, or another neighborhood. OSM coverage varies by area."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-xl font-semibold text-ink">
          {stores.length} store{stores.length === 1 ? '' : 's'}
        </h2>
        {fromCache ? <Badge>Cached</Badge> : <Badge>Live</Badge>}
      </div>
      {displayName ? (
        <p className="text-sm text-ink-muted" aria-live="polite">
          Near {displayName}
        </p>
      ) : null}
      <StoreList stores={stores} selectedId={selectedId} onSelect={onSelect} />
    </div>
  );
}
