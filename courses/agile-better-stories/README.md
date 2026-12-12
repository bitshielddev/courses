# Story Atlas

Story Atlas is an interactive field guide to 50 ideas for improving user stories. It is based on [Fifty Quick Ideas to Improve Your User Stories](https://leanpub.com/50quickideas) by Gojko Adzic and David Evans. Each idea has a workplace example, a question to discuss and links to related ideas.

From this directory, select the Node version in `.node-version`, then run:

```sh
npm ci
npm run dev
```

Edit the entries in [src/data/ideas.json](src/data/ideas.json) and the guide introductions in [src/data/topics.js](src/data/topics.js). Astro builds the index, one full guide per topic and the sitemap from this data. Keep numeric IDs and topic keys stable so both dialog links such as `/#idea-31` and direct links such as `/splitting-user-stories/#idea-31` keep working. Opening an idea in another tab or browsing without JavaScript takes readers straight to the example in its guide.

See [Cloudflare deployment](docs/deploy-cloudflare.md) for production commands and the live URL.
