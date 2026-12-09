// Import For Models
import type { GitHubUser } from '../../models/user';

// Props
interface Props {
  userData: GitHubUser | undefined;
}

// Function For Badged Component
const Badged = ({ userData }: Props) => {
  return (
    <div className="bg-[#20293A] p-6 text-white md:flex md:items-start md:justify-between md:px-12 md:pb-0">
      <div className="relative top-[-60px] left-0 h-20 w-20 overflow-hidden rounded-md bg-[#20293A] p-2 md:h-24 md:w-24">
        <img
          className="h-full w-full rounded-sm object-cover"
          src={userData?.avatar_url}
          alt={userData?.name}
        />
      </div>
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <div className="flex w-fit gap-2 rounded-sm bg-[#111629] px-4 py-2">
          <h2>Followers |</h2>
          <p> {userData?.followers}</p>
        </div>
        <div className="flex w-fit gap-2 rounded-sm bg-[#111629] px-4 py-2">
          <h2>Following |</h2>
          <p> {userData?.following}</p>
        </div>
        <div className="flex w-fit gap-2 rounded-sm bg-[#111629] px-4 py-2">
          <h2>Location |</h2>
          <p> {userData?.location}</p>
        </div>
      </div>
    </div>
  );
};

// Export For Badged Component
export default Badged;
