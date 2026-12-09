import { useCallback, useEffect, useState } from 'react';
import type { GitHubApiError } from '@/models/api';
import type { GitHubRepo } from '@/models/repos';
import type { GitHubUser } from '@/models/user';
import { fetchGitHubProfile } from '@/services/githubApi';

export type GitHubProfileStatus =
  'idle' | 'loading' | 'success' | 'not-found' | 'rate-limit' | 'error';

export interface GitHubProfileState {
  status: GitHubProfileStatus;
  user: GitHubUser | null;
  repos: GitHubRepo[];
  error: GitHubApiError | null;
}

export interface UseGitHubProfileResult extends GitHubProfileState {
  retry: () => void;
}

const IDLE_STATE: GitHubProfileState = {
  status: 'idle',
  user: null,
  repos: [],
  error: null,
};

interface StoredResult {
  key: string;
  user: GitHubUser | null;
  repos: GitHubRepo[];
  error: GitHubApiError | null;
}

const statusFromError = (error: GitHubApiError): GitHubProfileStatus => {
  if (error.kind === 'not-found') return 'not-found';
  if (error.kind === 'rate-limit') return 'rate-limit';

  return 'error';
};

export const useGitHubProfile = (username: string): UseGitHubProfileResult => {
  const trimmedUsername = username.trim();
  const [reloadKey, setReloadKey] = useState(0);
  const [stored, setStored] = useState<StoredResult | null>(null);
  const requestKey = `${trimmedUsername}#${reloadKey}`;

  useEffect(() => {
    if (!trimmedUsername) return;

    const controller = new AbortController();
    let active = true;

    fetchGitHubProfile(trimmedUsername, controller.signal)
      .then((result) => {
        if (!active) return;

        setStored(
          result.ok
            ? {
                key: requestKey,
                user: result.data.user,
                repos: result.data.repos,
                error: null,
              }
            : {
                key: requestKey,
                user: null,
                repos: [],
                error: result.error,
              },
        );
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;

        console.error('Unexpected GitHub request failure:', error);
        setStored({
          key: requestKey,
          user: null,
          repos: [],
          error: { kind: 'network' },
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [trimmedUsername, requestKey]);

  const retry = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  if (!trimmedUsername) {
    return { ...IDLE_STATE, retry };
  }

  if (stored === null || stored.key !== requestKey) {
    return {
      status: 'loading',
      user: stored?.user ?? null,
      repos: stored?.repos ?? [],
      error: null,
      retry,
    };
  }

  return {
    status: stored.error === null ? 'success' : statusFromError(stored.error),
    user: stored.user,
    repos: stored.repos,
    error: stored.error,
    retry,
  };
};
