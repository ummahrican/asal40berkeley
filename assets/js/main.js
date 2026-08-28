/* ASAL 40 — interactivity: mobile nav, program tabs, scroll reveal,
   Arabic decrypt title + drifting Arabic-glyph field */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Arabic letterforms used for the decrypt effect and the glyph field
  var ARABIC = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");
  function pick() { return ARABIC[(Math.random() * ARABIC.length) | 0]; }

  /* ======================================================================
     Mobile navigation toggle
     ====================================================================== */
  var nav = document.querySelector("[data-nav]");
  var toggle = document.querySelector("[data-nav-toggle]");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", String(!open));
      toggle.setAttribute("aria-expanded", String(!open));
    });
    nav.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ======================================================================
     Program day tabs
     ====================================================================== */
  var tablist = document.querySelector("[data-tabs]");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll(".tab"));
    function select(tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
    }
    tablist.addEventListener("click", function (e) {
      var tab = e.target.closest(".tab");
      if (tab) select(tab);
    });
    tablist.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = e.key === "ArrowRight" ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
        tabs[next].focus();
        select(tabs[next]);
      }
    });
  }

  /* ======================================================================
     Scroll reveal
     ====================================================================== */
  (function () {
    var selectors = [
      ".section-head", ".hero-grid > *", ".grid > *", ".bignav > *",
      ".split > *", ".sched", ".steplist", ".notice", ".host-strip",
      ".stack", ".factcard", ".tags", ".tabs"
    ];
    var els = document.querySelectorAll(selectors.join(","));
    if (!els.length) return;

    var counts = new Map();
    els.forEach(function (el) {
      el.classList.add("reveal");
      var p = el.parentElement;
      var i = counts.get(p) || 0;
      el.style.transitionDelay = Math.min(i * 70, 280) + "ms";
      counts.set(p, i + 1);
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ======================================================================
     Decrypt title — letters resolve out of Arabic glyphs, left to right
     ====================================================================== */
  (function () {
    var nodes = document.querySelectorAll("[data-decrypt]");
    if (!nodes.length) return;
    // Real text stays available to assistive tech via the title's aria-label
    nodes.forEach(function (el) { el.setAttribute("aria-hidden", "true"); });

    // Arabic for the specific terms we reveal
    var AR = { arabic: "العربية", linguistics: "اللسانيات" };
    function arabicRun(n) { var s = ""; for (var i = 0; i < n; i++) s += pick(); return s; }

    var words = [];
    nodes.forEach(function (el) {
      var tokens = el.textContent.match(/\S+|\s+/g) || [];   // split into words and whitespace
      el.textContent = "";
      tokens.forEach(function (tok) {
        if (/^\s+$/.test(tok)) { el.appendChild(document.createTextNode(tok)); return; } // breakable space
        var ar = AR[tok.toLowerCase().replace(/[^a-z]/g, "")];
        var word = document.createElement("span"); word.className = "d-word";
        var en = document.createElement("span"); en.className = "d-en"; en.textContent = tok; // reserves width
        word.appendChild(en);
        if (ar && !reduceMotion) {
          var arEl = document.createElement("span"); arEl.className = "d-ar"; arEl.textContent = ar;
          word.appendChild(arEl);
          words.push({ word: word, ar: arEl, len: ar.length });
        } else {
          en.style.opacity = "1"; // no Arabic / reduced motion → just show the English
        }
        el.appendChild(word);
      });
    });

    if (!words.length) return;
    // Show each Arabic word, then "decode" it (letters shuffle) and resolve to English
    requestAnimationFrame(function () {
      words.forEach(function (o) { o.word.classList.add("lit"); });
    });
    words.forEach(function (o, i) {
      var hold = 400 + i * 380;                  // brief glimpse of the Arabic word, then decode
      setTimeout(function () {
        var ticks = 0;
        var id = setInterval(function () {
          o.ar.textContent = arabicRun(o.len);   // shuffle the connected Arabic — the decode
          if (++ticks >= 9) { clearInterval(id); o.word.classList.add("revealed"); }
        }, 80);
      }, hold);
    });
  })();

  /* ======================================================================
     Drifting Arabic-glyph field behind [data-particles] regions
     ====================================================================== */
  if (!reduceMotion) {
    document.querySelectorAll("[data-particles]").forEach(function (host) {
      initGlyphs(host, host.getAttribute("data-particles") === "dark" ? "dark" : "light");
    });
  }

  function initGlyphs(host, theme) {
    var canvas = document.createElement("canvas");
    canvas.className = "particles-canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.insertBefore(canvas, host.firstChild);
    var ctx = canvas.getContext("2d");

    var baseRGB = theme === "dark" ? "255,255,255" : "0,50,98";
    var goldRGB = "253,181,21";
    var baseA   = theme === "dark" ? 0.20 : 0.11;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, glyphs = [], raf = null;
    var mouse = { x: -9999, y: -9999 };

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function make() {
      return {
        x: Math.random() * w, y: Math.random() * h,
        size: rnd(28, 72), vy: -rnd(0.06, 0.24), vx: rnd(-0.06, 0.06),
        ch: pick(), gold: Math.random() < 0.16, a: rnd(0.5, 1), next: 0
      };
    }
    function resize() {
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var div = theme === "dark" ? 34000 : 19000;   // hero (light) is denser
      var cap = theme === "dark" ? 38 : 64;
      var target = Math.min(cap, Math.max(12, Math.round((w * h) / div)));
      glyphs = [];
      for (var i = 0; i < target; i++) glyphs.push(make());
    }
    function step(now) {
      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (var i = 0; i < glyphs.length; i++) {
        var g = glyphs[i];
        g.x += g.vx; g.y += g.vy;
        if (g.y < -g.size) { g.y = h + g.size; g.x = Math.random() * w; g.ch = pick(); g.next = 0; }
        if (g.x < -g.size) g.x = w + g.size; else if (g.x > w + g.size) g.x = -g.size;

        var dx = g.x - mouse.x, dy = g.y - mouse.y;
        var near = (dx * dx + dy * dy) < 14400; // within ~120px → "decoding"
        if (now >= g.next) {                    // swap glyph on a calm cadence, not every frame
          g.ch = pick();
          g.next = now + (near ? 150 : rnd(2400, 5600));
        }

        var alpha = Math.min(0.85, baseA * g.a * (near ? 3.2 : 1));
        ctx.font = g.size + 'px "Amiri", serif';
        ctx.fillStyle = "rgba(" + ((g.gold || near) ? goldRGB : baseRGB) + "," + alpha.toFixed(3) + ")";
        ctx.fillText(g.ch, g.x, g.y);
      }
      raf = requestAnimationFrame(step);
    }

    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    host.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { if (!raf) raf = requestAnimationFrame(step); }
          else if (raf) { cancelAnimationFrame(raf); raf = null; }
        });
      }, { threshold: 0 }).observe(host);
    } else {
      raf = requestAnimationFrame(step);
    }

    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
  }
})();
