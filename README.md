# Tutor

Courses as static HTML pages, public on the internet:
**https://tutor.angora-wahoo.ts.net**

- `site/` holds the pages. `site/index.html` is the start page with links to
  the courses.
- Argo CD (Application `tutor` in `muzieh/archi-cluster-infra`) deploys this
  repo from `main` to the cluster `archi`, namespace `tutor`, within about
  three minutes of a push. There is no image build: kustomize puts the pages
  into a ConfigMap, and nginx serves it.
- Public access goes through Tailscale Funnel (tag `tag:k8s-public`).

## Add a course

1. Put the HTML file into `site/`. Use only letters, digits, `.`, `_` and `-`
   in the name. A course should be one self-contained file (a sub-folder needs
   its own ConfigMap, see below).
   For the icon, copy the two `<link>` lines with `favicon.svg` and
   `apple-touch-icon.png` from `site/index.html` into its `<head>`.
2. Add `- site/<name>.html` to the list `tutor-site` in `kustomization.yaml`.
3. Add one `<li>` with a link to it in `site/index.html`, under the right school
   (`section`) and subject (`details`), and correct the number of courses there.
4. `node scripts/check.mjs`, then commit and push to `main`.

All pages together must stay under about 900 KiB (a ConfigMap holds at most
1 MiB). Argo CD applies this ConfigMap with server-side apply, because a normal
apply fails above 256 KiB. If the courses grow past that, move to an image build.

## The course in a folder: `site/afryka/`

Exercises with the map of Africa. It needs no server: `index.html` also works
when you open it from the disk. Results stay in `localStorage` (key `afryka.v1`).
The folder is a ConfigMap of its own (`tutor-afryka`), served at `/afryka/`. A
new file must be added to that list in `kustomization.yaml`.

- `kraje.js`: names, regions, facts, and what each animal of the herd waits for.
- `gry.js`: seven exercises. `wyprawy.js`: two more, journeys along a route.
  `start.js`: the screens. `silnik.js`: saved
  results, fabric patterns and the map. `dzwiek.js`: sound.
- `mapa.js`, `zwierzeta.js`, `glosy.js`: generated data (borders from Natural
  Earth, softened to look drawn by hand, silhouettes from PhyloPic, animal
  voices as base64). The licences are in the footer of the course; keep them
  when you change these files.

Everything in this repo is public. Never put a private file or a secret here.

## Why no self-hosted runner

The repo is public. A self-hosted runner of archi would run the code of any
pull request from a fork inside the cluster. The workflow `check` runs on
GitHub's own runners, and the deploy needs no workflow at all.
