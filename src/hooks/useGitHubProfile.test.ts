import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useGitHubProfile } from '@/hooks/useGitHubProfile';
import type { GitHubResult } from '@/models/api';
import type { GitHubProfile } from '@/services/githubApi';
import { fetchGitHubProfile } from '@/services/githubApi';

vi.mock('@/services/githubApi', () => ({
  fetchGitHubProfile: vi.fn(),
}));

const mockedFetchProfile = vi.mocked(fetchGitHubProfile);

const profile: GitHubProfile = {
  user: {
    login: 'octocat',
    avatarUrl: 'https://avatars.example/octocat.png',
    name: 'The Octocat',
    bio: null,
    location: 'San Francisco',
    followers: 42,
    following: 7,
    htmlUrl: 'https://github.com/octocat',
  },
  repos: [
    {
      id: 1,
      name: 'alpha',
      description: null,
      htmlUrl: 'https://github.com/octocat/alpha',
      updatedAt: '2026-01-02T00:00:00Z',
      stargazersCount: 1,
      forksCount: 0,
      language: null,
    },
  ],
};

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('useGitHubProfile', () => {
  it('stays idle for an empty username and never requests', () => {
    const { result } = renderHook(() => useGitHubProfile('   '));

    expect(result.current.status).toBe('idle');
    expect(result.current.user).toBeNull();
    expect(mockedFetchProfile).not.toHaveBeenCalled();
  });

  it('exposes the profile on success', async () => {
    mockedFetchProfile.mockResolvedValue({ ok: true, data: profile });

    const { result } = renderHook(() => useGitHubProfile('octocat'));

    expect(result.current.status).toBe('loading');

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.user).toEqual(profile.user);
    expect(result.current.repos).toEqual(profile.repos);
    expect(result.current.error).toBeNull();
    expect(mockedFetchProfile).toHaveBeenCalledWith(
      'octocat',
      expect.any(AbortSignal),
    );
  });

  it('maps a missing user to the not-found status', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'not-found', username: 'ghost' },
    });

    const { result } = renderHook(() => useGitHubProfile('ghost'));

    await waitFor(() => {
      expect(result.current.status).toBe('not-found');
    });

    expect(result.current.error).toEqual({
      kind: 'not-found',
      username: 'ghost',
    });
  });

  it('maps rate limiting to its own status', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'rate-limit', resetAt: new Date('2026-01-01T00:00:00Z') },
    });

    const { result } = renderHook(() => useGitHubProfile('octocat'));

    await waitFor(() => {
      expect(result.current.status).toBe('rate-limit');
    });
  });

  it('maps other failures to the generic error status', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'unexpected', status: 500 },
    });

    const { result } = renderHook(() => useGitHubProfile('octocat'));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
  });

  it('ignores a response that arrives after the username changed', async () => {
    const slow = deferred<GitHubResult<GitHubProfile>>();
    const fast = deferred<GitHubResult<GitHubProfile>>();

    mockedFetchProfile.mockImplementation((username) =>
      username === 'slow-user' ? slow.promise : fast.promise,
    );

    const { result, rerender } = renderHook(
      ({ username }) => useGitHubProfile(username),
      { initialProps: { username: 'slow-user' } },
    );

    rerender({ username: 'fast-user' });

    await act(async () => {
      fast.resolve({ ok: true, data: profile });
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    await act(async () => {
      slow.resolve({
        ok: true,
        data: {
          ...profile,
          user: { ...profile.user, login: 'slow-user' },
        },
      });
    });

    expect(result.current.user?.login).toBe('octocat');
  });

  it('aborts the request in flight when unmounted', () => {
    mockedFetchProfile.mockImplementation(
      () => deferred<GitHubResult<GitHubProfile>>().promise,
    );

    const { unmount } = renderHook(() => useGitHubProfile('octocat'));
    const signal = mockedFetchProfile.mock.calls[0]?.[1];

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('retries the request on demand', async () => {
    mockedFetchProfile
      .mockResolvedValueOnce({
        ok: false,
        error: { kind: 'network' },
      })
      .mockResolvedValueOnce({ ok: true, data: profile });

    const { result } = renderHook(() => useGitHubProfile('octocat'));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(mockedFetchProfile).toHaveBeenCalledTimes(2);
  });
});
