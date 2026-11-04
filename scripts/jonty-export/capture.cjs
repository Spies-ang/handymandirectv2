// Usage: node capture.cjs <baseUrl> <outJson>
const fs = require("fs");
const path = require("path");
const { chromium } = require(process.env.PW_NODE_MODULES ? path.join(process.env.PW_NODE_MODULES, "playwright") : "playwright");

const trades = ["builder","carpenter","electrician","handyman","painter","paver","plasterer","plumber","renovator","roofer","tiler","welder","bathroom","kitchen","door","home-repairs","property-maintenance","contractor"];
const cities = ["pretoria","johannesburg","durban","cape-town"];
const routes = ["/", "/faq", "/contractors",
  ...trades.map((t) => `/trade/${t}`),
  ...cities.map((c) => `/area/${c}`),
  ...cities.flatMap((c) => trades.map((t) => `/area/${c}/${t}`))];

(async () => {
  const [base, out] = process.argv.slice(2);
  const normalize = fs.readFileSync(path.join(__dirname, "normalize.js"), "utf8");
  const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ["--headless=new"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route(/supabase\.co/, (r) => r.abort());
  const results = [];
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: "load" });
    await page.waitForSelector("footer", { timeout: 15000 });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const t = document.querySelector("header button[aria-label='Open menu']");
      window.__hdMenuIcon = t.innerHTML; t.setAttribute("data-hd-menu-toggle", ""); t.click();
    });
    await page.waitForTimeout(150);
    await page.evaluate(() => { window.__hdCloseIcon = document.querySelector("[data-hd-menu-toggle]").innerHTML; });
    const res = await page.evaluate(normalize);
    res.route = r;
    if (res.notes.length) console.log(r, res.notes.join("; "));
    results.push(res);
  }
  fs.writeFileSync(out, JSON.stringify(results));
  console.log("captured", results.length);
  await browser.close();
})();
