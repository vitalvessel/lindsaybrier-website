# Lindsay Brier website

The Astro site for lindsaybrier.com, built from blueprint v3. The plan is in `../website redesign research/build-plan/`: `BUILD-SPEC.md` has the spec, and `TICKETS.md` has the launch tickets.

The one-page site that ran from September 2026 is archived in `../website redesign research/archive/onepage-2026-09/`.

## Commands

Run these in this folder:

| Command | What it does |
|---|---|
| `npm install --os=win32 --cpu=x64` | Installs dependencies (Node 22.12 or later). On the agency machine the platform flags are needed, because the global `~/.npmrc` sets `os=linux` |
| `npm run build` | Builds the site, then runs the post-build checks (`scripts/postbuild-checks.mjs`) |
| `LB_RELEASE=1 npm run build` | The same, with launch gates as errors, as production builds enforce them. In PowerShell: `$env:LB_RELEASE=1; npm run build` |
| `npm run serve:dist` | Serves the last build at http://localhost:4322 with the headers from `vercel.json` |
| `npm run dev` | Astro's dev server at http://localhost:4321. Inside Dropbox it can hit the same file locks as builds |

**On Windows, `npm run build` doesn't build in this folder.** It mirrors the site to `C:\Users\<user>\.cache\lindsay-brier-site\work` and builds there, because builds inside Dropbox hit random file locks. The output lands in `work\dist`. Always edit here, never in the mirror; it's overwritten on every build. Vercel builds in place. BUILD-SPEC §18 has the details.

`vercel.json` holds the security headers, including the CSP. Vercel and `npm run serve:dist` apply them; `astro dev` and `astro preview` don't. The CSP lists the hash of the one inline script, the theme line in `src/layouts/Base.astro`. If that line changes, the build fails and prints the new hash to paste into `vercel.json`.

**Facts and prices** live only in `src/data/facts.yaml`, validated at build time. Log every edit in `src/data/CHANGELOG.md`.

**Field Notes** are Markdown files in `src/content/field-notes/`, and each file name becomes the note's URL. A note goes live once its `approved` date is set; set `published` to the same day. Preview and local builds also show unapproved notes, marked "Draft", so Lindsay can read them on a preview link. Production builds leave them out, and fail if no note is approved.

**Line breaks in `.astro` files:** Astro drops a line break that sits between a word and an inserted value or inline link. Written as `practiced in` on one line and `{facts.previously}` on the next, it renders as "practiced inSt. Thomas". Keep a word and the value or `<a>` that follows it on the same line. The post-build checks fail the build when words run together.

**The share card and logo** (`public/og/default.png`, `public/logo.png`) are rendered from `scripts/og/*.html`; each file says how. Re-render them only if the wordmark or the brand line changes.

## Deploy

The agency deploys with the Vercel CLI to the project `lindsay-brier-marketing` on the BBCo Agency team. There's no Git integration.

Preview deploy:

```bash
npx vercel --cwd "C:/Users/Owner/Dropbox/CLIENTS/Lindsay Brier DC/website"
```

Production deploy:

```bash
npx vercel --prod --cwd "C:/Users/Owner/Dropbox/CLIENTS/Lindsay Brier DC/website"
```

To roll back, run `npx vercel rollback`, then `npx vercel promote <deployment-url>` once a fix is ready. DNS stays at GoDaddy.

## Dropbox

`node_modules`, `dist` and `.astro` are marked as ignored by Dropbox, so they stay on this machine. (`dist` stays empty on Windows, because builds go to the mirror.) If one is deleted and recreated, mark it again in PowerShell:

```
Set-Content -Path '<full path to the folder>' -Stream com.dropbox.ignored -Value 1
```

## Rules for any edit

Read `../CONTEXT.md` (vocabulary) and `../biz dev/AUTHORITATIVE_CONTEXT.md` (facts and guardrails) first. In particular:

- Name satellite locations by city only.
- Never state unconfirmed care days or cohort details.
- Never name conditions on family or pregnancy content.
- Never put water-business content on the site.
- Copy says what it is: no negation reframes or colon reveals (blueprint §17).

The source contains no credentials or clinical intake records. `.env.local` and `.vercel/` are ignored, and must never be committed or shared.
