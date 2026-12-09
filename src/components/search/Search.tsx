// Import For Assets Img
import hero from '../../assets/img/hero-image-github-profile.jpg';

// Props
interface Props {
  searchText: string;
  onChange: (value: string) => void;
}

// Function For Search Component
const Search = ({ searchText, onChange }: Props) => {
  // HandleChange For Input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div
      className="h-40 bg-cover bg-no-repeat p-6 text-white md:bg-center md:text-center"
      style={{ backgroundImage: `url(${hero})` }}
    >
      <input
        type="text"
        className="w-full rounded bg-[#20293A] px-4 py-2 tracking-wider text-white outline-none md:w-1/2"
        value={searchText}
        onChange={handleChange}
      />
    </div>
  );
};

// Export For Search Component
export default Search;
