# G & T Core Website

Production-ready, mobile-first, single-page portfolio and lead-generation website for **G & T Core** — a software development and IT solutions brand in Nairobi, Kenya.

## Features

- **Mobile-first** responsive design (320px+)
- **Dark navy theme** with emerald (#10B981) and blue (#3B82F6) accents
- **Sticky glass-morphism navigation** with mobile hamburger menu
- **Hero section** with dual CTAs (WhatsApp + Portfolio)
- **Services** (5 cards) with "Get a Quote" buttons that prefill the contact form
- **Portfolio** with filterable projects (All / Student Systems / E-Commerce & Web) — 11 projects
- **Technologies/Stack** showcase — 30+ technologies across 7 categories
- **Process** timeline (5 steps)
- **Accessible FAQ** accordion using `<details>/<summary>` — 8 FAQs
- **Contact section** with info + form (Web3Forms) + "Send via WhatsApp" fallback
- **Floating WhatsApp button** with tooltip
- **Footer** with auto-updating year
- **Semantic HTML5**, keyboard accessible, visible focus states
- **prefers-reduced-motion** respected
- **LocalBusiness structured data** (JSON-LD)
- **Open Graph** tags + favicon + apple-touch-icon
- **Vanilla JS only** — no frameworks, no build step
- **Lighthouse-ready** (targeting 90+ mobile)
- **Admin Panel** — Manage all content via Supabase (auth-protected)
- **Dynamic Content** — Frontend fetches from Supabase database

## File Structure

```
├── index.html          # Dynamic frontend (fetches from Supabase)
├── app.js              # Frontend logic (Supabase client, rendering)
├── styles.css          # All styles (mobile-first, CSS custom properties)
├── admin.html          # Admin panel (protected, Supabase auth)
├── admin.js            # Admin panel logic (CRUD for all content)
├── supabase-schema.sql # Database schema + seed data
├── assets/
│   ├── favicon.svg         # 32x32 favicon
│   ├── apple-touch-icon.svg # 180x180 for iOS
│   └── og-image.svg        # 1200x630 Open Graph image
└── README.md           # This file
```

## Quick Start (Static Preview)

Open `index.html` directly in a browser, or serve locally:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .

# PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`.

> **Note:** Without Supabase configured, the page will show "Unable to load content" — this is expected. Configure Supabase below to see dynamic content.

---

## Supabase Setup (Database + Admin)

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → Start new project
2. Choose organization, name your project (e.g., `gandtcore`), set a database password
3. Wait for provisioning (~2 minutes)

### 2. Run Database Schema

1. In Supabase Dashboard → **SQL Editor** → New query
2. Copy/paste the entire contents of `supabase-schema.sql`
3. Click **Run** — this creates all tables, RLS policies, and seeds initial data

### 3. Configure Authentication

1. Go to **Authentication** → **Settings** → **Site URL**: `https://your-vercel-app.vercel.app` (or `http://localhost:8000` for local)
2. Go to **Authentication** → **Users** → **Invite User**
3. Enter your admin email, send invite
4. After user signs up, go to **Authentication** → **Users** → Click user → **Raw App Meta Data**
5. Add `"role": "admin"` to the JSON:
   ```json
   { "provider": "email", "providers": ["email"], "role": "admin" }
   ```
6. Save — this grants admin access to the panel

### 4. Get API Keys

1. Go to **Settings** → **API**
2. Copy **Project URL** (e.g., `https://xxxx.supabase.co`)
3. Copy **anon public** key

### 5. Configure Frontend (`app.js`)

Edit `app.js` and replace:
```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

### 6. Configure Admin Panel (`admin.js`)

Edit `admin.js` and replace the same two constants at the top.

---

## Web3Forms (Contact Form)

The contact form uses [Web3Forms](https://web3forms.com/) for serverless form submissions.

1. Go to [web3forms.com](https://web3forms.com/) and create a free account
2. Create a new form and copy your **Access Key**
3. In `index.html`, find this line:
   ```html
   <input type="hidden" name="access_key" value="YOUR_WEB3FORMS_ACCESS_KEY">
   ```
4. Replace `YOUR_WEB3FORMS_ACCESS_KEY` with your actual key

**Without a key:** The "Send via WhatsApp" button works independently — it composes a message with all form fields and opens WhatsApp. The form submit will show an error state but preserves user input.

---

## WhatsApp Number

All WhatsApp links use: `https://wa.me/254794843896`

To change the number, update it in **Supabase** → **Table Editor** → `contact_info` → edit the row. The frontend and admin panel will automatically use the new number.

---

## Deployment

### Vercel (Recommended)

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your repo
3. Vercel auto-detects static site — no build command needed
4. Add Environment Variables (optional, for build-time):
   - `SUPABASE_URL` = your Supabase URL
   - `SUPABASE_ANON_KEY` = your anon key
5. Deploy — your site will be at `https://your-project.vercel.app`

**For Admin Panel:** The admin panel works on the same domain at `/admin.html`. Make sure your Supabase Auth Site URL includes your Vercel domain.

### GitHub Pages

1. Push this folder to a GitHub repository
2. Go to **Settings → Pages**
3. Source: **Deploy from a branch**
4. Branch: `main` / `root`
5. Save — your site will be at `https://<username>.github.io/<repo>/`

**Note:** All paths are relative, so it works automatically. Admin panel at `/admin.html`.

### Netlify

Drag and drop this folder onto [app.netlify.com/drop](https://app.netlify.com/drop) or connect via Git.

### Any Static Host

Works on any static host (Cloudflare Pages, Firebase Hosting, Surge.sh, AWS S3 + CloudFront, etc.).

---

## Admin Panel Usage

Visit `/admin.html` on your deployed site (or `http://localhost:8000/admin.html` locally).

1. Sign in with your admin email/password
2. Manage content via tabs:
   - **Services** — Add/edit/delete services (auto-updates frontend + form dropdown)
   - **Projects** — Portfolio projects with SVG illustrations, tags, categories
   - **Technologies** — Stack showcase with categories (Backend, Frontend, Database, Mobile, DevOps, API, Other)
   - **FAQs** — Questions & answers with display ordering
   - **Process** — Numbered steps with descriptions
   - **Contact** — WhatsApp/call numbers, location, hours, default message
   - **Settings** — Site name, tagline, hero headline/subheadline

All changes are **instantly reflected** on the frontend (no rebuild needed).

---

## Customization

### Colors (CSS Custom Properties)

Edit `:root` in `styles.css`:

```css
:root {
  --navy: #0F172A;
  --emerald: #10B981;
  --blue: #3B82F6;
  --blue-dark: #2563EB;
  /* ... */
}
```

### Font

Currently uses **Inter** from Google Fonts (preconnected). To change, update the `<link>` in `index.html` and `admin.html`, and the `--font-sans` variable in `styles.css`.

### Portfolio Projects

Managed entirely in **Admin Panel** → **Projects** tab. Each project has:
- Title, description, category (student/ecommerce/both)
- Tags (array)
- Inline SVG illustration
- Custom demo WhatsApp message
- Display order & active toggle

### Services

Managed in **Admin Panel** → **Services** tab. Each service has:
- Title, description, features (one per line)
- Icon name (matches SVG icon identifiers)
- Form value (must match contact form `<option>` values)
- Display order & active toggle

### Technologies

Managed in **Admin Panel** → **Technologies** tab. Categories: `backend`, `frontend`, `database`, `mobile`, `devops`, `api`, `other`.

---

## Database Schema Overview

| Table | Purpose |
|-------|---------|
| `services` | Service offerings (5 default) |
| `projects` | Portfolio projects (11 default) |
| `technologies` | Tech stack showcase (30+ default) |
| `faqs` | FAQ accordion items (8 default) |
| `process_steps` | How-it-works steps (5 default) |
| `contact_info` | Single row: WhatsApp, call, location, hours |
| `site_settings` | Single row: site name, tagline, hero content |

All tables have:
- `is_active` boolean for soft delete
- `display_order` for custom sorting
- RLS policies: public read (active only), admin full access

---

## Accessibility Checklist

- [x] Skip link
- [x] Semantic landmarks (`<nav>`, `<main>`, `<section>`, `<footer>`)
- [x] Heading hierarchy (h1 → h2 → h3)
- [x] Labelled form inputs (`<label for="">` + `id`)
- [x] `aria-required`, `aria-invalid`, `aria-describedby`
- [x] Focus visible states on all interactive elements
- [x] Keyboard navigation (tab order, Escape closes menu/modal)
- [x] `prefers-reduced-motion` disables animations
- [x] `prefers-contrast: high` increases borders
- [x] ARIA attributes on menu, tabs, accordion, modals
- [x] Alt text / `aria-hidden` on decorative SVGs
- [x] Admin panel: proper form labels, ARIA dialog roles, focus trapping

---

## Performance

- **No external dependencies** except Google Fonts (preconnected) + Supabase JS SDK (ESM from CDN)
- **Inline SVGs** — no icon font or image requests
- **CSS-only animations** (transform/opacity only)
- **IntersectionObserver** for scroll reveals (no scroll listeners)
- **Throttled scroll handler** for nav background
- **Debounced form auto-save** to localStorage
- **requestIdleCallback** for non-critical work
- **Minimal JS** (~5KB gzipped for frontend, ~8KB for admin)

Target Lighthouse mobile: **90+**

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Uses modern CSS (custom properties, grid, flex, clamp) and JS (IntersectionObserver, fetch, optional chaining, ES modules). No polyfills included — add if you need IE11 support.

---

## License

© 2026 G & T Core. All rights reserved.

---

Built with vanilla HTML, CSS, and JavaScript. No frameworks. No build step. Dynamic content via Supabase. Just fast, accessible, conversion-focused code.