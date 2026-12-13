export function Header() {
  return (
    <header className="border-b border-line/80 bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="Manga Store Finder logo: an open book with the Japanese flag on its pages"
          width={96}
          height={96}
          className="h-20 w-20 rounded-xl bg-paper/10 object-cover shadow-sm sm:h-24 sm:w-24"
        />
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/70">Local shelves</p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Manga Store Finder</h1>
          <p className="max-w-2xl text-sm text-paper/85 sm:text-base">
            Find nearby book and comic stores that sell manga in the United States.
          </p>
        </div>
      </div>
    </header>
  );
}
