# Precast Pads Reviews Widget

Our own replacement for the Elfsight Google reviews widget. It shows our best Google reviews on the Webflow site with a carousel, marquee or spotlight animation.

- `widget.js`: the widget itself. Webflow loads it from GitHub Pages.
- `reviews.json`: the reviews the widget shows. Built automatically, so don't edit it by hand.
- `pinned.json`: hand-picked reviews. They always show first.
- `config.json`: settings such as minimum stars (5) and how many reviews to show (12).
- `scripts/fetch-reviews.mjs` + `.github/workflows/update-reviews.yml`: a daily job that pulls the latest reviews from Google and rebuilds `reviews.json`.
- `demo/index.html`: a preview page with all three styles.

## How it works

Every morning, GitHub runs the update job. It asks Google for our rating, review count and the latest 5 reviews (Google only gives 5), keeps the 5-star ones, puts our pinned reviews first, and saves `reviews.json`. The widget on the site reads that file. There's no server and no monthly bill.

## One-time setup

### 1. Put the files on GitHub
1. Create a new **public** repository named `precastpads-reviews`.
2. Upload everything in this folder, including the hidden `.github` folder. Dragging the whole folder into "Add file → Upload files" works.

### 2. Turn on GitHub Pages
Settings → Pages → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
After a minute the widget is live at `https://YOUR-USERNAME.github.io/precastpads-reviews/widget.js`

### 3. Let the daily job save its changes
Settings → Actions → General → Workflow permissions → **Read and write permissions** → Save.

### 4. Get a Google Maps API key (for automatic reviews)
1. Go to https://console.cloud.google.com, signed in as admin@precastpads.com. Create a project named "Precast Pads Reviews".
2. Turn on billing. Google requires a card on file, but this usage (about 30 calls a month) fits inside Google's free monthly allowance. To be safe, set a budget alert under Billing → Budgets & alerts.
3. APIs & Services → Library → enable **Places API (New)**.
4. APIs & Services → Credentials → Create credentials → API key. Edit the key → API restrictions → Restrict key → **Places API (New)** only.
5. In GitHub: Settings → Secrets and variables → Actions → New repository secret:
   - Name `GOOGLE_MAPS_API_KEY`, value = the key.
6. Actions tab → **Update Google reviews** → **Run workflow**. The log prints our Place ID. Save it as a second secret named `PLACE_ID` (optional, saves a lookup each day).

The widget works without the key too. It then shows just the pinned reviews.

Clicking the rating, a review card or "See all reviews on Google" opens our Google reviews page in a new tab. Visitors can leave a review from there.

### 5. Add it to Webflow
Add an **Embed** element (or Code Embed) where you want the reviews and paste:

```html
<div class="pp-reviews" data-style="carousel"></div>
<script src="https://YOUR-USERNAME.github.io/precastpads-reviews/widget.js" defer></script>
```

Publish the site. Custom code shows on the published site, not inside the Designer.

## Options

Set these on the `div`:

| Attribute | Values | Default |
|---|---|---|
| `data-style` | `carousel`, `marquee`, `spotlight` | `carousel` |
| `data-theme` | `light`, `dark` (for navy sections) | `light` |
| `data-limit` | how many reviews to show | `12` |
| `data-interval` | seconds per slide (carousel and spotlight) | `6` |
| `data-header` | `false` hides the rating header | `true` |
| `data-clickable` | `false` stops reviews from opening Google when clicked | on |
| `data-write-review` | `true` adds a "Leave a review" button (for a thank-you page only) | off |

To use the widget more than once on a page, add more `div`s. Only one `<script>` is needed per page.

## Pinning a great review

1. On GitHub, open `pinned.json` → pencil icon.
2. Add an entry, copying the name, stars and text exactly as they appear on Google:

```json
{
  "author": "Mike R",
  "rating": 5,
  "text": "Pads showed up the next day. Great team!",
  "when": "January 2027"
}
```
3. Commit. The job runs automatically and the site updates within about 10 minutes.

## Rules to keep

- Keep the "Google" attribution and the reviewer names. Google requires them when showing reviews from its API.
- Only pin real Google reviews, word for word.
