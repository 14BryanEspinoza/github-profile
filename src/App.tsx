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
      return `No encontramos el usuario "${error.username}".`;
    case 'rate-limit':
      return error.resetAt === null
        ? 'GitHub limitó las consultas. Probá de nuevo en unos minutos.'
        : `GitHub limitó las consultas hasta las ${error.resetAt.toLocaleTimeString()}.`;
    case 'network':
      return 'No pudimos conectar con GitHub. Revisá tu conexión.';
    case 'invalid-response':
      return 'GitHub devolvió una respuesta inesperada.';
    case 'unexpected':
      return `GitHub respondió con un error (${error.status}).`;
  }
};

function App() {
  const [searchText, setSearchText] = useUsernameQuery();
  const debouncedUsername = useDebouncedValue(searchText, 400);
  const { status, user, repos, error, retry } =
    useGitHubProfile(debouncedUsername);
  const message = error === null ? null : describeError(error);

  return (
    <>
      <Search searchText={searchText} onChange={setSearchText} />

      {status === 'loading' && (
        <p role="status" className="px-6 py-4 text-white">
          Buscando…
        </p>
      )}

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
            className="rounded bg-[#111629] px-4 py-2"
          >
            Reintentar
          </button>
        </div>
      )}

      {status === 'success' && user !== null && (
        <>
          <Badged userData={user} />
          <Repos userData={user} reposData={repos} />
        </>
      )}
    </>
  );
}

export default App;
