/* ============================================================
   Alok Portfolio — app.js
   Motion per design-system/alok-portfolio/MOTION.md:
   - Signature ease: cubic-bezier(0.22, 1, 0.36, 1) (CSS handles curves)
   - Reveals play ONCE, 60ms stagger, ≤24px travel
   - One hero moment; everything else is micro
   - prefers-reduced-motion => final state immediately, canvas frozen
   ============================================================ */
(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reducedMotion = motionQuery.matches;

  motionQuery.addEventListener("change", function (e) {
    reducedMotion = e.matches;
    if (reducedMotion) freezeAmbient();
  });

  /* ----------------------------------------------------------
     Theme toggle (both themes designed together; persisted)
     ---------------------------------------------------------- */
  var themeToggle = document.getElementById("theme-toggle");
  var root = document.documentElement;

  function storedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeToggle) {
      var next = theme === "light" ? "dark" : "light";
      themeToggle.setAttribute("aria-label", "Switch to " + next + " theme");
    }
    paintAmbient();
  }

  var saved = storedTheme();
  if (saved === "light" || saved === "dark") {
    applyTheme(saved);
  } else {
    applyTheme(window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isLight = root.getAttribute("data-theme") === "light";
      var next = isLight ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
    });
  }

  /* ----------------------------------------------------------
     Mobile navigation (disclosure: aria-expanded, Escape, outside click)
     ---------------------------------------------------------- */
  var burger = document.getElementById("nav-burger");
  var menu = document.getElementById("nav-menu");

  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        burger.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (menu.classList.contains("is-open") &&
          !e.target.closest("#nav-menu") &&
          !e.target.closest("#nav-burger")) {
        closeMenu();
      }
    });
  }

  /* ----------------------------------------------------------
     Hero staging (650ms enters, 90ms step) — the one "wow"
     ---------------------------------------------------------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var steps = hero.querySelectorAll("[data-hero-step]");
    steps.forEach(function (el, i) {
      el.style.setProperty("--hero-delay", (120 + i * 90) + "ms");
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.classList.add("is-ready");
      });
    });
  }

  /* ----------------------------------------------------------
     Scroll reveals — one-time, 60ms stagger within groups
     ---------------------------------------------------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (reducedMotion) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else if ("IntersectionObserver" in window) {
    // Stagger index: count position among reveal siblings in the same parent
    var groupCount = new Map();
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      var idx = groupCount.get(parent) || 0;
      // Cap at 8 steps (~700ms) so the tail never feels laggy
      var delay = Math.min(idx, 8) * 60;
      el.style.setProperty("--reveal-delay", delay + "ms");
      groupCount.set(parent, idx + 1);
    });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target); // play once — never reverse
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ----------------------------------------------------------
     Stat count-up (900ms, signature ease via eased progress)
     ---------------------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reducedMotion) {
      el.textContent = String(target);
      return;
    }
    var duration = 900;
    var start = null;
    function easeOutQuint(t) { return 1 - Math.pow(1 - t, 5); }
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      el.textContent = String(Math.round(target * easeOutQuint(p)));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ----------------------------------------------------------
     Nav active state (aria-current on the section in view)
     ---------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var sectionIds = navLinks.map(function (a) {
    return a.getAttribute("href").slice(1);
  });
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) {
            var match = a.getAttribute("href") === "#" + entry.target.id;
            if (match) {
              a.setAttribute("aria-current", "true");
            } else {
              a.removeAttribute("aria-current");
            }
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(function (s) { activeObserver.observe(s); });
  }

  /* ----------------------------------------------------------
     Ambient hero canvas — the "Texture" layer (MOTION.md)
     Deterministic drift (pure function of t), low contrast,
     paused offscreen/hidden, one static frame under reduced motion.
     ---------------------------------------------------------- */
  var canvas = document.getElementById("hero-canvas");
  var ambient = { raf: 0, running: false, t0: null };

  function seededRandom(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildPoints(w, h) {
    var count = w < 640 ? 26 : w < 1024 ? 42 : 64;
    var rand = seededRandom(20261210); // fixed seed: same world every load
    var pts = [];
    for (var i = 0; i < count; i++) {
      pts.push({
        x: rand() * w,
        y: rand() * h,
        r: 1 + rand() * 1.6,
        // slow sine drift: period 8-14s (>=8s loop per MOTION.md)
        ax: 8 + rand() * 10,
        ay: 9 + rand() * 11,
        px: rand() * Math.PI * 2,
        py: rand() * Math.PI * 2
      });
    }
    return pts;
  }

  var points = [];

  function drawFrame(w, h, t) {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    var isLight = document.documentElement.getAttribute("data-theme") === "light";
    var dotColor = isLight ? "37, 99, 235" : "96, 165, 250";    /* accent */
    var lineColor = isLight ? "37, 99, 235" : "148, 163, 184";  /* muted */

    // positions are a pure function of t (seekable, no state drift)
    var i, j, p, q, dx, dy, dist, alpha;
    for (i = 0; i < points.length; i++) {
      p = points[i];
      p._x = p.x + Math.sin(t / p.ax + p.px) * 14;
      p._y = p.y + Math.cos(t / p.ay + p.py) * 12;
    }

    // connective lines (very low contrast)
    for (i = 0; i < points.length; i++) {
      p = points[i];
      for (j = i + 1; j < points.length; j++) {
        q = points[j];
        dx = p._x - q._x;
        dy = p._y - q._y;
        dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          alpha = (1 - dist / 130) * 0.16;
          ctx.strokeStyle = "rgba(" + lineColor + "," + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p._x, p._y);
          ctx.lineTo(q._x, q._y);
          ctx.stroke();
        }
      }
    }

    // dots
    for (i = 0; i < points.length; i++) {
      p = points[i];
      ctx.fillStyle = "rgba(" + dotColor + ",0.35)";
      ctx.beginPath();
      ctx.arc(p._x, p._y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    var ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = buildPoints(rect.width, rect.height);
    drawFrame(rect.width, rect.height, 0);
  }

  function paintAmbient() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    drawFrame(rect.width, rect.height, ambient.t0 || 0);
  }

  function startAmbient() {
    if (!canvas || ambient.running || reducedMotion) return;
    ambient.running = true;
    if (ambient.t0 === null) ambient.t0 = 0;
    var last = performance.now();
    function loop(now) {
      if (!ambient.running) return;
      ambient.t0 += (now - last) / 1000; // seconds — pure t-based drawing
      last = now;
      var rect = canvas.getBoundingClientRect();
      drawFrame(rect.width, rect.height, ambient.t0);
      ambient.raf = requestAnimationFrame(loop);
    }
    ambient.raf = requestAnimationFrame(loop);
  }

  function stopAmbient() {
    ambient.running = false;
    if (ambient.raf) cancelAnimationFrame(ambient.raf);
  }

  function freezeAmbient() {
    stopAmbient();
    paintAmbient(); // single static frame — final state preserved
  }

  if (canvas) {
    resizeCanvas();

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 150);
    });

    // pause when tab hidden
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAmbient();
      } else if (!reducedMotion) {
        startAmbient();
      }
    });

    // pause when hero is offscreen (IntersectionObserver)
    if ("IntersectionObserver" in window) {
      var heroObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !reducedMotion) {
            startAmbient();
          } else {
            stopAmbient();
          }
        });
      }, { threshold: 0.02 });
      heroObserver.observe(canvas);
    } else if (!reducedMotion) {
      startAmbient();
    }

    if (reducedMotion) freezeAmbient();
  }

  /* ----------------------------------------------------------
     Footer year
     ---------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
