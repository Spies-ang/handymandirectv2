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
| `assets/js/hd-site.js` | All the behaviour, about 270 lines of plain JavaScript. No dependencies and no global names besides the optional `HD_submitFaq` hook, so it should sit fine next to jQuery. |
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
2. Put `shared/header.html` at the top of `<body>` and `shared/footer.html` at the bottom (inside or after your `<form runat="server">`, either works; `Site.Master.example` puts the footer inside and the script tag just after the form).
3. Put each file from `pages/` inside `ContentPlaceHolder1` of the matching page, and set the title and meta description from `page-list.csv`.

The trade, area and trade-in-area pages share three layouts, so if you prefer one template filled from your database, use any `pages/trade/*.html`, `pages/area/*.html` or `pages/area/*/*.html` file as the template and `page-list.csv` as the list of pages.

## Things to know

1. **Asset paths.** Everything points at `/assets/...`. If your files live under `/Content/`, a single find and replace of `/assets/` covers it.
2. **The stylesheet resets base styles.** `hd-site.css` includes Tailwind's reset, which changes default margins, headings and buttons site-wide. Pages that are not part of this redesign (login, dashboards) may look different if they load it. Simplest fix: load `hd-site.css` only on the redesigned pages, for example through a separate master page.
3. **No `<form>` tags inside the pages.** Web Forms only allows one form per page, so the two forms in this package are `<div data-hd-form>` blocks and their buttons are `type="button"`. They will never trigger a postback.
   - **Contractor application** (`/contractors`): opens WhatsApp with the application, exactly like the current design does. Nothing to wire up.
   - **"Ask a question"** (`/faq`): to save questions on your side, define `window.HD_submitFaq = function (data) { ... return promise; }` anywhere on the page (it is looked up when the button is clicked). `data` has `name`, `email` and `question`. Resolve the promise on success and reject it on failure; the form then shows "Question received!" or an error with a retry. Until that exists, it falls back to WhatsApp.
4. **Links to your existing pages.** These links point to pages that already exist on your side, so please map them to your real URLs (find and replace):

   | Link in this package | Should go to |
   | --- | --- |
   | `/signup` | Customer sign-up / post a job |
   | `/contractor/signup` | Contractor sign-up |
   | `/login` | Login |
   | `/book` (8 plain links on the city pages) | Post a job |
   | `/book?trade=builder` (and other trades) | Post a job, with that trade selected if possible |
   | `/book?tier=...&service=...&trade=...` (114 links on the pricing cards) | Post a job. `tier` is beginner, intermediate or master; `service` is the option picked (for example maintenance, instant, multiple-quotes, assessment). Keep the query string if your page can use it, otherwise just the trade. |

   External links (Hello Peter, Trustpilot, Google reviews via share.google, and the phone numbers 065 850 0989 and 081 753 3284) go to the live services and need no changes.

   The header always shows the logged-out state (Login and Sign Up). If you want the logged-in state there, swap those two buttons in `Site.Master` based on the session.
5. **URLs.** The new pages use `/trade/{trade}`, `/area/{city}` and `/area/{city}/{trade}`. The live site currently uses URLs like `/builder` and `/services/handyman`. To keep Google rankings, either keep the existing URLs for existing pages or add 301 redirects from the old URLs to the new ones.
6. **Images.** The trade page photos load from Unsplash (free to use). You can download them into `assets/images/` if you prefer to host them.
7. **Fonts.** DM Sans and Plus Jakarta Sans load from Google Fonts through the stylesheet.
8. **Titles and meta descriptions.** Titles match the React site (for example "Kitchen Services Near You | Handyman Direct"). Descriptions are the first paragraph of each page, cut to about 155 characters. Both are in `page-list.csv` and the `.aspx` directives; change them freely.
9. **.NET version.** The `MetaDescription` attribute in the Page directive needs ASP.NET 4.0 or later. On older versions, remove it and set the description in the master page instead.
10. **Fixed numbers.** The contractor, project and review counts on the home page are typed into the HTML. Update them there or fill them from your database.
11. **How the JavaScript finds things.** It only uses `data-hd-*` attributes (`data-hd-dd-toggle`, `data-hd-menu`, `data-hd-acc`, `data-hd-slider`, `data-hd-form` and so on), so you can change classes and structure freely as long as those attributes stay.

## Tested

Checked in Chromium on desktop (1280 px) and phone (360 and 390 px) on all 97 pages: dropdowns, mobile menu, hero location buttons and rotating word, reviews slider, FAQ accordions (one open at a time), the phone "Select a trade" list, contractor and FAQ form validation, keyboard use, wrapping every page in one `<form runat="server">` without anything triggering a postback, no sideways scrolling on phones, and no JavaScript errors.

Any questions, WhatsApp Ian.
