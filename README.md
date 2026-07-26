# odd/kd

A static personal site — no build step, no framework, no npm install required. Just HTML, CSS, and vanilla JS. That means deploying it is just "upload the files."

## One-time setup step: add the placeholder photos

Everything in this project is in place except the 5 placeholder photos, which were shared with you separately in chat (`photo-01.jpg` through `photo-05.jpg`). Save all 5 into:

```
assets/photos/
```

`assets/photos/manifest.json` already references those exact filenames, so once they're in that folder the home page and the inspiration (portfolio) page will work immediately.

## Project structure

```
index.html              → home page ("index")
readme.html             → about me ("readme")
inspiration.html        → portfolio / photo shuffle ("inspiration")
thoughts.html           → blog list ("thoughts")
thoughts/
  posts.json            → blog post manifest (title, date, excerpt, file)
  content/*.md           → the actual blog post writing, in markdown
  hello-world.html        → one static page per post (thin template)
  on-lorem-ipsum.html
assets/
  css/style.css          → all site styling (colors, fonts, layout)
  js/*.js                → accordion, photo shuffler, markdown renderer
  photos/                → portfolio + home page photos
```

---

## 1. Upload to GitHub

1. Create a free account at [github.com](https://github.com) if you don't have one.
2. Click **New repository**. Name it something like `personalsite`. Keep it **Public** (required for a free Vercel deploy) and don't initialize with a README (you already have one).
3. On your computer, open Terminal, `cd` into this folder, then run:

```bash
git init
git add .
git commit -m "initial site"
git branch -M main
git remote add origin https://github.com/<your-username>/personalsite.git
git push -u origin main
```

(No Node or npm needed — this is a pure static site.)

## 2. Deploy to Vercel

1. Create a free account at [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New → Project**, then select your `personalsite` repo.
3. Vercel will detect it as a static site. Leave the build command blank / framework preset as "Other" — there's nothing to build.
4. Click **Deploy**. You'll get a live URL like `personalsite-yourname.vercel.app` within a minute.

Every time you `git push` after this, Vercel automatically redeploys.

## 3. Connect oddlot.capital (Namecheap → Vercel)

Since you may want email on this domain later (e.g. `you@oddlot.capital`), keep DNS management on Namecheap rather than switching to Vercel's nameservers — that way adding Google Workspace / Namecheap Private Email later won't conflict with anything here.

**In Vercel:**

1. Open your project → **Settings → Domains** → add `oddlot.capital`.
2. Also add `www.oddlot.capital` and set it to redirect to the apex (`oddlot.capital`), or vice versa — your call, Vercel will offer this automatically.
3. Vercel will display the exact DNS records to create. They're usually:
   - **A record**: Host `@`, Value `76.76.21.21`
   - **CNAME record**: Host `www`, Value `cname.vercel-dns.com`

   Use the **exact values shown in your Vercel dashboard** rather than the ones above — Vercel sometimes assigns a project-specific value instead of the generic one.

**In Namecheap:**

1. **Domain List** (left sidebar) → **Manage** next to `oddlot.capital` → **Advanced DNS** tab.
2. Under **Host Records**, delete any existing default/parking records on `@` and `www` (Namecheap auto-adds a parking-page redirect on new domains — a CNAME record can't coexist with anything else on the same host, so these need to go first).
3. Click **Add New Record** and add:
   - Type `A Record`, Host `@`, Value = the A record value from Vercel, TTL `Automatic`
   - Type `CNAME Record`, Host `www` (not `www.oddlot.capital` — Namecheap appends the domain automatically), Value = the CNAME value from Vercel, TTL `Automatic`
4. **Save All Changes.**

A/CNAME changes typically propagate within 30 minutes. Vercel's Domains page will show a green "Valid Configuration" once it detects the records, and auto-issues an SSL certificate shortly after — no separate step needed. You can double-check propagation anytime at [dnschecker.org](https://dnschecker.org).

---

## Adding new photos to the portfolio page

1. Add your image file to `assets/photos/` (keep files reasonably web-sized — under ~500KB each; resize to ~1400px on the long edge if it's a full-resolution photo).
2. Open `assets/photos/manifest.json` and add the filename to the `"photos"` array:

```json
{
  "photos": [
    "photo-01.jpg",
    "your-new-photo.jpg"
  ]
}
```

3. Commit and push — that's it. The photo enters the random rotation on `inspiration.html` automatically.

## Adding a new blog post

1. Write your post in markdown and save it in `thoughts/content/`, e.g. `thoughts/content/my-new-post.md`.
2. Duplicate `thoughts/hello-world.html`, rename it to match your post's slug (e.g. `thoughts/my-new-post.html`), and change the one line at the bottom from:

```html
window.OddKD.renderPost('hello-world');
```

to:

```html
window.OddKD.renderPost('my-new-post');
```

3. Add an entry to `thoughts/posts.json`:

```json
{
  "slug": "my-new-post",
  "title": "my new post",
  "date": "2026-08-01",
  "excerpt": "A one-line teaser shown on the thoughts list.",
  "file": "content/my-new-post.md"
}
```

4. Commit and push. The post now shows up on `thoughts.html`, on the home page's recent-posts list (if recent enough), and is live at `yourdomain.com/thoughts/my-new-post.html`.

Markdown support is intentionally simple: headings (`#`, `##`, `###`), **bold**, *italic*, `` `inline code` ``, fenced code blocks, `[links](url)`, `> blockquotes`, and `-`/`1.` lists.

---

## Editing colors / fonts / layout

Everything lives in `assets/css/style.css` as CSS variables at the top of the file — page background, link colors, hover color, and page width are all defined once there.
