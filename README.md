# Caffe Arch website (Hugo + Tailwind 4 + Sveltia CMS)

Requires Node.js 22+ and Git.

    npm install
    npm run dev      # http://localhost:1313
    npm run build    # output in public/

Before launch:
- set `baseURL` in hugo.toml
- set `backend.repo` in static/admin/config.yml
- replace the sample project

## Homepage
Edit text and images in the CMS under Pages > Home page and Contact and social links.
Images are temporary crops from a screenshot: replace them with originals.

## Contact form
Opens WhatsApp with the enquiry filled in; the visitor presses send there. Nothing is stored or emailed.
The number is under Contact and social links in the CMS.

## Import from WordPress
    npm run import
Pulls posts and projects, with their images, from caffearch.com. Commit first, then review with `git diff`:
the live site has theme placeholder text on several pages.

## Layout samples
`npm run dev -- -D` shows the two "Sample layout" drafts and three unfinished projects.
