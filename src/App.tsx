import { TriangleAlert } from 'lucide-react';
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
  <div role="status" className="pt-2">
    <span className="sr-only">Loading profile…</span>
    <div aria-hidden="true" className="animate-pulse space-y-4">
      <div className="flex items-end justify-between gap-6">
        <div className="h-24 w-24 rounded-2xl bg-surface-muted md:h-28 md:w-28" />
        <div className="hidden h-20 w-72 rounded-2xl bg-surface-muted sm:block" />
      </div>
      <div className="h-8 w-48 rounded-lg bg-surface-muted" />
      <div className="h-4 w-full max-w-md rounded bg-surface-muted" />
      <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-surface-muted" />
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

      <main className="relative mx-auto -mt-12 min-h-[60vh] w-full max-w-6xl px-4 pb-16 md:px-8">
        {status === 'idle' && (
          <p className="rounded-2xl border border-white/10 bg-surface-muted/60 px-6 py-12 text-center text-gray-300">
            Search a GitHub username to see their profile.
          </p>
        )}

        {status === 'loading' && <ProfileSkeleton />}

        {status === 'not-found' && (
          <p
            role="status"
            className="rounded-2xl border border-white/10 bg-surface-muted/60 px-6 py-12 text-center text-white"
          >
            {message}
          </p>
        )}

        {(status === 'rate-limit' || status === 'error') && (
          <div
            role="alert"
            className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-surface-muted/60 px-6 py-10 text-center text-white sm:flex-row sm:text-left"
          >
            <TriangleAlert
              aria-hidden="true"
              className="h-6 w-6 shrink-0 text-amber-400"
            />
            <p className="flex-1">{message}</p>
            <button
              type="button"
              onClick={retry}
              className="rounded-lg bg-white px-4 py-2 font-medium text-surface transition hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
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
