# Caffe Arch website (Hugo + Tailwind 4 + Sveltia CMS)

Requires Node.js 22+ and Git.

    npm install
    npm run dev      # http://localhost:1313
    npm run build    # output in public/

pnpm works too (`pnpm install`, `pnpm run dev`). Keep pnpm-workspace.yaml: without its `nodeLinker: hoisted`
line the build fails with `binary "tailwindcss" is not a Node.js script`. If you already installed with pnpm
before adding the file, delete node_modules and install again.

## Before launch
- Set `baseURL` in hugo.toml. Canonical links, share images, sitemap.xml and robots.txt all use it.
  The build warns while it is still `example.com`.
- Set `backend.repo` in static/admin/config.yml.
- Add the real social links under Contact and social links (they are `#` now).
- Replace the placeholders: testimonials, About page, Privacy Policy, "Description to be written" projects.
- Remove the sample project and article.

## Admin panel
Open `/admin/` on the live site.

| Section | What it edits |
|---|---|
| Projects | Portfolio entries, each with categories, tags, images and SEO Meta |
| Blog posts | Articles, each with tags and SEO Meta |
| Pages | Home, About, Projects listing, Blog listing, Privacy Policy (all with SEO Meta) |
| Pages > Contact and social links | Address, phones, email, WhatsApp number, social links |
| Pages > SEO settings (whole site) | Defaults, crawler rules, search console verification |

Homepage images are temporary crops from a screenshot: replace them with originals.

## Home and About
The About page has its own content and layout (`layouts/about/page.html`). It shares only the
contact and social data with the rest of the site. Edit it under Pages > About: headline, introduction,
story, figures, sectors, working habits, founder and SEO. Its founder and figures are separate from the
Home page, so changing one does not change the other.

The hero is an original vector illustration (`content/home/hero-drawing.svg`), not a photo of a real project.
To use a studio render or photo instead, upload one at least 2400 px wide under Pages > Home page > Hero.
If you change the hero, also replace the share images (`content/home/share.jpg`, `static/images/share.jpg`).

Animations are switched off for visitors whose device asks for reduced motion.

## SEO Meta
A collapsed group at the bottom of every page, project and post. All fields are optional.

| Field | Front matter (`seo:`) | When blank |
|---|---|---|
| SEO title | `title` | "Page title \| Caffe Arch" |
| SEO description | `description` | Start of the text, else the site default |
| Keywords | `keywords` | No tag (Google ignores keywords) |
| Social share image | `image` | Cover, then the site default (home page: the hero) |
| Social image description | `image_alt` | Page title |
| Social title / description | `social_title`, `social_description` | SEO title / description |
| Canonical URL | `canonical` | The page's own address |
| Last updated | `lastmod` | Publish date |
| noindex / nofollow | `noindex`, `nofollow` | Indexed and followed |
| Leave out of sitemap | `sitemap_exclude` | Included |

The description is now `seo.description`. A top-level `description` still works as a fallback.

Also generated automatically: Open Graph and X card tags, JSON-LD (studio details on the home page,
articles, projects, breadcrumbs) and a link to the blog RSS feed. The code is in `layouts/_partials/seo/`.

## sitemap.xml and robots.txt
Both are rebuilt on every build, so publishing in the CMS updates them.

- `layouts/sitemap.xml`: every published page, with last-modified dates and project and blog images.
  It leaves out drafts, and pages marked noindex, excluded, or given a canonical URL elsewhere.
- `layouts/robots.txt`: blocks the paths listed in SEO settings (`/admin/` by default) and points to the sitemap.
  It disallows everything when "Block all search engines" is on, or the build is not for production.
- netlify.toml builds deploy previews and branch deploys with `--environment staging`, so they are not indexed.
  On another host, pass the same flag to preview builds. `npm run dev` is never indexable.

After launch, submit `https://your-domain/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Contact form
Opens WhatsApp with the enquiry filled in; the visitor presses send there. Nothing is stored or emailed.
The number is under Contact and social links in the CMS.

## Import from WordPress
    npm run import
Pulls posts and projects, with their images, from caffearch.com. Commit first, then review with `git diff`:
the live site has theme placeholder text on several pages.
The import does not bring over SEO titles or descriptions from WordPress.

## Layout samples
`npm run dev -- -D` shows the two "Sample layout" drafts and three unfinished projects.
