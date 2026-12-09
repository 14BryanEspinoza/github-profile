import { useId } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import hero from '@/assets/img/hero-image-github-profile.jpg';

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
    <header
      className="h-40 bg-cover bg-no-repeat p-6 text-white md:bg-center md:text-center"
      style={{ backgroundImage: `url(${hero})` }}
    >
      <form
        role="search"
        onSubmit={handleSubmit}
        className="md:flex md:justify-center"
      >
        <label htmlFor={inputId} className="sr-only">
          GitHub username
        </label>
        <input
          id={inputId}
          type="search"
          name="user"
          placeholder="Search a GitHub username…"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded bg-[#20293A] px-4 py-2 tracking-wider text-white outline-none md:w-1/2"
          value={searchText}
          onChange={handleChange}
        />
      </form>
    </header>
  );
};

export default Search;
