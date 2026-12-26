import { defineConfig } from 'astro/config';

// On GitHub Pages the site lives at <owner>.github.io/<repo>/, worked out here from the repo itself.
// With your own domain, set SITE_URL (for example https://cookbook.example.com) and it is served from the root.
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const own = process.env.SITE_URL;
const onPages = repo && !own;

export default defineConfig({
  site: own ?? (onPages ? `https://${owner.toLowerCase()}.github.io` : undefined),
  base: onPages && !repo.endsWith('.github.io') ? `/${repo}` : '/',
  trailingSlash: 'always',
});
