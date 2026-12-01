/**
 * linkedin.ts — where the "Latest on LinkedIn" cards point.
 *
 * LinkedIn has no free public feed for personal posts, so the project cards and
 * their post text come from the GitHub repos (see scripts/sync-feed.mjs and each
 * project's LinkedIn_post.md). This file only maps a project to the URL of its
 * actual LinkedIn post. Anything not listed links to your LinkedIn activity page.
 *
 * To link a post directly: open it on LinkedIn, ••• → Copy link to post, then add
 *   'finance/credit-default': 'https://www.linkedin.com/posts/…',
 * (the key is `repo/folder`, lower-case — the `id` field in src/data/feed.json).
 */
export const LINKEDIN_PROFILE = 'https://www.linkedin.com/in/awadhi-shemliwa/';
export const LINKEDIN_ACTIVITY = 'https://www.linkedin.com/in/awadhi-shemliwa/recent-activity/all/';

export const linkedinPosts: Record<string, string> = {};

export const linkedinUrlFor = (id: string) => linkedinPosts[id] ?? LINKEDIN_ACTIVITY;
