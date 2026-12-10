import { useId } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Search as SearchIcon } from 'lucide-react';

interface Props {
  searchText: string;
  onChange: (value: string) => void;
}

const Search = ({ searchText, onChange }: Props) => {
  const inputId = useId();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <header className="relative h-48 w-full overflow-hidden text-white md:h-56">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/hero-image-github-profile.jpg)' }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-surface-muted/70 via-surface-muted/70 to-surface"
      />
      <div className="relative mx-auto flex h-full max-w-6xl items-center px-4 md:px-8">
        <form role="search" onSubmit={handleSubmit} className="w-full">
          <label htmlFor={inputId} className="sr-only">
            GitHub username
          </label>
          <div className="relative mx-auto w-full max-w-xl">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-white/50"
            />
            <input
              id={inputId}
              type="search"
              name="user"
              placeholder="Search a GitHub username…"
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-xl border border-white/10 bg-surface/80 pr-4 pl-12 tracking-wide text-white shadow-lg backdrop-blur transition placeholder:text-white/50 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none md:h-14 md:text-lg"
              value={searchText}
              onChange={handleChange}
            />
          </div>
        </form>
      </div>
    </header>
  );
};

export default Search;
