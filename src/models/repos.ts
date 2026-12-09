export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  updatedAt: string;
  stargazersCount: number;
  forksCount: number;
  language: string | null;
}
