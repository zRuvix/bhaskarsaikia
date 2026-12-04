# Personal Portfolio

My personal portfolio, built with Next.js, small enough to read in one sitting and easy to make your own.

## Features

- **Intro** with multilingual greetings and a pixel curtain reveal
- **Now playing** card that follows [listen.lat](https://listen.lat) live
- **Discord presence**: status, custom status and current activity from a Lanyard-compatible API
- **Social links** to X and GitHub in the header
- **GitHub activity** chart and latest commits, private repos included if you want them
- **Projects** in a list or grid, with hover previews
- **Themes**: system, light and dark, plus default, cosmic (starfield) and snow styles
- **Doodles** you can pick up and throw around
- **Custom cursor** with a click burst, and soft click sounds
- **Visitor counter** backed by Redis
- Respects `prefers-reduced-motion` throughout

## Getting started

You need Node.js 20.9 or later. Redis is optional: the counter just stays hidden without it.

```bash
git clone https://github.com/zRuvix/bhaskor.git
cd bhaskor
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `REDIS_URL` | No | Visitor counter. `redis://` locally, `rediss://` for hosted TLS. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | No | Visitor counter over Upstash REST, used when `REDIS_URL` is not set. |
| `GITHUB_TOKEN` | No | Higher GitHub rate limit, and private commits when `showPrivateCommits` is on. Fine-grained token, Contents: Read-only. |
| `SITE_URL` | No | Canonical URL. On Vercel it is picked up automatically. |

## Make it yours

Almost everything lives in [`config.ts`](config.ts):

- `myInfo`: name, role, bio, avatar
- `socials`: your X username
- `discord`: your Discord user ID (the presence API must be tracking it)
- `listening`: your listen.lat username
- `github`: your GitHub username and commit count
- `projects`: title, link, logo and preview for each project
- `theme`: starting theme and style
- `intro`: greetings and timings
- `sound`: click and greeting volumes

Then swap the images in `public/` (avatar, `logos/`, `previews/`, `doodles/`) and `app/opengraph-image.png` for your own.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm start` | Serve the production build |
| `npm run typecheck` | Check types with TypeScript |

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com). Add `REDIS_URL` (or the Upstash pair) and `GITHUB_TOKEN` in the project settings if you use them.

## Contributing

Issues and pull requests are welcome. For bigger changes, open an issue first so we can talk it through.

## License

The code is [MIT](LICENSE) licensed. The avatar, project logos, previews, Open Graph image and doodles are not: replace them with your own.
