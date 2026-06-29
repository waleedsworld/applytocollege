/*
 * Landing-page A/B hero toggle.
 *
 * Usage:
 *   index.html            -> Variant A (default carousel hero)
 *   index.html?variant=b  -> Variant B (static split hero, distinct headline + dual CTA)
 *
 * The chosen variant is remembered in localStorage so a visitor stays in the
 * same bucket across page loads. Force a variant any time via the query string;
 * clear it with ?variant=a (or ?variant=reset).
 */
(function () {
    "use strict";

    function getParam(name) {
        var m = new RegExp("[?&]" + name + "=([^&]+)").exec(window.location.search);
        return m ? decodeURIComponent(m[1]).toLowerCase() : null;
    }

    function resolveVariant() {
        var q = getParam("variant");
        if (q === "reset") {
            try { localStorage.removeItem("a2c_hero_variant"); } catch (e) {}
            return "a";
        }
        if (q === "a" || q === "b") {
            try { localStorage.setItem("a2c_hero_variant", q); } catch (e) {}
            return q;
        }
        try {
            var stored = localStorage.getItem("a2c_hero_variant");
            if (stored === "a" || stored === "b") { return stored; }
        } catch (e) {}
        return "a";
    }

    function apply(variant) {
        var a = document.getElementById("hero-variant-a");
        var b = document.getElementById("hero-variant-b");
        if (!a || !b) { return; }

        if (variant === "b") {
            a.style.display = "none";
            b.style.display = "block";
        } else {
            a.style.display = "";
            b.style.display = "none";
        }

        var badge = document.createElement("div");
        badge.className = "variant-badge";
        badge.textContent = "Hero variant " + variant.toUpperCase();
        document.body.appendChild(badge);
    }

    function init() { apply(resolveVariant()); }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
