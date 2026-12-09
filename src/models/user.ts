export interface GitHubUser {
  login: string;
  avatarUrl: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  followers: number;
  following: number;
  htmlUrl: string;
}
