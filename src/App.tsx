import Badged from '@/components/badged/Badged';
import Repos from '@/components/repo/Repos';
import Search from '@/components/search/Search';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useGitHubProfile } from '@/hooks/useGitHubProfile';
import { useUsernameQuery } from '@/hooks/useUsernameQuery';
import type { GitHubApiError } from '@/models/api';

const describeError = (error: GitHubApiError): string => {
  switch (error.kind) {
    case 'not-found':
      return `We could not find the user "${error.username}".`;
    case 'rate-limit':
      return error.resetAt === null
        ? 'GitHub limited the requests. Try again in a few minutes.'
        : `GitHub limited the requests until ${error.resetAt.toLocaleTimeString('en')}.`;
    case 'network':
      return 'We could not reach GitHub. Check your connection.';
    case 'invalid-response':
      return 'GitHub returned an unexpected response.';
    case 'unexpected':
      return `GitHub responded with an error (${error.status}).`;
  }
};

const ProfileSkeleton = () => (
  <div role="status" className="px-6 py-4">
    <span className="sr-only">Loading profile…</span>
    <div aria-hidden="true" className="animate-pulse space-y-3">
      <div className="h-6 w-40 rounded bg-surface-muted" />
      <div className="h-4 w-64 rounded bg-surface-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-28 rounded-lg bg-surface-muted" />
        ))}
      </div>
    </div>
  </div>
);

function App() {
  const [searchText, setSearchText] = useUsernameQuery();
  const debouncedUsername = useDebouncedValue(searchText, 400);
  const { status, user, repos, error, retry } =
    useGitHubProfile(debouncedUsername);
  const message = error === null ? null : describeError(error);

  return (
    <>
      <h1 className="sr-only">GitHub Profile</h1>
      <Search searchText={searchText} onChange={setSearchText} />

      <main className="min-h-[calc(100vh-10rem)] bg-surface">
        {status === 'idle' && (
          <p className="px-6 py-4 text-gray-300">
            Search a GitHub username to see their profile.
          </p>
        )}

        {status === 'loading' && <ProfileSkeleton />}

        {status === 'not-found' && (
          <p role="status" className="px-6 py-4 text-white">
            {message}
          </p>
        )}

        {(status === 'rate-limit' || status === 'error') && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-4 px-6 py-4 text-white"
          >
            <p>{message}</p>
            <button
              type="button"
              onClick={retry}
              className="rounded bg-surface-muted px-4 py-2"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'success' && user !== null && (
          <>
            <Badged userData={user} />
            <Repos userData={user} reposData={repos} />
          </>
        )}
      </main>
    </>
  );
}

export default App;
