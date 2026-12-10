import type { GitHubRepo } from '@/models/repos';
import type { GitHubUser } from '@/models/user';

interface Props {
  userData: GitHubUser;
  reposData: GitHubRepo[];
}

const Repos = ({ userData, reposData }: Props) => {
  const displayName = userData.name ?? userData.login;

  return (
    <section
      aria-labelledby="profile-name"
      className="bg-surface px-6 py-2 text-white"
    >
      <h2 id="profile-name" className="text-2xl font-black">
        {displayName}
      </h2>
      <p className="my-2 w-1/2 text-lg text-balance">
        {userData.bio ?? 'This profile has no bio.'}
      </p>
      {reposData.length === 0 ? (
        <p className="mt-4 text-gray-300">
          This user has no public repositories.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 lg:grid-cols-3 lg:gap-6">
          {reposData.map((repo) => (
            <a
              key={repo.id}
              href={repo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 block rounded-lg bg-gradient-to-l from-card to-surface-muted p-4 text-left transition-all duration-200 hover:from-card-hover hover:to-surface-hover"
            >
              <h3 className="text-xl font-normal">{repo.name}</h3>
              <p className="mt-2 text-sm text-gray-300">
                {repo.description ?? 'No description provided.'}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex gap-4 text-xs text-gray-400">
                  <span>
                    <span aria-hidden="true">⭐ {repo.stargazersCount}</span>
                    <span className="sr-only">
                      {repo.stargazersCount} stars
                    </span>
                  </span>
                  <span>
                    <span aria-hidden="true">🍴 {repo.forksCount}</span>
                    <span className="sr-only">{repo.forksCount} forks</span>
                  </span>
                  {repo.language !== null && (
                    <span>
                      <span aria-hidden="true">📝 {repo.language}</span>
                      <span className="sr-only">
                        Written in {repo.language}
                      </span>
                    </span>
                  )}
                </div>
                <time
                  dateTime={repo.updatedAt}
                  className="text-xs text-gray-400"
                >
                  {new Date(repo.updatedAt).toLocaleDateString('en')}
                </time>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export default Repos;
