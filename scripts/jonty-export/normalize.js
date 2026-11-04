(() => {
  const root = document.getElementById("root");
  const notes = [];
  const $$ = (sel, el = root) => Array.from(el.querySelectorAll(sel));
  const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
  const make = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const toAnchor = (btn, href) => {
    const a = document.createElement("a");
    a.href = href; a.className = btn.className; a.innerHTML = btn.innerHTML;
    btn.replaceWith(a); return a;
  };
  const stripRadix = (el) => {
    [el, ...el.querySelectorAll("*")].forEach((n) => {
      Array.from(n.attributes).forEach((at) => {
        if (at.name.startsWith("data-radix")) n.removeAttribute(at.name);
      });
    });
  };

  /* ---------- header ---------- */
  const header = root.querySelector("header");
  const toggle = header.querySelector("[data-hd-menu-toggle]");
  const panel = Array.from(header.children).find((c) => c.tagName === "DIV" && c.className.includes("md:hidden"));
  const tradeLinks = panel ? $$("a[href^='/trade/']", panel).map((a) => ({ href: a.getAttribute("href"), name: txt(a) })) : [];
  if (panel) { panel.setAttribute("hidden", ""); panel.setAttribute("data-hd-menu", ""); }
  else notes.push("mobile menu panel not found");
  if (toggle) {
    toggle.setAttribute("type", "button");
    toggle.setAttribute("aria-label", "Open menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = window.__hdMenuIcon + window.__hdCloseIcon.replace("<svg", "<svg hidden data-hd-icon-close");
    toggle.querySelector("svg").setAttribute("data-hd-icon-open", "");
  }

  const ddPanel = (items) =>
    '<div class="hd-dd-panel" hidden>' + items.map((i) => `<a class="hd-dd-item" href="${i.href}">${i.name}</a>`).join("") + "</div>";
  const makeDropdown = (btn, items, align) => {
    if (!btn) { notes.push("dropdown trigger missing"); return; }
    const wrap = make(`<div class="hd-dd hd-dd-${align}"></div>`);
    const b = document.createElement("button");
    b.type = "button"; b.className = btn.className; b.innerHTML = btn.innerHTML;
    b.setAttribute("data-hd-dd-toggle", ""); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-haspopup", "true");
    btn.replaceWith(wrap); wrap.appendChild(b); wrap.insertAdjacentHTML("beforeend", ddPanel(items));
  };
  const nav = header.querySelector("nav");
  makeDropdown(nav && $$("button", nav).find((b) => txt(b).startsWith("Trades")), tradeLinks, "center");
  makeDropdown($$("button", header).find((b) => txt(b).startsWith("Sign Up") && !b.closest("[data-hd-menu]")),
    [{ href: "/signup", name: "I need a handyman" }, { href: "/contractor/signup", name: "I'm a contractor" }], "end");

  /* ---------- hero (home page) ---------- */
  const h1 = root.querySelector("main h1, h1");
  const rot = h1 && h1.querySelector("span[style*='opacity']");
  if (rot) {
    rot.setAttribute("data-hd-rotate", "Tradesmen|Contractors|Handymen");
    rot.textContent = "Tradesmen";
    rot.style.opacity = "1"; rot.style.transform = "translateY(0px)";
    const suffix = h1.querySelector("span.text-primary");
    if (suffix) { suffix.setAttribute("data-hd-loc-suffix", ""); suffix.textContent = "Near You"; }
    const locs = { "All Areas": "Near You", Pretoria: "in Pretoria", Johannesburg: "in Johannesburg", Durban: "in Durban", "Cape Town": "in Cape Town" };
    const active = "bg-primary text-primary-foreground border-primary";
    const idle = "bg-background text-foreground border-border hover:border-primary";
    $$("button").filter((b) => locs[txt(b)] !== undefined).forEach((b, i) => {
      b.type = "button"; b.setAttribute("data-hd-loc", locs[txt(b)]);
      b.className = b.className.replace(active, "").replace(idle, "").trim() + " " + (i === 0 ? active : idle);
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    });
  }

  /* ---------- buttons that navigated in React ---------- */
  const navButtons = { "Post a Job": "/signup", "Join as a Contractor": "/contractor/signup" };
  $$("main button").forEach((b) => {
    const label = txt(b);
    if (navButtons[label]) toAnchor(b, navButtons[label]);
  });

  /* ---------- <a><button/></a> -> styled <a> (valid HTML, same look) ---------- */
  $$("a > button").forEach((b) => {
    const a = b.parentElement;
    if (a.children.length !== 1) return;
    a.className = (a.className + " " + b.className).trim();
    a.innerHTML = b.innerHTML;
  });

  /* ---------- testimonials slider ---------- */
  const track = $$("div[style*='translateX']")[0];
  if (track) {
    track.setAttribute("data-hd-slider-track", "");
    track.style.transform = "translateX(-0%)";
    const section = track.closest("section");
    section.setAttribute("data-hd-slider", "");
    const prev = section.querySelector("button[aria-label='Previous']");
    const next = section.querySelector("button[aria-label='Next']");
    if (prev) { prev.type = "button"; prev.setAttribute("data-hd-prev", ""); }
    if (next) { next.type = "button"; next.setAttribute("data-hd-next", ""); }
    $$("button[aria-label^='Go to slide']", section).forEach((d, i) => {
      d.type = "button"; d.setAttribute("data-hd-dot", String(i));
      d.className = d.className.replace("bg-primary scale-125", "").replace("bg-muted-foreground/30", "").trim() + " " + (i === 0 ? "bg-primary scale-125" : "bg-muted-foreground/30");
    });
  }

  /* ---------- accordions ---------- */
  $$("button[aria-controls][data-state]").forEach((t) => {
    t.type = "button"; t.setAttribute("data-hd-acc", "");
    // Radix structure: item <div> > <h3> > trigger <button>
    const item = t.parentElement && t.parentElement.parentElement;
    if (item && item.parentElement) item.parentElement.setAttribute("data-hd-acc-root", "");
  });

  // Closed accordion answers start hidden (they were force-mounted so the text exists in the HTML)
  $$("[data-hd-acc]").forEach((t) => {
    const c = document.getElementById(t.getAttribute("aria-controls"));
    if (c && t.getAttribute("aria-expanded") !== "true") { c.setAttribute("hidden", ""); c.setAttribute("data-state", "closed"); }
  });

  /* ---------- selects (Radix -> native) ---------- */
  const contractorTrades = ["Builder", "Carpenter", "Electrician", "Handyman", "Painter", "Paver", "Plasterer", "Plumber", "Renovator", "Roofer", "Tiler", "Welder"];
  $$("select[aria-hidden='true']").forEach((s) => s.remove());
  $$("button[role='combobox']").forEach((cb) => {
    const sel = document.createElement("select");
    sel.className = cb.className + " hd-select";
    if (cb.id === "trade-select") {
      sel.id = "trade-select"; sel.name = "trade"; sel.required = true;
      sel.innerHTML = '<option value="">Select trade</option>' + contractorTrades.map((t) => `<option value="${t}">${t}</option>`).join("");
    } else {
      sel.setAttribute("data-hd-nav", ""); sel.setAttribute("aria-label", "Select a trade");
      sel.innerHTML = '<option value="">Select a trade...</option>' + tradeLinks.map((t) => `<option value="${t.href}">${t.name}</option>`).join("");
    }
    cb.replaceWith(sel);
  });

  /* ---------- forms ---------- */
  const names = { name: "name", exp: "experience", loc: "location", cmobile: "mobile", cemail: "email", about: "about",
    "faq-name": "name", "faq-email": "email", "faq-question": "question" };
  $$("form").forEach((f) => {
    const kind = f.querySelector("#faq-name") ? "faq-question" : "contractor-application";
    const d = document.createElement("div");
    d.className = f.className; d.innerHTML = f.innerHTML; d.setAttribute("data-hd-form", kind);
    f.replaceWith(d);
    $$("input, textarea, select", d).forEach((el) => { if (names[el.id]) el.name = names[el.id]; });
    const submit = d.querySelector("button[type='submit']");
    if (submit) { submit.type = "button"; submit.setAttribute("data-hd-submit", ""); submit.removeAttribute("disabled"); }
    const errorAfter = (id, field) => {
      const el = d.querySelector("#" + id);
      if (el) el.insertAdjacentHTML("afterend", `<p class="text-xs text-destructive" data-hd-error="${field}" hidden></p>`);
    };
    if (kind === "contractor-application") { errorAfter("cmobile", "mobile"); errorAfter("cemail", "email"); }
    else { submit && submit.insertAdjacentHTML("beforebegin", '<p class="text-sm text-destructive" data-hd-error="form" hidden></p>'); }
    const done = kind === "faq-question"
      ? '<div class="rounded-xl border bg-primary/5 p-6 text-center" data-hd-form-done hidden><p class="font-medium text-foreground mb-1">Question received!</p><p class="text-sm text-muted-foreground">We\'ll follow up at the email address you provided.</p></div>'
      : '<div class="rounded-xl border bg-primary/5 p-6 text-center" data-hd-form-done hidden><p class="font-medium text-foreground mb-1">Application sent!</p><p class="text-sm text-muted-foreground">Thanks for applying. Our team will be in touch on WhatsApp.</p></div>';
    d.insertAdjacentHTML("afterend", done);
  });

  /* ---------- leftovers ---------- */
  const leftovers = $$("main button").filter((b) => !b.matches("[data-hd-acc],[data-hd-loc],[data-hd-prev],[data-hd-next],[data-hd-dot],[data-hd-submit]"));
  leftovers.forEach((b) => notes.push("unhandled button: " + txt(b)));
  stripRadix(root);

  const wa = root.querySelector("a[aria-label='Chat on WhatsApp']");
  const main = root.querySelector("main");
  const footer = root.querySelector("footer");
  const firstP = main && $$("p", main).map(txt).find((t) => t.length > 60);
  return {
    header: header.outerHTML,
    footer: footer ? footer.outerHTML : "",
    whatsapp: wa ? wa.outerHTML : "",
    main: main ? main.outerHTML : "",
    h1: h1 ? txt(h1) : "",
    firstP: firstP || "",
    title: document.title,
    notes,
  };
})()
