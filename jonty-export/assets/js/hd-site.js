/*!
 * HandymanDirect site behaviour (v1, November 2026, Solusite Media)
 * Plain JavaScript, no dependencies. Works with or without jQuery on the page.
 * Every feature is driven by data-hd-* attributes in the HTML, so nothing here
 * depends on page structure or class names.
 */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "27817533284"; // used by the contractor form and the FAQ fallback

  function onReady(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }
  function all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function swapClasses(el, remove, add) {
    remove.split(" ").forEach(function (c) { if (c) el.classList.remove(c); });
    add.split(" ").forEach(function (c) { if (c) el.classList.add(c); });
  }

  /* ---------- header dropdowns (Trades, Sign Up) ---------- */
  function initDropdowns() {
    var toggles = all("[data-hd-dd-toggle]");
    function closeAll(except) {
      toggles.forEach(function (t) {
        if (t === except) return;
        t.setAttribute("aria-expanded", "false");
        var p = t.parentNode.querySelector(".hd-dd-panel");
        if (p) p.hidden = true;
      });
    }
    toggles.forEach(function (t) {
      t.addEventListener("click", function (e) {
        e.stopPropagation();
        var panel = t.parentNode.querySelector(".hd-dd-panel");
        var open = t.getAttribute("aria-expanded") === "true";
        closeAll(t);
        t.setAttribute("aria-expanded", open ? "false" : "true");
        panel.hidden = open;
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".hd-dd")) closeAll(null);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(null); });
  }

  /* ---------- mobile menu ---------- */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-hd-menu-toggle]");
    var menu = document.querySelector("[data-hd-menu]");
    if (!toggle || !menu) return;
    function set(open) {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      var o = toggle.querySelector("[data-hd-icon-open]"), c = toggle.querySelector("[data-hd-icon-close]");
      if (o) o.hidden = open;
      if (c) c.hidden = !open;
    }
    toggle.addEventListener("click", function () { set(menu.hidden); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) set(false); });
    all("a", menu).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
  }

  /* ---------- home hero: rotating word + location buttons ---------- */
  function initHero() {
    var word = document.querySelector("[data-hd-rotate]");
    if (word) {
      var words = word.getAttribute("data-hd-rotate").split("|"), i = 0;
      setInterval(function () {
        word.style.opacity = "0";
        word.style.transform = "translateY(-8px)";
        setTimeout(function () {
          i = (i + 1) % words.length;
          word.textContent = words[i];
          word.style.opacity = "1";
          word.style.transform = "translateY(0)";
        }, 300);
      }, 1500);
    }
    var suffix = document.querySelector("[data-hd-loc-suffix]");
    var active = "bg-primary text-primary-foreground border-primary";
    var idle = "bg-background text-foreground border-border hover:border-primary";
    var buttons = all("[data-hd-loc]");
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        buttons.forEach(function (o) { swapClasses(o, active, idle); o.setAttribute("aria-pressed", "false"); });
        swapClasses(b, idle, active);
        b.setAttribute("aria-pressed", "true");
        if (suffix) suffix.textContent = b.getAttribute("data-hd-loc");
      });
    });
  }

  /* ---------- reviews slider ---------- */
  function initSliders() {
    all("[data-hd-slider]").forEach(function (root) {
      var track = root.querySelector("[data-hd-slider-track]");
      var dots = all("[data-hd-dot]", root);
      var count = dots.length || (track ? track.children.length : 0);
      if (!track || !count) return;
      var current = 0, timer = null, startX = null;
      function goTo(n) {
        current = (n + count) % count;
        track.style.transform = "translateX(-" + current * 100 + "%)";
        dots.forEach(function (d, k) {
          swapClasses(d, k === current ? "bg-muted-foreground/30" : "bg-primary scale-125",
                         k === current ? "bg-primary scale-125" : "bg-muted-foreground/30");
        });
      }
      function restart() { clearInterval(timer); timer = setInterval(function () { goTo(current + 1); }, 4000); }
      var prev = root.querySelector("[data-hd-prev]"), next = root.querySelector("[data-hd-next]");
      if (prev) prev.addEventListener("click", function () { goTo(current - 1); restart(); });
      if (next) next.addEventListener("click", function () { goTo(current + 1); restart(); });
      dots.forEach(function (d) {
        d.addEventListener("click", function () { goTo(parseInt(d.getAttribute("data-hd-dot"), 10)); restart(); });
      });
      track.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener("touchend", function (e) {
        if (startX === null) return;
        var diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); restart(); }
        startX = null;
      });
      restart();
    });
  }

  /* ---------- FAQ accordions (one open at a time per group) ---------- */
  function initAccordions() {
    function setState(trigger, open) {
      var heading = trigger.parentNode;          // <h3> around the button
      var item = heading && heading.parentNode;  // the accordion item
      var content = document.getElementById(trigger.getAttribute("aria-controls"));
      if (!content) return;
      var state = open ? "open" : "closed";
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      trigger.setAttribute("data-state", state);
      if (heading && heading.setAttribute) heading.setAttribute("data-state", state);
      if (item && item.setAttribute) item.setAttribute("data-state", state);
      if (open) {
        content.hidden = false;
        content.style.setProperty("--radix-accordion-content-height", content.scrollHeight + "px");
        content.setAttribute("data-state", "open");
      } else {
        content.style.setProperty("--radix-accordion-content-height", content.scrollHeight + "px");
        content.setAttribute("data-state", "closed");
        setTimeout(function () { if (content.getAttribute("data-state") === "closed") content.hidden = true; }, 200);
      }
    }
    all("[data-hd-acc]").forEach(function (t) {
      t.addEventListener("click", function () {
        var open = t.getAttribute("aria-expanded") === "true";
        var group = t.closest("[data-hd-acc-root]");
        if (group && !open) {
          all("[data-hd-acc][aria-expanded='true']", group).forEach(function (o) { setState(o, false); });
        }
        setState(t, !open);
      });
    });
  }

  /* ---------- "Select a trade" dropdown on phones ---------- */
  function initNavSelects() {
    all("select[data-hd-nav]").forEach(function (s) {
      s.addEventListener("change", function () { if (s.value) window.location.href = s.value; });
    });
  }

  /* ---------- forms (contractor application, FAQ question) ---------- */
  var SA_PHONE = /^(0\d{9}|\+27\d{9})$/;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function fieldValues(form) {
    var data = {};
    all("input[name], select[name], textarea[name]", form).forEach(function (el) { data[el.name] = el.value.trim(); });
    return data;
  }
  function requiredOk(form) {
    var fields = all("[required]", form);
    fields.forEach(function (f) { f.setCustomValidity(f.value.trim() ? "" : "Please fill in this field."); });
    for (var k = 0; k < fields.length; k++) {
      if (!fields[k].checkValidity()) { fields[k].reportValidity(); return false; }
    }
    return true;
  }
  function showError(form, field, msg) {
    var p = form.querySelector("[data-hd-error='" + field + "']");
    if (p) { p.textContent = msg || ""; p.hidden = !msg; }
  }
  function finish(form) {
    form.hidden = true;
    var done = form.nextElementSibling;
    if (done && done.hasAttribute("data-hd-form-done")) done.hidden = false;
  }

  function submitContractor(form) {
    if (!requiredOk(form)) return;
    var d = fieldValues(form), bad = false;
    if (!SA_PHONE.test(d.mobile.replace(/\s/g, ""))) { showError(form, "mobile", "Please enter a valid South African mobile number."); bad = true; }
    else showError(form, "mobile", "");
    if (d.email && !EMAIL.test(d.email)) { showError(form, "email", "Please enter a valid email address."); bad = true; }
    else showError(form, "email", "");
    if (bad) return;
    var e = encodeURIComponent;
    var msg = "Contractor Application:%0A%0AName: " + e(d.name) + "%0ATrade: " + e(d.trade) + "%0ALocation: " + e(d.location) +
      "%0AExperience: " + e(d.experience) + " years%0AMobile: " + e(d.mobile) + "%0AEmail: " + e(d.email) + "%0AAbout: " + e(d.about);
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + msg, "_blank");
    var done = form.nextElementSibling;
    if (done && done.hasAttribute("data-hd-form-done")) {
      done.innerHTML = '<p class="font-medium text-foreground mb-1">Almost done</p>' +
        '<p class="text-sm text-muted-foreground">Your application has opened in WhatsApp. Press send there and our team will be in touch.</p>';
    }
    finish(form);
  }

  function submitFaq(form, button) {
    if (!requiredOk(form)) return;
    var d = fieldValues(form);
    if (!EMAIL.test(d.email)) { showError(form, "form", "Please enter a valid email address."); return; }
    showError(form, "form", "");
    // Hook for the site's own back end: define window.HD_submitFaq = function (data) { return Promise }
    if (typeof window.HD_submitFaq === "function") {
      var label = button.textContent;
      button.disabled = true; button.textContent = "Sending...";
      new Promise(function (ok) { ok(window.HD_submitFaq(d)); }).then(function () { finish(form); })
        .catch(function () { showError(form, "form", "Something went wrong. Please try again."); })
        .then(function () { button.disabled = false; button.textContent = label; });
      return;
    }
    // Fallback until the back end is wired up: send the question on WhatsApp.
    var done = form.nextElementSibling;
    if (done && done.hasAttribute("data-hd-form-done")) {
      done.innerHTML = '<p class="font-medium text-foreground mb-1">Almost done</p>' +
        '<p class="text-sm text-muted-foreground">Your question has opened in WhatsApp. Press send there and we\'ll reply as soon as we can.</p>';
    }
    var msg = "FAQ question:%0A%0AName: " + encodeURIComponent(d.name) + "%0AEmail: " + encodeURIComponent(d.email) +
      "%0AQuestion: " + encodeURIComponent(d.question);
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + msg, "_blank");
    finish(form);
  }

  function initForms() {
    all("[data-hd-form]").forEach(function (form) {
      var kind = form.getAttribute("data-hd-form");
      var button = form.querySelector("[data-hd-submit]");
      if (!button) return;
      button.addEventListener("click", function () {
        if (kind === "contractor-application") submitContractor(form);
        else if (kind === "faq-question") submitFaq(form, button);
      });
      all("input, textarea, select", form).forEach(function (el) {
        el.addEventListener("input", function () { if (el.name) showError(form, el.name, ""); showError(form, "form", ""); });
      });
      all("input", form).forEach(function (el) {
        el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); button.click(); } });
      });
    });
  }

  onReady(function () {
    initDropdowns();
    initMobileMenu();
    initHero();
    initSliders();
    initAccordions();
    initNavSelects();
    initForms();
  });
})();
