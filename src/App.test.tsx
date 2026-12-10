import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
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

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('App', () => {
  it('renders the profile returned by the service', async () => {
    mockedFetchProfile.mockResolvedValue({ ok: true, data: profile });

    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 2, name: 'The Octocat' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /alpha/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'GitHub Profile' }),
    ).toBeInTheDocument();
  });

  it('announces a skeleton while the request is in flight', async () => {
    let resolveRequest!: (value: GitHubResult<GitHubProfile>) => void;

    mockedFetchProfile.mockReturnValue(
      new Promise<GitHubResult<GitHubProfile>>((resolve) => {
        resolveRequest = resolve;
      }),
    );

    render(<App />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading profile…');

    await act(async () => {
      resolveRequest({ ok: true, data: profile });
    });

    expect(
      await screen.findByRole('heading', { level: 2, name: 'The Octocat' }),
    ).toBeInTheDocument();
  });

  it('shows a not-found message for a missing user', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'not-found', username: '14BryanEspinoza' },
    });

    render(<App />);

    expect(
      await screen.findByText(/could not find the user/i),
    ).toBeInTheDocument();
  });

  it('shows a network message when GitHub is unreachable', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'network' },
    });

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not reach github/i,
    );
  });

  it('shows a message for an unexpected payload', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'invalid-response' },
    });

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /unexpected response/i,
    );
  });

  it('shows the status code for an unexpected error', async () => {
    mockedFetchProfile.mockResolvedValue({
      ok: false,
      error: { kind: 'unexpected', status: 502 },
    });

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /error \(502\)/i,
    );
  });

  it('retries after a rate-limit error', async () => {
    mockedFetchProfile
      .mockResolvedValueOnce({
        ok: false,
        error: { kind: 'rate-limit', resetAt: null },
      })
      .mockResolvedValueOnce({ ok: true, data: profile });

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /limited the requests/i,
    );

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(
      await screen.findByRole('heading', { level: 2, name: 'The Octocat' }),
    ).toBeInTheDocument();
    expect(mockedFetchProfile).toHaveBeenCalledTimes(2);
  });
});
