import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchGitHubProfile,
  fetchGitHubRepos,
  fetchGitHubUser,
} from '@/services/githubApi';

const jsonResponse = (body: unknown, init: ResponseInit = {}): Response =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

const USER_PAYLOAD = {
  login: 'octocat',
  avatar_url: 'https://avatars.example/octocat.png',
  name: 'The Octocat',
  bio: null,
  location: 'San Francisco',
  followers: 42,
  following: 7,
  html_url: 'https://github.com/octocat',
};

const repoPayload = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  name: 'alpha',
  description: null,
  html_url: 'https://github.com/octocat/alpha',
  updated_at: '2026-01-02T00:00:00Z',
  stargazers_count: 1,
  forks_count: 0,
  language: null,
  ...overrides,
});

const mockFetch = (implementation: (input: RequestInfo) => Response) => {
  const fetchMock = vi.fn((input: RequestInfo) => {
    return Promise.resolve(implementation(input));
  });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchGitHubUser', () => {
  it('maps the payload to the domain model', async () => {
    mockFetch(() => jsonResponse(USER_PAYLOAD));

    const result = await fetchGitHubUser('octocat');

    expect(result).toEqual({
      ok: true,
      data: {
        login: 'octocat',
        avatarUrl: 'https://avatars.example/octocat.png',
        name: 'The Octocat',
        bio: null,
        location: 'San Francisco',
        followers: 42,
        following: 7,
        htmlUrl: 'https://github.com/octocat',
      },
    });
  });

  it('encodes the username in the request path', async () => {
    const fetchMock = mockFetch(() => jsonResponse(USER_PAYLOAD));

    await fetchGitHubUser('user name');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/users/user%20name',
      expect.objectContaining({
        headers: { Accept: 'application/vnd.github+json' },
      }),
    );
  });

  it('reports a missing user with the searched username', async () => {
    mockFetch(() => jsonResponse({ message: 'Not Found' }, { status: 404 }));

    const result = await fetchGitHubUser('ghost');

    expect(result).toEqual({
      ok: false,
      error: { kind: 'not-found', username: 'ghost' },
    });
  });

  it('reports rate limiting with the reset date', async () => {
    mockFetch(
      () =>
        new Response('{}', {
          status: 403,
          headers: {
            'x-ratelimit-remaining': '0',
            'x-ratelimit-reset': '1767225600',
          },
        }),
    );

    const result = await fetchGitHubUser('octocat');

    expect(result.ok).toBe(false);

    if (result.ok) throw new Error('Expected a rate limit error');

    expect(result.error.kind).toBe('rate-limit');

    if (result.error.kind !== 'rate-limit') return;

    expect(result.error.resetAt?.getTime()).toBe(1767225600 * 1000);
  });

  it('treats a 429 without headers as rate limiting', async () => {
    mockFetch(() => new Response('{}', { status: 429 }));

    const result = await fetchGitHubUser('octocat');

    expect(result).toEqual({
      ok: false,
      error: { kind: 'rate-limit', resetAt: null },
    });
  });

  it('reports unexpected statuses', async () => {
    mockFetch(() => new Response('{}', { status: 500 }));

    const result = await fetchGitHubUser('octocat');

    expect(result).toEqual({
      ok: false,
      error: { kind: 'unexpected', status: 500 },
    });
  });

  it('reports network failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );

    const result = await fetchGitHubUser('octocat');

    expect(result).toEqual({ ok: false, error: { kind: 'network' } });
  });

  it('reports payloads that do not match the schema', async () => {
    mockFetch(() => jsonResponse({ login: 'octocat' }));

    const result = await fetchGitHubUser('octocat');

    expect(result).toEqual({
      ok: false,
      error: { kind: 'invalid-response' },
    });
  });

  it('rethrows aborts so callers can ignore them', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new DOMException('Aborted', 'AbortError'))),
    );

    await expect(fetchGitHubUser('octocat')).rejects.toThrow('Aborted');
  });
});

describe('fetchGitHubRepos', () => {
  it('sorts repositories by stars and then by name', async () => {
    mockFetch(() =>
      jsonResponse([
        repoPayload({ id: 1, name: 'beta', stargazers_count: 10 }),
        repoPayload({ id: 2, name: 'alpha', stargazers_count: 10 }),
        repoPayload({ id: 3, name: 'gamma', stargazers_count: 3 }),
      ]),
    );

    const result = await fetchGitHubRepos('octocat');

    expect(result.ok).toBe(true);

    if (!result.ok) return;

    expect(result.data.map((repo) => repo.name)).toEqual([
      'alpha',
      'beta',
      'gamma',
    ]);
  });

  it('requests up to one hundred repositories', async () => {
    const fetchMock = mockFetch(() => jsonResponse([]));

    await fetchGitHubRepos('octocat');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/users/octocat/repos?per_page=100',
      expect.anything(),
    );
  });
});

describe('fetchGitHubProfile', () => {
  it('returns the user and its repositories', async () => {
    mockFetch((input) => {
      const url = String(input);

      return url.endsWith('/repos?per_page=100')
        ? jsonResponse([repoPayload()])
        : jsonResponse(USER_PAYLOAD);
    });

    const result = await fetchGitHubProfile('octocat');

    expect(result.ok).toBe(true);

    if (!result.ok) return;

    expect(result.data.user.login).toBe('octocat');
    expect(result.data.repos).toHaveLength(1);
  });

  it('requests the user and repositories in parallel', async () => {
    const fetchMock = mockFetch((input) => {
      const url = String(input);

      return url.endsWith('/repos?per_page=100')
        ? jsonResponse([repoPayload()])
        : jsonResponse(USER_PAYLOAD);
    });

    const result = await fetchGitHubProfile('octocat');

    expect(result.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('returns the not-found error even when repositories also fail', async () => {
    const fetchMock = mockFetch(() =>
      jsonResponse({ message: 'Not Found' }, { status: 404 }),
    );

    const result = await fetchGitHubProfile('ghost');

    expect(result).toEqual({
      ok: false,
      error: { kind: 'not-found', username: 'ghost' },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reports an invalid repository payload', async () => {
    mockFetch((input) => {
      const url = String(input);

      return url.endsWith('/repos?per_page=100')
        ? jsonResponse([{ id: 'not-a-number' }])
        : jsonResponse(USER_PAYLOAD);
    });

    const result = await fetchGitHubProfile('octocat');

    expect(result).toEqual({
      ok: false,
      error: { kind: 'invalid-response' },
    });
  });
});
