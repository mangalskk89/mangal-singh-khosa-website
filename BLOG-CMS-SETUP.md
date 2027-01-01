# Blog CMS setup

The site remains a static HTML site. Pages CMS writes Markdown posts into `content/posts`; the build script creates a deployable copy in `dist`.

## One-time Cloudflare Pages settings

In Cloudflare Dashboard → Workers & Pages → your Pages project → Settings → Builds & deployments → Build configuration, use:

- Framework preset: None
- Production branch: main
- Build command: `npm run build:blogs`
- Build output directory: `dist`
- Root directory: leave blank (repository root)
- Node.js version: 20 (the repository also includes `.node-version`)

Save the settings. Cloudflare will run the build on each production commit.

## Publishing

1. Open Pages CMS and choose this repository on the `main` branch.
2. Create a new entry under Blog posts.
3. Fill title, slug, date, category, description, optional lead, cover image, SEO fields and tags.
4. Write the full article in the rich-text editor. Keep the draft toggle on until ready.
5. Save/commit. When the change reaches the production branch, Cloudflare runs the build.

The build creates `blogs/<slug>.html`, adds the new card above legacy articles in `blogs.html`, and adds the URL to `sitemap.xml`.

Existing hand-written HTML articles are kept as they are. New CMS slugs that collide with an existing legacy page fail the build rather than overwrite that page. Draft posts are not rendered.

## Previewing

Open a pull request to `main` to use Cloudflare's Preview Deployment (if enabled for the project). Check the new article, listing and image before merging.

Do not set the output directory to the repository root. The generator assembles the public site into `dist` and leaves CMS content and build scripts out of the deployed files.
