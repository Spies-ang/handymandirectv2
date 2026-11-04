// Usage: node test.cjs <exportDir> <shotDir>
const path = require("path");
const { chromium } = require(process.env.PW_NODE_MODULES ? path.join(process.env.PW_NODE_MODULES, "playwright") : "playwright");
const [dir, shots] = process.argv.slice(2);
const url = (r) => "file://" + path.join(dir, "preview", r, "index.html");
const results = [];
const check = (name, ok, extra = "") => { results.push((ok ? "PASS " : "FAIL ") + name + (extra ? " (" + extra + ")" : "")); };

(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ["--headless=new"] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/^https?:/, (r) => r.abort()); // offline: no fonts or Unsplash images
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });

  // Home: dropdown, hero location, slider
  await page.goto(url(""));
  await page.click("[data-hd-dd-toggle]");
  check("Trades dropdown opens", await page.isVisible(".hd-dd-panel a[href*='trade/builder']"));
  await page.mouse.click(10, 600);
  check("Dropdown closes on outside click", !(await page.isVisible(".hd-dd-panel")));
  await page.click("[data-hd-loc='in Durban']");
  check("Hero location switches", (await page.textContent("[data-hd-loc-suffix]")) === "in Durban");
  await page.click("[data-hd-next]");
  await page.waitForTimeout(500);
  check("Reviews slider moves", (await page.getAttribute("[data-hd-slider-track]", "style")).includes("-100%"));
  await page.waitForTimeout(1900);
  check("Hero word rotates", (await page.textContent("[data-hd-rotate]")) !== "Tradesmen");
  await page.screenshot({ path: shots + "/home-desktop.png", fullPage: true });

  // FAQ accordion (one open at a time)
  await page.goto(url("faq"));
  const triggers = await page.$$("[data-hd-acc]");
  await triggers[0].click(); await page.waitForTimeout(250);
  const c0 = await triggers[0].getAttribute("aria-controls");
  check("Accordion opens", await page.isVisible("#" + CSS_escape(c0)));
  await triggers[1].click(); await page.waitForTimeout(300);
  check("Accordion closes the previous one", !(await page.isVisible("#" + CSS_escape(c0))));
  check("FAQ answers exist in the HTML (" + triggers.length + " questions)", triggers.length > 5);

  // Contractor form validation
  await page.goto(url("contractors"));
  await page.fill("#name", "Test Person");
  await page.selectOption("#trade-select", "Plumber");
  await page.fill("#exp", "5");
  await page.fill("#loc", "Hatfield, Pretoria");
  await page.fill("#cmobile", "12345");
  await page.click("[data-hd-submit]");
  check("Contractor form rejects a bad mobile number", await page.isVisible("[data-hd-error='mobile']"));

  // Trade-in-city page links resolve inside the preview
  await page.goto(url("area/cape-town/plumber"));
  const href = await page.getAttribute("header a[href*='index.html']", "href");
  check("Preview links are relative", !!href && !href.startsWith("/"), href);

  // Phone: mobile menu, nav select, no sideways scroll
  const phone = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.route(/^https?:/, (r) => r.abort());
  const p2 = await phone.newPage();
  p2.on("pageerror", (e) => errors.push(e.message));
  for (const r of ["", "faq", "contractors", "trade/builder", "area/pretoria", "area/durban/electrician"]) {
    await p2.goto(url(r));
    const sw = await p2.evaluate(() => document.documentElement.scrollWidth);
    check("No sideways scroll on phone: /" + r, sw <= 390, "width " + sw);
  }
  await p2.goto(url(""));
  await p2.click("[data-hd-menu-toggle]");
  check("Mobile menu opens", await p2.isVisible("[data-hd-menu] a[href*='faq']"));
  check("Mobile select lists trades", (await p2.$$("select[data-hd-nav] option")).length === 19);
  await p2.click("[data-hd-menu-toggle]");
  check("Mobile menu closes", !(await p2.isVisible("[data-hd-menu]")));
  await p2.screenshot({ path: shots + "/home-phone.png", fullPage: false });
  await p2.goto(url("area/durban/electrician"));
  await p2.screenshot({ path: shots + "/tradecity-phone.png", fullPage: true });

  check("No JavaScript errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  console.log(results.join("\n"));
  await b.close();
})();

function CSS_escape(id) { return id.replace(/([:.])/g, "\\$1"); }
