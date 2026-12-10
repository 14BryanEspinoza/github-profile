import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Badged from '@/components/badged/Badged';
import type { GitHubUser } from '@/models/user';

const user: GitHubUser = {
  login: 'octocat',
  avatarUrl: 'https://avatars.example/octocat.png',
  name: 'The Octocat',
  bio: null,
  location: 'San Francisco',
  followers: 42,
  following: 7,
  htmlUrl: 'https://github.com/octocat',
};

describe('Badged', () => {
  it('shows the avatar, followers, following and location', () => {
    render(<Badged userData={user} />);

    expect(
      screen.getByRole('img', { name: 'The Octocat avatar' }),
    ).toHaveAttribute('src', user.avatarUrl);
    expect(screen.getByText('Followers')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Following')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('San Francisco')).toBeInTheDocument();
  });

  it('falls back to the login and a placeholder location', () => {
    render(<Badged userData={{ ...user, name: null, location: null }} />);

    expect(
      screen.getByRole('img', { name: 'octocat avatar' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Not available')).toBeInTheDocument();
  });
});
