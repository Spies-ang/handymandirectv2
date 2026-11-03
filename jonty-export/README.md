# HandymanDirect website: plain HTML, CSS and JS for ASP.NET

Prepared by Ian Spies (Solusite Media), November 2026, from the approved redesign.

This package is the redesigned public website (97 pages) converted from React into plain HTML, CSS and JavaScript, so it can be dropped into the existing ASP.NET Web Forms site. There is no React, no build step and no back end in it.

## Open it first

Open `preview/index.html` in any browser. Every page and link works offline, so you can click through the whole site exactly as it will look.

## What's inside

| Folder or file | What it is |
| --- | --- |
| `shared/header.html` | The site header (logo, menu, Trades dropdown, Login, Sign Up, mobile menu). Identical on every page. |
| `shared/footer.html` | The footer, the floating WhatsApp button and the one script tag. Identical on every page. |
| `shared/head.html` | The `<link>` tags for the stylesheets and favicon. |
| `pages/` | The content of each page only (the `<main>` element), one file per page. This is what goes inside `ContentPlaceHolder1`. |
| `aspnet/Site.Master.example` | A ready master page built from the three shared files. |
| `aspnet/Pages/` | One `.aspx` page per URL, already pointing at `~/Site.Master` and `ContentPlaceHolder1`, with its own title and meta description. |
| `assets/css/hd-site.css` | All the styling (compiled Tailwind CSS, about 70 KB). |
| `assets/css/hd-extras.css` | A few extra styles for the dropdowns and selects. |
| `assets/js/hd-site.js` | All the behaviour, about 250 lines of plain JavaScript. No dependencies; it runs fine next to jQuery. |
| `assets/images/` | Logo, white footer logo, favicon. |
| `preview/` | Full standalone pages for checking only. Not for uploading. |
| `page-list.csv` | Every page: URL, content file, `.aspx` file, title and meta description. |

## Two ways to install

**A. Use the master page as it is (quickest).**
1. Copy `assets/` to the site root (or rename the paths, see below).
2. Use `aspnet/Site.Master.example` as `Site.Master` (or merge it into the existing one).
3. Copy `aspnet/Pages/` into the site and map the URLs (see "URLs").

**B. Use your own master page.**
1. Put the contents of `shared/head.html` in `<head>`.
2. Put `shared/header.html` at the top of `<body>` and `shared/footer.html` at the bottom, inside your `<form runat="server">`.
3. Put each file from `pages/` inside `ContentPlaceHolder1` of the matching page, and set the title and meta description from `page-list.csv`.

The trade, area and trade-in-area pages share three layouts, so if you prefer one template filled from your database, use any `pages/trade/*.html`, `pages/area/*.html` or `pages/area/*/*.html` file as the template and `page-list.csv` as the list of pages.

## Things to know

1. **Asset paths.** Everything points at `/assets/...`. If your files live under `/Content/`, a single find and replace of `/assets/` covers it.
2. **The stylesheet resets base styles.** `hd-site.css` includes Tailwind's reset, which changes default margins, headings and buttons site-wide. Pages that are not part of this redesign (login, dashboards) may look different if they load it. Simplest fix: load `hd-site.css` only on the redesigned pages, for example through a separate master page.
3. **No `<form>` tags inside the pages.** Web Forms only allows one form per page, so the two forms in this package are `<div data-hd-form>` blocks and their buttons are `type="button"`. They will never trigger a postback.
   - **Contractor application** (`/contractors`): opens WhatsApp with the application, exactly like the current design does. Nothing to wire up.
   - **"Ask a question"** (`/faq`): to save questions on your side, define `window.HD_submitFaq = function (data) { ... return promise; }` before `hd-site.js` loads. `data` has `name`, `email` and `question`. Until that exists, it falls back to WhatsApp.
4. **Links to your existing pages.** These links point to pages that already exist on your side, so please map them to your real URLs (find and replace):

   | Link in this package | Should go to |
   | --- | --- |
   | `/signup` | Customer sign-up / post a job |
   | `/contractor/signup` | Contractor sign-up |
   | `/login` | Login |
   | `/book?trade=builder` (and other trades) | Post a job, with that trade selected if possible |
   | `/blog` | Advice and Tips |

   The header always shows the logged-out state (Login and Sign Up). If you want the logged-in state there, swap those two buttons in `Site.Master` based on the session.
5. **URLs.** The new pages use `/trade/{trade}`, `/area/{city}` and `/area/{city}/{trade}`. The live site currently uses URLs like `/builder` and `/services/handyman`. To keep Google rankings, either keep the existing URLs for existing pages or add 301 redirects from the old URLs to the new ones.
6. **Images.** The trade page photos load from Unsplash (free to use). You can download them into `assets/images/` if you prefer to host them.
7. **Fonts.** DM Sans and Plus Jakarta Sans load from Google Fonts through the stylesheet.
8. **Fixed numbers.** The contractor, project and review counts on the home page are typed into the HTML. Update them there or fill them from your database.
9. **How the JavaScript finds things.** It only uses `data-hd-*` attributes (`data-hd-dd-toggle`, `data-hd-menu`, `data-hd-acc`, `data-hd-slider`, `data-hd-form` and so on), so you can change classes and structure freely as long as those attributes stay.

## Tested

Checked in Chromium on desktop (1280 px) and phone (390 px): dropdowns, mobile menu, hero location buttons and rotating word, reviews slider, FAQ accordions (one open at a time), the phone "Select a trade" list, contractor form validation, no sideways scrolling on phones, and no JavaScript errors.

Any questions, WhatsApp Ian.
