import { Code, GitFork, Star } from 'lucide-react';
import type { GitHubRepo } from '@/models/repos';
import type { GitHubUser } from '@/models/user';

interface Props {
  userData: GitHubUser;
  reposData: GitHubRepo[];
}

const Repos = ({ userData, reposData }: Props) => {
  const displayName = userData.name ?? userData.login;

  return (
    <section aria-labelledby="profile-name" className="mt-10">
      <h2 id="profile-name" className="text-3xl font-black tracking-tight">
        {displayName}
      </h2>
      <p className="mt-2 max-w-2xl text-gray-300">
        {userData.bio ?? 'This profile has no bio.'}
      </p>
      {reposData.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-white/10 bg-surface-muted/60 px-6 py-10 text-center text-gray-300">
          This user has no public repositories.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reposData.map((repo) => (
            <a
              key={repo.id}
              href={repo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-card to-surface-muted p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:from-card-hover hover:to-surface-hover focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
            >
              <h3 className="text-lg font-semibold">{repo.name}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-gray-300">
                {repo.description ?? 'No description provided.'}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-gray-400">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Star aria-hidden="true" className="h-3.5 w-3.5" />
                    <span aria-hidden="true">{repo.stargazersCount}</span>
                    <span className="sr-only">
                      {repo.stargazersCount} stars
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork aria-hidden="true" className="h-3.5 w-3.5" />
                    <span aria-hidden="true">{repo.forksCount}</span>
                    <span className="sr-only">{repo.forksCount} forks</span>
                  </span>
                  {repo.language !== null && (
                    <span className="inline-flex items-center gap-1">
                      <Code aria-hidden="true" className="h-3.5 w-3.5" />
                      <span aria-hidden="true">{repo.language}</span>
                      <span className="sr-only">
                        Written in {repo.language}
                      </span>
                    </span>
                  )}
                </div>
                <time
                  dateTime={repo.updatedAt}
                  className="shrink-0 text-gray-400"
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
