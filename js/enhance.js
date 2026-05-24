/* ==========================================================================
   ApplyToCollege — UI Enhancement Layer  (enhance.js)
   Vanilla, dependency-free progressive enhancement. Loads after main.js.
   Everything degrades gracefully: without JS the site is fully usable.
   ========================================================================== */
(function () {
    "use strict";

    var reduce = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* --- 1. Navbar shadow / glass on scroll ------------------------------ */
    var navBar = document.querySelector(".nav-bar");
    function onNavScroll() {
        if (!navBar) return;
        navBar.classList.toggle("atc-scrolled", window.scrollY > 20);
    }
    onNavScroll();
    window.addEventListener("scroll", onNavScroll, { passive: true });

    /* --- 2. Scroll-reveal for content sections --------------------------- */
    var revealSelectors = [
        ".container-fluid.py-5 .row",
        ".service-item", ".team-item", ".testimonial-item",
        ".d-flex.border", ".img-thumbnail"
    ];
    var targets = [];
    revealSelectors.forEach(function (sel) {
        Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
            if (el.closest("#header-carousel") || el.closest(".navbar")) return;
            targets.push(el);
        });
    });

    if (!reduce && "IntersectionObserver" in window && targets.length) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) {
                    e.target.classList.add("atc-in");
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

        targets.forEach(function (el, i) {
            el.classList.add("atc-reveal");
            el.style.transitionDelay = Math.min((i % 4) * 70, 240) + "ms";
            io.observe(el);
        });
    }

    /* --- 3. Button ripple ------------------------------------------------ */
    if (!reduce) {
        document.addEventListener("click", function (ev) {
            var btn = ev.target.closest(".btn");
            if (!btn) return;
            var rect = btn.getBoundingClientRect();
            var size = Math.max(rect.width, rect.height);
            var span = document.createElement("span");
            span.className = "atc-ripple";
            span.style.width = span.style.height = size + "px";
            span.style.left = (ev.clientX - rect.left - size / 2) + "px";
            span.style.top = (ev.clientY - rect.top - size / 2) + "px";
            btn.appendChild(span);
            setTimeout(function () { span.remove(); }, 620);
        });
    }

    /* --- 4. Scroll-progress ring around back-to-top --------------------- */
    var ring = document.createElement("div");
    ring.className = "atc-progress-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML =
        '<svg viewBox="0 0 46 46" width="46" height="46">' +
        '<circle class="atc-track" cx="23" cy="23" r="20"></circle>' +
        '<circle class="atc-bar" cx="23" cy="23" r="20"></circle></svg>';
    document.body.appendChild(ring);
    var bar = ring.querySelector(".atc-bar");
    var circ = 2 * Math.PI * 20;
    bar.style.strokeDasharray = circ;
    bar.style.strokeDashoffset = circ;

    function onProgress() {
        var h = document.documentElement;
        var scrolled = h.scrollTop;
        var max = h.scrollHeight - h.clientHeight;
        var pct = max > 0 ? scrolled / max : 0;
        bar.style.strokeDashoffset = circ * (1 - pct);
        ring.classList.toggle("atc-show", scrolled > 300);
    }
    onProgress();
    window.addEventListener("scroll", onProgress, { passive: true });

    /* --- 5. Form submit -> button loading state -------------------------- */
    Array.prototype.forEach.call(document.querySelectorAll("form"), function (form) {
        form.addEventListener("submit", function () {
            var submit = form.querySelector('button[type="submit"], .btn[type="submit"], button');
            if (submit && !submit.classList.contains("atc-loading")) {
                submit.classList.add("atc-loading");
                setTimeout(function () { submit.classList.remove("atc-loading"); }, 4000);
            }
        });
    });
})();
