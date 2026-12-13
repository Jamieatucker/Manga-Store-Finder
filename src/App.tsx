import { useCallback, useRef, useState } from 'react';
import { Header } from './components/organisms/Header';
import { MapView } from './components/organisms/MapView';
import { ResultsPanel } from './components/organisms/ResultsPanel';
import { SearchForm } from './components/molecules/SearchForm';
import { ErrorAlert } from './components/molecules/ErrorAlert';
import { useDebouncedCallback } from './hooks/useDebouncedCallback';
import { searchMangaStores } from './services/searchService';
import type { GeoBounds, MangaStore, SearchStatus } from './types/store';

const SEARCH_DEBOUNCE_MS = 400;

export default function App() {
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [stores, setStores] = useState<MangaStore[]>([]);
  const [bbox, setBbox] = useState<GeoBounds | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const searchGeneration = useRef(0);

  const runSearch = useCallback(async (query: string) => {
    const generation = ++searchGeneration.current;
    try {
      const result = await searchMangaStores(query);
      if (generation !== searchGeneration.current) return;
      setStores(result.stores);
      setBbox(result.bbox);
      setDisplayName(result.displayName);
      setFromCache(result.fromCache);
      setStatus(result.stores.length === 0 ? 'empty' : 'success');
      setSelectedId(result.stores.length > 0 ? result.stores[0].id : null);
    } catch (err) {
      if (generation !== searchGeneration.current) return;
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(message);
      setStatus('error');
      setStores([]);
    }
  }, []);

  const debouncedSearch = useDebouncedCallback(runSearch, SEARCH_DEBOUNCE_MS);

  const handleSearch = useCallback(
    (query: string) => {
      setStatus('loading');
      setError(null);
      setSelectedId(null);
      debouncedSearch(query);
    },
    [debouncedSearch],
  );

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <section
          aria-label="Search"
          className="sticky top-0 z-10 -mx-4 mb-6 border-b border-line/70 bg-paper/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none"
        >
          <SearchForm onSearch={handleSearch} loading={status === 'loading'} />
          {error ? (
            <div className="mt-3">
              <ErrorAlert message={error} />
            </div>
          ) : null}
        </section>

        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <section aria-label="Results" className="order-2 lg:order-1">
            <ResultsPanel
              status={status === 'error' ? 'idle' : status}
              stores={stores}
              displayName={displayName}
              fromCache={fromCache}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </section>
          <section className="order-1 lg:order-2 lg:sticky lg:top-4 lg:h-[calc(100vh-6rem)]">
            <MapView
              stores={stores}
              bbox={bbox}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </section>
        </div>

        <footer className="mt-10 border-t border-line pt-4 text-xs text-ink-muted">
          <p>
            Map data ©{' '}
            <a
              className="underline underline-offset-2 hover:text-accent"
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
            >
              OpenStreetMap
            </a>{' '}
            contributors. Store presence is inferred from OSM tags and may not guarantee manga inventory.
          </p>
        </footer>
      </main>
    </div>
  );
}
