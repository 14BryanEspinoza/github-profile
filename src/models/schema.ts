import { z } from 'zod';

export const githubUserPayloadSchema = z.object({
  login: z.string(),
  avatar_url: z.string(),
  name: z.string().nullable(),
  bio: z.string().nullable(),
  location: z.string().nullable(),
  followers: z.number().int().nonnegative(),
  following: z.number().int().nonnegative(),
  html_url: z.string(),
});

export const githubRepoPayloadSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  html_url: z.string(),
  updated_at: z.string(),
  stargazers_count: z.number().int().nonnegative(),
  forks_count: z.number().int().nonnegative(),
  language: z.string().nullable(),
});

export const githubReposPayloadSchema = z.array(githubRepoPayloadSchema);

export type GitHubUserPayload = z.infer<typeof githubUserPayloadSchema>;
export type GitHubRepoPayload = z.infer<typeof githubRepoPayloadSchema>;
