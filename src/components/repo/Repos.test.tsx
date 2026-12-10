import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Repos from '@/components/repo/Repos';
import type { GitHubRepo } from '@/models/repos';
import type { GitHubUser } from '@/models/user';

const user: GitHubUser = {
  login: 'octocat',
  avatarUrl: 'https://avatars.example/octocat.png',
  name: 'The Octocat',
  bio: 'A friendly octopus.',
  location: 'San Francisco',
  followers: 42,
  following: 7,
  htmlUrl: 'https://github.com/octocat',
};

const repo: GitHubRepo = {
  id: 1,
  name: 'alpha',
  description: 'First repo',
  htmlUrl: 'https://github.com/octocat/alpha',
  updatedAt: '2026-01-02T00:00:00Z',
  stargazersCount: 12,
  forksCount: 3,
  language: 'TypeScript',
};

describe('Repos', () => {
  it('renders the profile name and bio', () => {
    render(<Repos userData={user} reposData={[repo]} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'The Octocat' }),
    ).toBeInTheDocument();
    expect(screen.getByText('A friendly octopus.')).toBeInTheDocument();
  });

  it('links each repository to GitHub in a new tab', () => {
    render(<Repos userData={user} reposData={[repo]} />);

    const link = screen.getByRole('link', { name: /alpha/i });

    expect(link).toHaveAttribute('href', repo.htmlUrl);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });

  it('exposes stars, forks and language to assistive technology', () => {
    render(<Repos userData={user} reposData={[repo]} />);

    expect(screen.getByText('12 stars')).toBeInTheDocument();
    expect(screen.getByText('3 forks')).toBeInTheDocument();
    expect(screen.getByText('Written in TypeScript')).toBeInTheDocument();
  });

  it('shows an empty state when there are no public repositories', () => {
    render(<Repos userData={user} reposData={[]} />);

    expect(
      screen.getByText('This user has no public repositories.'),
    ).toBeInTheDocument();
  });

  it('falls back when there is no bio, description or language', () => {
    render(
      <Repos
        userData={{ ...user, bio: null }}
        reposData={[{ ...repo, description: null, language: null }]}
      />,
    );

    expect(screen.getByText('This profile has no bio.')).toBeInTheDocument();
    expect(screen.getByText('No description provided.')).toBeInTheDocument();
    expect(screen.queryByText(/Written in/)).not.toBeInTheDocument();
  });
});
