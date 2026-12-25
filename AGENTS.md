# Press Any Bell

A website where anyone can play my browser games for free and leave feedback.
It's an apartment building with one game per flat: ring a bell to play, slip a
note under the door to tell me what to improve.

I post it on Reddit. Assume a big crowd can show up at once, and that people
will poke at the site and read the code.

Read `README.md` and `docs/running-it.md`, and look through the code before
changing anything.

## How it's built

- `public/` is plain HTML, CSS and JavaScript. No framework, no build step.
  Keep it that way.
- `server/worker.js` is a Cloudflare Worker with one SQLite Durable Object that
  stores notes, votes and replies.
- Each game is in `public/games/<id>/`, has an entry in `public/games.json`, and
  has a picture plus an optional short clip in `public/covers/`.

## Rules

- Use pnpm, never npm or npx. Deploy with `pnpm run deploy` (plain
  `pnpm deploy` is a different command).
- Stay on Wrangler. Ignore the warning that recommends the `cf` CLI.
- Use Conventional Commits: `feat: add tide game`,
  `fix: keep typed note after an error`, `docs:`, `chore:` and so on. One change
  per commit. Name branches the same way, like `feat/add-tide-game`. Use
  kebab-case for new game ids and folders.
- Don't edit the files inside `public/games/` unless I ask. Those are my
  finished games.
- Keep the current design. Any text on the site should be short and chill,
  never salesy.
- Don't loosen the security: notes wait for my approval, the rate limits stay,
  and so do the rules in `public/_headers`. Ask me first if something needs to
  change there.
- Never ask me for a key or password in chat. I run `pnpm exec wrangler login`
  and `pnpm run key` myself in the terminal.
- Never deploy until I say go.

## Before every push to GitHub

Check all of this. If anything fails, don't push. Fix it or tell me.

1. No secrets or private info in the files or anywhere in the git history: keys,
   tokens, `.dev.vars`, emails, paths from my computer.
2. Read the full diff. No leftover debug code, test notes or stray files.
3. Every game opens and plays with no console errors, at desktop and phone size.
4. Notes work start to finish: leave one, approve it, reply to it, vote on it. A
   note that isn't approved never shows publicly.
5. The rate limits still kick in, and HTML or scripts typed into a note show up
   as plain text.
6. If the server is down or over its limit, the games still play and typed notes
   aren't lost.
7. `pnpm install --frozen-lockfile` and `pnpm run deploy --dry-run` both pass.
8. `README.md` and `docs/running-it.md` still match how things work.

Then give me a short pass/fail list and push.
