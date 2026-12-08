# A Garden of Love ♡

A small, private website: a bouquet of **66 different flowers**, each one tappable, each with its own love note, a hidden golden heart, and a final letter that unlocks when every flower has been found.

No build step, no accounts, no paid hosting. It's plain HTML, CSS and JavaScript, and it works when you simply open `index.html`.

```
garden-of-love/
├── index.html      the page
├── style.css       all the visual design
├── config.js       ★ YOUR PERSONAL TEXT (edit this one)
├── flowers.js      the 66 flower illustrations (hand-built SVG)
├── script.js       the experience (bouquet, notes, counter, music player, tap petals, finale)
└── assets/
    ├── fonts/      the fonts, stored locally so they always load
    ├── music/      (optional) put your song here
    ├── flowers/    (spare folder — the flowers are drawn in code, nothing is needed here)
    └── backgrounds/ (spare folder)
```

---

## 1. Make it yours (5 minutes)

Open **`config.js`** in any text editor (Notepad, TextEdit, VS Code). Everything personal is there, in clearly labelled sections:

| Section | What you can change |
|---|---|
| `herName`, `nicknames`, `signOff` | what the notes call her, and how they're signed |
| `opening` | the invitation text and the button |
| `texts` | counter wording, button labels, the "bloom today" message |
| `hiddenHeart` | the secret message behind the little golden heart |
| `finale` | the "Well, babyyy…" lines and the whole final letter |
| `playlist` | the songs in the music player (see below) |
| `flowers` | the **name** and **love note** of all 66 flowers |

Things to keep in mind:

* Keep the quote marks and commas exactly as they are. If a note contains an apostrophe and is wrapped in `'single quotes'`, write it as `don\'t` (or use ’ the curly one, which needs no care).
* Don't change a flower's `id`. Names and notes can be changed freely.
* The letter is a list: each line between quotes is one paragraph.
* I wrote every note and the letter in your voice as a starting point. **Please read them all and change anything that doesn't sound like you.** The more it sounds like you, the more she'll treasure it. Inside jokes, real memories and the things only you know about her will make it ten times better.

## 2. Music player ("Choose a song while you read ♡")

* Tap the little music-note button in the garden to open the player. **Nothing plays until she taps Play.**
* Your songs live in `config.js`, in the `playlist` list. Each song has a `title`, `artist`, `src` (the mp3 file name) and an optional `cover` picture. Without a cover, a pretty flower picture is drawn.
* **To add a song:** put the `.mp3` next to `index.html`, then add one more line to `playlist` in `config.js`:
  `{ title: 'Our Song', artist: 'Someone', src: 'our-song.mp3', cover: '' },`
  (mind the comma after the line before it, and file names are case-sensitive online).
* If an mp3 is missing or can't be played, that song is marked "file missing" and next/previous/auto-play skip over it.
* The little speaker button switches the soft chimes on or off.
* Use songs you have the right to share, especially if the link is public.

## 2b. Petals
Clicking or tapping anywhere makes soft petals float up. With the phone's "Reduce Motion" setting on, they only fade in place.

## 3. Run it on your computer

Easiest: double-click `index.html`. It opens in your browser and works.

Or, to see it exactly as it will behave online:

```bash
cd garden-of-love
python3 -m http.server 8000     # then open http://localhost:8000
```

## 4. Put it online with GitHub Pages (free)

1. Create a free account at <https://github.com>.
2. Click **New repository**. Name it something quiet like `for-you` (a random-looking name is nicer than `girlfriend-website`). Choose **Public** (GitHub Pages is free for public repos), then **Create repository**.
3. On the new repo page click **uploading an existing file**, and drag in **everything inside** the `garden-of-love` folder (`index.html`, `style.css`, `config.js`, `flowers.js`, `script.js`, `README.md` and the `assets` folder). Make sure `index.html` is at the top level of the repo, not inside another folder. Click **Commit changes**.
4. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, Branch **main**, folder **/ (root)**, then **Save**.
5. Wait about a minute and refresh. GitHub shows your link:
   `https://YOUR-USERNAME.github.io/for-you/`
6. Open it on your own phone first, then send her the link.

Every path in the project is relative, so it works under that `/for-you/` sub-path without any changes.

If you edit `config.js` later, upload the new version the same way (or use the pencil icon on GitHub). Changes appear after a minute. If it still looks old, refresh a couple of times.

## 5. Alternative: Netlify (even faster, also free)

1. Go to <https://app.netlify.com/drop>.
2. Drag the whole `garden-of-love` **folder** onto the page.
3. You instantly get a link like `https://random-name-123.netlify.app`. In *Site settings → Change site name* you can pick something personal.
4. To update later: open the site's **Deploys** tab and drag the folder in again.

## 6. Good to know

* **Her progress is saved on her own device** (in the browser's local storage). If she opens the link on a different phone or browser she starts fresh. If she opens it in a private/incognito window, progress won't be kept.
* "Rediscover the garden" (small link under the bouquet) resets her progress, but only after she confirms.
* The page is marked *no-index*, so search engines are asked not to list it. But anyone who has the link can open it, so share it only with her.
* The final letter unlocks only after all 66 flowers are found. After that, a "Read my letter again" button appears.
* To test the ending quickly without clicking all 66 flowers, open the page, then in the browser's developer console run
  `localStorage.setItem('garden-of-love:v1', JSON.stringify({found: GARDEN_CONFIG.flowers.slice(0,65).map(f=>f.id), heart:false, sfx:true}))`
  and refresh. Tap the one remaining flower to see the finale. (Use "Rediscover the garden" afterwards so she gets the real thing.)
* The garden respects the phone's "Reduce Motion" setting: petals, sway and typing effects are turned down or off.

## 7. What each flower is

All 66 are individually drawn (no emoji, no stock photos), each with its own petal structure and colours:
red/pink/white/lavender/yellow roses, peony, tulip, sunflower, gerbera, daisy, pink/white/stargazer lilies, phalaenopsis and cattleya orchids, hydrangea, carnation, ranunculus, dahlia, chrysanthemum, anemone, camellia, gardenia, magnolia, cherry blossom, lotus, forget-me-not, bluebell, lavender, iris, poppy, sweet pea, freesia, baby's breath, foxglove, delphinium, cosmos, zinnia, calla lily, hibiscus, plumeria, wisteria, lilac, primrose, pansy, violet, snowdrop, marigold, aster, larkspur, bellflower, buttercup, hellebore, protea, sweet william, alstroemeria, Persian buttercup (Ranunculus asiaticus), gloriosa lily, scabiosa, lisianthus, poppy anemone (Anemone coronaria), bleeding heart, stock, yarrow, Queen Anne's lace, and celosia.

Made with love. ♡

Website redeployment

Website redeployment update.

