# Running it

It runs on Cloudflare Workers. Notes, votes, replies and moved-in games live in one small database that is created for you.

## Put it online

You need Node.js, pnpm and a Cloudflare account.

```
pnpm install
pnpm exec wrangler login
pnpm run deploy
pnpm run key
```

The last command asks for your maker's key. Pick something long; it is what lets you reply to notes and move games in.
`pnpm run deploy` prints your address. Keep the `run`: plain `pnpm deploy` is a different, built-in pnpm command. To use your own domain, add it to the Worker in the Cloudflare dashboard.

Put your address in the two `og:` tags that have one, at the top of `public/index.html`, and deploy again. Shared links get their picture from there.

## When a lot of people come

**Already taken care of**

- New notes wait until you have read them. On the noticeboard, signed in with your key, put each one up, throw it away, or block who sent it. Two switches there let notes straight through (ones with links still wait) or stop new notes altogether.
- Everyone reads one shared copy of the noticeboard, so a crowd hardly touches the database.
- There are limits per person and per address on notes, votes and wrong keys. Addresses are stored only as a scramble that changes every 30 days.
- If Cloudflare's daily limit ever runs out, the games keep working and the page says that notes are resting.

**Before you post it somewhere big**

1. Use a long maker's key: `pnpm run key`.
2. Consider Workers Paid for that month. The free plan allows 100,000 server calls a day. Opening the site is one call; each note, vote or picture someone opens is one more. The files in `public/` don't count.
3. Games moved in through the site come from the server: about three calls for each game and visitor. Games in `public/games/` don't use any. For a big day, put your main games in the files.
4. On your own domain, you can also add a rate limiting rule for `/api/` in the Cloudflare dashboard.

Blocking works by address for 7 days and also removes that address's other waiting notes. People who share an address, like a school or a phone network, are blocked together.

## Try it on your computer first

```
cp .dev.vars.example .dev.vars
pnpm dev
```

## Add a game

**From the site, no code:** open `#move-in`, type your key, drop an `.html` or a `.zip` with an `index.html` in it.
Take a picture or film four seconds, and press *Hand over the keys*. Pick "A new version of ..." to update a game and keep its notes.

**From the files:** put the game in `public/games/my-game/`, add a picture to `public/covers/`, add an entry to `public/games.json`, deploy again.

```json
{ "id": "my-game", "name": "My Game", "flat": 5, "line": "One sentence.", "about": "A paragraph.",
  "keys": [["Arrows", "move"]], "plays": "Keyboard or touch", "tone": "#203040",
  "cover": "covers/my-game.jpg", "clip": "covers/my-game.mp4", "src": "games/my-game/index.html",
  "asks": [{ "q": "Where did you stop?", "a": ["Level 1", "Level 2", "I finished it"] }] }
```

`clip` and `asks` can be left out. `"place": "shop"` or `"place": "basement"` puts a game at street level or underground in place of a flat number.

## What is where

| File | What it does |
| --- | --- |
| `public/index.html`, `site.css` | the building |
| `public/share.png` | the picture people see when a link is shared. Give a new one a new file name, because some sites keep the old one |
| `public/app.js` | doorbells, game pages, notes, noticeboard |
| `public/movein.js` | dropping a game in, unpacking zips, taking pictures |
| `public/store.js` | talks to whichever database is behind the page |
| `public/_headers` | security rules the browser follows. If you add a script or font from a new site to the building itself, allow it here. Games are not affected |
| `public/preview.html` | the small page a game is tried on in before it moves in |
| `public/games/*/snd/` | short cuts of real recordings, all CC0 or public domain: [rain](https://bigsoundbank.com/rain-on-concrete-s1289.html), [rain on a window](https://opengameart.org/content/rain-on-window-loop), [fire](https://bigsoundbank.com/fireplace-1-s0030.html), [filling a bath](https://bigsoundbank.com/fill-bathtub-s0175.html), [a sink](https://bigsoundbank.com/gurgling-sink-3-s1028.html), [steam](https://bigsoundbank.com/pressure-cooker-s0805.html), [sizzle](https://commons.wikimedia.org/wiki/File:Water_vaporizing_on_hot_stones.ogg) |
| `server/worker.js` | the server and its database |
| `pnpm-workspace.yaml` | lets pnpm run the build scripts of `esbuild` and `workerd`, which wrangler needs |

Games run on the same address as the site so they can keep saves and so a note can carry a picture. Only move in games you trust.
