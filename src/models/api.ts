export type GitHubApiError =
  | { kind: 'not-found'; username: string }
  | { kind: 'rate-limit'; resetAt: Date | null }
  | { kind: 'network' }
  | { kind: 'invalid-response' }
  | { kind: 'unexpected'; status: number };

export type GitHubResult<T> =
  { ok: true; data: T } | { ok: false; error: GitHubApiError };
