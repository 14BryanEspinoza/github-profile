import type { GitHubApiError, GitHubResult } from '@/models/api';
import type { GitHubRepo } from '@/models/repos';
import {
  githubReposPayloadSchema,
  githubUserPayloadSchema,
} from '@/models/schema';
import type { GitHubRepoPayload, GitHubUserPayload } from '@/models/schema';
import type { GitHubUser } from '@/models/user';

const API_BASE = 'https://api.github.com';

const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError';

const rateLimitError = (response: Response): GitHubApiError => {
  const header = response.headers.get('x-ratelimit-reset');
  const seconds = header === null ? Number.NaN : Number(header);

  return {
    kind: 'rate-limit',
    resetAt: Number.isFinite(seconds) ? new Date(seconds * 1000) : null,
  };
};

const isRateLimited = (response: Response): boolean =>
  response.status === 429 ||
  (response.status === 403 &&
    response.headers.get('x-ratelimit-remaining') === '0');

const requestJson = async (
  path: string,
  username: string,
  signal?: AbortSignal,
): Promise<GitHubResult<unknown>> => {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;

    return { ok: false, error: { kind: 'network' } };
  }

  if (!response.ok) {
    if (response.status === 404) {
      return { ok: false, error: { kind: 'not-found', username } };
    }

    if (isRateLimited(response)) {
      return { ok: false, error: rateLimitError(response) };
    }

    return {
      ok: false,
      error: { kind: 'unexpected', status: response.status },
    };
  }

  try {
    return { ok: true, data: await response.json() };
  } catch {
    return { ok: false, error: { kind: 'invalid-response' } };
  }
};

const toUser = (payload: GitHubUserPayload): GitHubUser => ({
  login: payload.login,
  avatarUrl: payload.avatar_url,
  name: payload.name,
  bio: payload.bio,
  location: payload.location,
  followers: payload.followers,
  following: payload.following,
  htmlUrl: payload.html_url,
});

const toRepo = (payload: GitHubRepoPayload): GitHubRepo => ({
  id: payload.id,
  name: payload.name,
  description: payload.description,
  htmlUrl: payload.html_url,
  updatedAt: payload.updated_at,
  stargazersCount: payload.stargazers_count,
  forksCount: payload.forks_count,
  language: payload.language,
});

const sortRepos = (repos: readonly GitHubRepo[]): GitHubRepo[] =>
  [...repos].sort(
    (left, right) =>
      right.stargazersCount - left.stargazersCount ||
      left.name.localeCompare(right.name),
  );

export const fetchGitHubUser = async (
  username: string,
  signal?: AbortSignal,
): Promise<GitHubResult<GitHubUser>> => {
  const result = await requestJson(
    `/users/${encodeURIComponent(username)}`,
    username,
    signal,
  );

  if (!result.ok) return result;

  const parsed = githubUserPayloadSchema.safeParse(result.data);

  if (!parsed.success) {
    return { ok: false, error: { kind: 'invalid-response' } };
  }

  return { ok: true, data: toUser(parsed.data) };
};

export const fetchGitHubRepos = async (
  username: string,
  signal?: AbortSignal,
): Promise<GitHubResult<GitHubRepo[]>> => {
  const result = await requestJson(
    `/users/${encodeURIComponent(username)}/repos?per_page=100`,
    username,
    signal,
  );

  if (!result.ok) return result;

  const parsed = githubReposPayloadSchema.safeParse(result.data);

  if (!parsed.success) {
    return { ok: false, error: { kind: 'invalid-response' } };
  }

  return { ok: true, data: sortRepos(parsed.data.map(toRepo)) };
};

export interface GitHubProfile {
  user: GitHubUser;
  repos: GitHubRepo[];
}

export const fetchGitHubProfile = async (
  username: string,
  signal?: AbortSignal,
): Promise<GitHubResult<GitHubProfile>> => {
  const [user, repos] = await Promise.all([
    fetchGitHubUser(username, signal),
    fetchGitHubRepos(username, signal),
  ]);

  if (!user.ok) return user;

  if (!repos.ok) return repos;

  return { ok: true, data: { user: user.data, repos: repos.data } };
};
