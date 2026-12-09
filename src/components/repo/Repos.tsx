import type { GitHubRepo } from '@/models/repos';
import type { GitHubUser } from '@/models/user';

interface Props {
  userData: GitHubUser;
  reposData: GitHubRepo[];
}

const Repos = ({ userData, reposData }: Props) => {
  const displayName = userData.name ?? userData.login;

  return (
    <div className="bg-[#20293A] px-6 py-2 text-white">
      <h1 className="text-2xl font-black">{displayName}</h1>
      <p className="my-2 w-1/2 text-lg text-balance">
        {userData.bio ?? 'Sin biografía'}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 lg:grid-cols-3 lg:gap-6">
        {reposData.map((repo) => (
          <button
            key={repo.id}
            onClick={() => window.open(repo.htmlUrl, '_blank')}
            className="mt-4 rounded-lg bg-gradient-to-l from-[#1C1B45] to-[#111629] p-4 text-left transition-all duration-200 hover:from-[#1E1D47] hover:to-[#13172B]"
          >
            <h2 className="text-xl font-normal">{repo.name}</h2>
            <p className="mt-2 text-sm text-gray-300">
              {repo.description ?? 'No description available'}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex gap-4 text-xs text-gray-400">
                <span>⭐ {repo.stargazersCount}</span>
                <span>🍴 {repo.forksCount}</span>
                {repo.language !== null && <span>📝 {repo.language}</span>}
              </div>
              <span className="text-xs text-gray-500">
                {new Date(repo.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Repos;
