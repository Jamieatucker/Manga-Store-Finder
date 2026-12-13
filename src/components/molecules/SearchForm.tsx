import { useState, type FormEvent } from 'react';
import { Button } from '../atoms/Button';

interface SearchFormProps {
  onSearch: (query: string) => void;
  loading: boolean;
  initialQuery?: string;
}

export function SearchForm({ onSearch, loading, initialQuery = '' }: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery);
  const inputId = 'location-query';
  const hintId = `${inputId}-hint`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(query);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-1.5" aria-label="Search for manga stores">
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        City + State, or ZIP Code
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <input
          id={inputId}
          name="location"
          type="text"
          autoComplete="address-level2"
          placeholder='e.g. Columbus, Ohio or 43215'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          required
          aria-describedby={hintId}
          className="w-full flex-1 rounded-md border border-line bg-paper-raised px-3 py-2.5 text-ink shadow-sm placeholder:text-ink-muted"
        />
        <Button
          type="submit"
          disabled={loading || !query.trim()}
          className="h-auto shrink-0 sm:min-w-28 sm:self-stretch"
        >
          {loading ? 'Searching…' : 'Find stores'}
        </Button>
      </div>
      <p id={hintId} className="text-xs text-ink-muted">
        United States only. Prefer &quot;City, State&quot; when names collide (e.g. Columbus, OH vs Columbus, GA).
      </p>
    </form>
  );
}
