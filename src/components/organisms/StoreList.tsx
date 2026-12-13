import type { MangaStore } from '../../types/store';
import { StoreCard } from '../molecules/StoreCard';

interface StoreListProps {
  stores: MangaStore[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function StoreList({ stores, selectedId, onSelect }: StoreListProps) {
  return (
    <nav aria-label="Store results">
      <ul className="flex flex-col gap-2">
        {stores.map((store) => (
          <StoreCard
            key={store.id}
            store={store}
            selected={store.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </nav>
  );
}
