/*
 * ApplyToCollege — Admissions Readiness Assessment
 * A self-contained, dependency-light wizard that scores a prospective
 * student's profile across five dimensions and returns tailored,
 * service-mapped recommendations. Vanilla JS (no jQuery) for isolation.
 */
(function () {
    "use strict";

    var STORAGE_KEY = "atc_assessment_v1";

    // ---- Question model ---------------------------------------------------
    // Each scored option carries points 0-100 for a single category.
    // Category weights sum to 1.0 for the overall readiness score.
    var CATEGORY_WEIGHTS = {
        academics: 0.28,
        testing: 0.18,
        profile: 0.22,
        materials: 0.17,
        timeline: 0.15
    };

    var CATEGORY_LABELS = {
        academics: "Academics",
        testing: "Standardised Testing",
        profile: "Profile & Activities",
        materials: "Application Materials",
        timeline: "Timeline & Readiness"
    };

    var QUESTIONS = [
        {
            id: "stage",
            category: "timeline",
            title: "Where are you in your journey?",
            subtitle: "This helps us gauge how much runway you have.",
            type: "single",
            options: [
                { label: "High-school freshman or sophomore", value: "early", points: 100, icon: "fa-seedling" },
                { label: "High-school junior", value: "junior", points: 85, icon: "fa-leaf" },
                { label: "High-school senior", value: "senior", points: 55, icon: "fa-clock" },
                { label: "Gap year / re-applying", value: "gap", points: 65, icon: "fa-redo" },
                { label: "University transfer applicant", value: "transfer", points: 60, icon: "fa-exchange-alt" }
            ]
        },
        {
            id: "gpa",
            category: "academics",
            title: "How are your grades looking?",
            subtitle: "Roughly, on a 4.0 GPA scale (or the equivalent).",
            type: "single",
            options: [
                { label: "Top of my class (3.8 – 4.0 / A / 90%+)", value: "top", points: 100, icon: "fa-star" },
                { label: "Strong (3.5 – 3.79 / A- / 85-89%)", value: "strong", points: 82, icon: "fa-thumbs-up" },
                { label: "Solid (3.0 – 3.49 / B / 75-84%)", value: "solid", points: 62, icon: "fa-check" },
                { label: "Mixed (2.5 – 2.99 / B- to C+)", value: "mixed", points: 42, icon: "fa-adjust" },
                { label: "Below 2.5 / working on it", value: "low", points: 25, icon: "fa-arrow-up" }
            ]
        },
        {
            id: "tests",
            category: "testing",
            title: "Standardised test scores?",
            subtitle: "SAT, ACT, or the equivalent for your target region.",
            type: "single",
            options: [
                { label: "Excellent (SAT 1450+ / ACT 33+)", value: "excellent", points: 100, icon: "fa-award" },
                { label: "Competitive (SAT 1300-1449 / ACT 28-32)", value: "competitive", points: 80, icon: "fa-medal" },
                { label: "Average (SAT 1100-1299 / ACT 22-27)", value: "average", points: 58, icon: "fa-chart-line" },
                { label: "Below average / retaking soon", value: "below", points: 38, icon: "fa-sync" },
                { label: "Haven't taken it yet", value: "none", points: 30, icon: "fa-hourglass-start" },
                { label: "Applying test-optional", value: "optional", points: 55, icon: "fa-file-alt" }
            ]
        },
        {
            id: "countries",
            category: null, // context only — drives recommendations, not the score
            title: "Where do you want to study?",
            subtitle: "Pick all that apply — you can target more than one.",
            type: "multi",
            options: [
                { label: "United States", value: "usa", icon: "fa-flag-usa" },
                { label: "United Kingdom", value: "uk", icon: "fa-university" },
                { label: "Canada", value: "canada", icon: "fa-mountain" },
                { label: "Still deciding", value: "undecided", icon: "fa-compass" }
            ]
        },
        {
            id: "selectivity",
            category: null, // context only — used to compute the "reach gap"
            title: "How selective are your dream schools?",
            subtitle: "Be honest — we calibrate our advice to your ambition.",
            type: "single",
            options: [
                { label: "Ivy League / top-10 global", value: "ivy", icon: "fa-crown" },
                { label: "Highly selective (top 25)", value: "high", icon: "fa-gem" },
                { label: "Selective (top 100)", value: "selective", icon: "fa-graduation-cap" },
                { label: "Good-fit regional universities", value: "regional", icon: "fa-map-marker-alt" },
                { label: "Open / not sure yet", value: "open", icon: "fa-question" }
            ]
        },
        {
            id: "activities",
            category: "profile",
            title: "How strong is your activity profile?",
            subtitle: "Extracurriculars, leadership, projects, competitions, work.",
            type: "single",
            options: [
                { label: "Standout — national awards / founder / research", value: "exceptional", points: 100, icon: "fa-trophy" },
                { label: "Strong — real leadership & sustained commitment", value: "strong", points: 82, icon: "fa-users" },
                { label: "Some activities, no leadership yet", value: "some", points: 55, icon: "fa-hand-holding-heart" },
                { label: "A little, but nothing notable", value: "little", points: 35, icon: "fa-puzzle-piece" },
                { label: "None to speak of yet", value: "none", points: 20, icon: "fa-plus" }
            ]
        },
        {
            id: "essays",
            category: "materials",
            title: "Where are your essays & personal statement?",
            subtitle: "The story that ties your whole application together.",
            type: "single",
            options: [
                { label: "Polished & reviewed by others", value: "polished", points: 100, icon: "fa-check-double" },
                { label: "Solid first draft written", value: "draft", points: 68, icon: "fa-pen" },
                { label: "Brainstormed, not written", value: "ideas", points: 42, icon: "fa-lightbulb" },
                { label: "Haven't started", value: "none", points: 20, icon: "fa-file" }
            ]
        },
        {
            id: "deadline",
            category: "timeline",
            title: "When is your next application deadline?",
            subtitle: "This sets the pace of the plan we'd build with you.",
            type: "single",
            options: [
                { label: "More than 12 months away", value: "far", points: 100, icon: "fa-calendar" },
                { label: "6 – 12 months", value: "mid", points: 78, icon: "fa-calendar-alt" },
                { label: "3 – 6 months", value: "near", points: 52, icon: "fa-calendar-day" },
                { label: "Less than 3 months", value: "urgent", points: 30, icon: "fa-calendar-times" }
            ]
        }
    ];

    // ---- State ------------------------------------------------------------
    var state = { step: 0, answers: {} };

    // ---- DOM refs ---------------------------------------------------------
    var el = {};
    function $(id) { return document.getElementById(id); }

    document.addEventListener("DOMContentLoaded", function () {
        el.progressBar = $("atc-progress-bar");
        el.progressText = $("atc-progress-text");
        el.card = $("atc-card");
        el.wizard = $("atc-wizard");
        el.results = $("atc-results");
        el.startBtn = $("atc-start");
        el.intro = $("atc-intro");

        if (!el.wizard) { return; } // not on the assessment page

        el.startBtn.addEventListener("click", startWizard);

        // Offer to restore a previous result.
        var saved = loadSaved();
        if (saved) {
            var restore = $("atc-restore");
            if (restore) {
                restore.style.display = "block";
                $("atc-restore-btn").addEventListener("click", function () {
                    state.answers = saved.answers;
                    showResults(saved.result);
                });
            }
        }
    });

    function startWizard() {
        state.step = 0;
        state.answers = {};
        el.intro.style.display = "none";
        el.results.style.display = "none";
        el.wizard.style.display = "block";
        renderStep();
        scrollToCard();
    }

    // ---- Rendering --------------------------------------------------------
    function renderStep() {
        var q = QUESTIONS[state.step];
        var total = QUESTIONS.length;
        var pct = Math.round((state.step) / total * 100);
        el.progressBar.style.width = pct + "%";
        el.progressBar.setAttribute("aria-valuenow", pct);
        el.progressText.textContent = "Step " + (state.step + 1) + " of " + total;

        var selected = state.answers[q.id];
        var html = "";
        html += '<div class="atc-q-head">';
        html += '<span class="atc-q-tag">' + (q.category ? CATEGORY_LABELS[q.category] : "About you") + '</span>';
        html += '<h3 class="atc-q-title">' + q.title + '</h3>';
        html += '<p class="atc-q-sub">' + q.subtitle + '</p>';
        html += '</div>';
        html += '<div class="atc-options" role="group">';

        q.options.forEach(function (opt) {
            var isSel = q.type === "multi"
                ? (Array.isArray(selected) && selected.indexOf(opt.value) !== -1)
                : selected === opt.value;
            html += '<button type="button" class="atc-option' + (isSel ? ' atc-selected' : '') +
                '" data-value="' + opt.value + '">' +
                '<span class="atc-option-icon"><i class="fa ' + opt.icon + '"></i></span>' +
                '<span class="atc-option-label">' + opt.label + '</span>' +
                '<span class="atc-option-check"><i class="fa fa-check"></i></span>' +
                '</button>';
        });
        html += '</div>';

        // Nav row
        html += '<div class="atc-nav">';
        html += '<button type="button" id="atc-back" class="btn btn-outline-primary px-4"' +
            (state.step === 0 ? ' disabled' : '') + '>Back</button>';
        var lastStep = state.step === QUESTIONS.length - 1;
        html += '<button type="button" id="atc-next" class="btn btn-primary px-4">' +
            (lastStep ? 'See my results <i class="fa fa-arrow-right ml-1"></i>' : 'Next') + '</button>';
        html += '</div>';
        html += '<p id="atc-hint" class="atc-hint"></p>';

        el.wizard.innerHTML = html;

        // Wire options
        Array.prototype.forEach.call(el.wizard.querySelectorAll(".atc-option"), function (btn) {
            btn.addEventListener("click", function () { selectOption(q, btn.getAttribute("data-value")); });
        });
        $("atc-back").addEventListener("click", prevStep);
        $("atc-next").addEventListener("click", nextStep);
    }

    function selectOption(q, value) {
        if (q.type === "multi") {
            var arr = Array.isArray(state.answers[q.id]) ? state.answers[q.id].slice() : [];
            var i = arr.indexOf(value);
            if (i === -1) { arr.push(value); } else { arr.splice(i, 1); }
            state.answers[q.id] = arr;
            renderStep();
        } else {
            state.answers[q.id] = value;
            renderStep();
            // Auto-advance for single-choice to keep it snappy (unless last step).
            if (state.step < QUESTIONS.length - 1) {
                window.setTimeout(nextStep, 260);
            }
        }
    }

    function prevStep() {
        if (state.step > 0) { state.step--; renderStep(); scrollToCard(); }
    }

    function nextStep() {
        var q = QUESTIONS[state.step];
        var ans = state.answers[q.id];
        var empty = q.type === "multi" ? (!ans || ans.length === 0) : !ans;
        if (empty) {
            var hint = $("atc-hint");
            if (hint) { hint.textContent = "Pick an option to continue."; }
            return;
        }
        if (state.step < QUESTIONS.length - 1) {
            state.step++; renderStep(); scrollToCard();
        } else {
            finish();
        }
    }

    function scrollToCard() {
        if (el.card && el.card.scrollIntoView) {
            el.card.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    // ---- Scoring ----------------------------------------------------------
    function computeResult() {
        var cat = { academics: [], testing: [], profile: [], materials: [], timeline: [] };
        QUESTIONS.forEach(function (q) {
            if (!q.category) { return; }
            var ans = state.answers[q.id];
            var opt = q.options.filter(function (o) { return o.value === ans; })[0];
            if (opt && typeof opt.points === "number") { cat[q.category].push(opt.points); }
        });

        var scores = {};
        Object.keys(cat).forEach(function (k) {
            var arr = cat[k];
            scores[k] = arr.length ? Math.round(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length) : 0;
        });

        var overall = 0;
        Object.keys(CATEGORY_WEIGHTS).forEach(function (k) {
            overall += scores[k] * CATEGORY_WEIGHTS[k];
        });
        overall = Math.round(overall);

        // Reach gap: how ambitious the target is vs current academic+testing strength.
        var selectivity = state.answers.selectivity;
        var demand = { ivy: 92, high: 82, selective: 68, regional: 55, open: 45 }[selectivity] || 55;
        var strength = Math.round((scores.academics * 0.6) + (scores.testing * 0.4));
        var gap = demand - strength; // positive => target is a stretch

        return {
            overall: overall,
            scores: scores,
            band: bandFor(overall),
            gap: gap,
            demand: demand,
            strength: strength,
            recommendations: buildRecommendations(scores, gap),
            countryTips: buildCountryTips(state.answers.countries || [])
        };
    }

    function bandFor(score) {
        if (score >= 82) { return { name: "Strong Contender", tone: "excellent", blurb: "You're in great shape. Now it's about sharpening the details and standing out." }; }
        if (score >= 65) { return { name: "Competitive", tone: "good", blurb: "A solid foundation. Targeted work on a few areas will lift you into the top tier." }; }
        if (score >= 45) { return { name: "Developing", tone: "fair", blurb: "You've got real potential — a focused plan will close the key gaps." }; }
        return { name: "Emerging", tone: "early", blurb: "Early days, and that's an advantage. There's plenty of runway to build a standout profile." };
    }

    function buildRecommendations(scores, gap) {
        var recs = [];
        // Rank the weakest scored categories.
        var ranked = Object.keys(scores).sort(function (a, b) { return scores[a] - scores[b]; });

        var map = {
            academics: {
                title: "Academic strategy & course planning",
                text: "We'll map a rigorous-but-realistic course load and study plan to push your grades in the right direction.",
                service: "Profile Building",
                icon: "fa-book"
            },
            testing: {
                title: "Standardised test roadmap",
                text: "A personalised SAT/ACT prep timeline — or a smart test-optional strategy where it plays to your strengths.",
                service: "University Choice",
                icon: "fa-clipboard-check"
            },
            profile: {
                title: "Extracurricular & leadership strategy",
                text: "We help you build a focused, authentic activity profile with the kind of depth admissions officers notice.",
                service: "Profile Building",
                icon: "fa-users"
            },
            materials: {
                title: "Essays & personal statement coaching",
                text: "One-on-one help finding your story and crafting essays that are unmistakably, memorably you.",
                service: "College Essays",
                icon: "fa-pen-fancy"
            },
            timeline: {
                title: "Application project plan",
                text: "A week-by-week roadmap so nothing slips through the cracks before your deadlines.",
                service: "Mentorship",
                icon: "fa-tasks"
            }
        };

        // Always surface the two weakest scored areas.
        ranked.slice(0, 2).forEach(function (k) { recs.push(map[k]); });

        // If the target is a stretch, add shortlisting.
        if (gap >= 12) {
            recs.push({
                title: "Smart university shortlisting",
                text: "We'll balance your list across reach, match and safety schools so your ambition is backed by a realistic plan.",
                service: "University Choice",
                icon: "fa-list-ol"
            });
        }

        // Everyone benefits from scholarship guidance.
        recs.push({
            title: "Scholarships & financial aid",
            text: "Uncover merit awards and aid you qualify for — many families leave real money on the table.",
            service: "Scholarships",
            icon: "fa-hand-holding-usd"
        });

        // De-dupe by title.
        var seen = {}, out = [];
        recs.forEach(function (r) { if (!seen[r.title]) { seen[r.title] = 1; out.push(r); } });
        return out.slice(0, 4);
    }

    function buildCountryTips(countries) {
        var tips = {
            usa: { flag: "🇺🇸", name: "United States", text: "Holistic review: essays, activities and recommendations matter as much as grades. Many schools are test-optional — we'll advise if submitting helps you." },
            uk: { flag: "🇬🇧", name: "United Kingdom", text: "UCAS is course-specific and academic-first. Your personal statement must justify your subject choice, and some courses need admissions tests or interviews." },
            canada: { flag: "🇨🇦", name: "Canada", text: "Program-by-program, grades-driven admissions with strong value for money. We'll target the right programs and any supplementary requirements." },
            undecided: { flag: "🧭", name: "Still deciding?", text: "No problem — we'll help you weigh the USA, UK and Canada against your goals, budget and profile before you commit." }
        };
        return countries.map(function (c) { return tips[c]; }).filter(Boolean);
    }

    // ---- Results view -----------------------------------------------------
    function finish() {
        el.progressBar.style.width = "100%";
        var result = computeResult();
        save(result);
        showResults(result);
    }

    function showResults(result) {
        el.wizard.style.display = "none";
        el.intro.style.display = "none";
        el.results.style.display = "block";

        var s = result.scores;
        var html = "";
        html += '<div class="atc-result-hero">';
        html += '  <div class="atc-ring" data-score="' + result.overall + '">';
        html += '    <svg viewBox="0 0 120 120" width="150" height="150" aria-hidden="true">';
        html += '      <circle class="atc-ring-bg" cx="60" cy="60" r="52"></circle>';
        html += '      <circle class="atc-ring-fg" cx="60" cy="60" r="52" transform="rotate(-90 60 60)"></circle>';
        html += '    </svg>';
        html += '    <div class="atc-ring-num"><span id="atc-score-num">0</span><small>/100</small></div>';
        html += '  </div>';
        html += '  <div class="atc-result-headline">';
        html += '    <span class="atc-q-tag atc-tone-' + result.band.tone + '">' + result.band.name + '</span>';
        html += '    <h2 class="mt-2 mb-2">Your Readiness Score</h2>';
        html += '    <p class="text-muted mb-0">' + result.band.blurb + '</p>';
        html += '  </div>';
        html += '</div>';

        // Category breakdown bars
        html += '<div class="atc-bars">';
        Object.keys(CATEGORY_WEIGHTS).forEach(function (k) {
            html += '<div class="atc-bar-row">';
            html += '  <div class="atc-bar-label">' + CATEGORY_LABELS[k] + '<span>' + s[k] + '</span></div>';
            html += '  <div class="atc-bar-track"><div class="atc-bar-fill" data-w="' + s[k] + '"></div></div>';
            html += '</div>';
        });
        html += '</div>';

        // Reach-gap note
        if (result.gap >= 12) {
            html += '<div class="atc-note atc-note-warn"><i class="fa fa-info-circle mr-2"></i>' +
                'Your target schools are ambitious relative to your current academic + testing profile. That\'s absolutely achievable with a focused plan — and it\'s exactly where good mentorship pays off.</div>';
        } else if (result.gap <= -8) {
            html += '<div class="atc-note atc-note-good"><i class="fa fa-lightbulb mr-2"></i>' +
                'Your profile is strong for your current targets — you may be able to reach for more selective schools. Let\'s talk about aiming higher.</div>';
        }

        // Country tips
        if (result.countryTips && result.countryTips.length) {
            html += '<h4 class="atc-section-title">Notes for your destinations</h4>';
            html += '<div class="atc-countries">';
            result.countryTips.forEach(function (t) {
                html += '<div class="atc-country"><div class="atc-country-flag">' + t.flag + '</div>' +
                    '<div><strong>' + t.name + '</strong><p>' + t.text + '</p></div></div>';
            });
            html += '</div>';
        }

        // Recommendations
        html += '<h4 class="atc-section-title">Your personalised next steps</h4>';
        html += '<div class="atc-recs">';
        result.recommendations.forEach(function (r) {
            html += '<div class="atc-rec">';
            html += '  <div class="atc-rec-icon"><i class="fa ' + r.icon + '"></i></div>';
            html += '  <div class="atc-rec-body"><span class="atc-rec-service">' + r.service + '</span>' +
                '<h5>' + r.title + '</h5><p>' + r.text + '</p></div>';
            html += '</div>';
        });
        html += '</div>';

        // CTA
        html += '<div class="atc-cta">';
        html += '  <h3>Ready to turn this plan into an acceptance letter?</h3>';
        html += '  <p>Book a free 20-minute consultation and we\'ll walk through your results together.</p>';
        html += '  <div class="atc-cta-btns">';
        html += '    <a href="contact.html?src=assessment&score=' + result.overall +
            '" class="btn btn-primary py-2 px-4 font-weight-semi-bold">Book my free consultation</a>';
        html += '    <button type="button" id="atc-retake" class="btn btn-outline-primary py-2 px-4">Retake the assessment</button>';
        html += '  </div>';
        html += '</div>';

        el.results.innerHTML = html;
        scrollToCard();

        // Animate ring + number + bars
        animateRing(result.overall);
        animateNumber(result.overall);
        window.setTimeout(function () {
            Array.prototype.forEach.call(el.results.querySelectorAll(".atc-bar-fill"), function (bar) {
                bar.style.width = bar.getAttribute("data-w") + "%";
            });
        }, 120);

        var retake = $("atc-retake");
        if (retake) { retake.addEventListener("click", startWizard); }
    }

    function animateRing(score) {
        var fg = el.results.querySelector(".atc-ring-fg");
        if (!fg) { return; }
        var r = 52, circ = 2 * Math.PI * r;
        fg.style.strokeDasharray = circ;
        fg.style.strokeDashoffset = circ;
        // force reflow then transition
        void fg.getBoundingClientRect();
        window.setTimeout(function () {
            fg.style.strokeDashoffset = circ * (1 - score / 100);
        }, 80);
    }

    function animateNumber(target) {
        var node = $("atc-score-num");
        if (!node) { return; }
        var start = null, dur = 1100;
        function tick(ts) {
            if (start === null) { start = ts; }
            var p = Math.min((ts - start) / dur, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            node.textContent = Math.round(eased * target);
            if (p < 1) { window.requestAnimationFrame(tick); }
        }
        window.requestAnimationFrame(tick);
    }

    // ---- Persistence ------------------------------------------------------
    function save(result) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
                ts: Date.now(), answers: state.answers, result: result
            }));
        } catch (e) { /* storage may be unavailable — fail silently */ }
    }

    function loadSaved() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) { return null; }
            var data = JSON.parse(raw);
            if (data && data.result && data.answers) { return data; }
        } catch (e) { /* ignore */ }
        return null;
    }
})();
