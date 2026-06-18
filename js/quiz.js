/*
 * ApplyToCollege — Admissions Readiness Quiz
 * Self-contained, dependency-free (vanilla JS). Scores a prospective
 * applicant across six admissions dimensions and produces a personalised
 * readiness tier plus recommended next steps. All logic runs client-side.
 */
(function () {
    "use strict";

    // Each question belongs to a category and each option carries a 0-100
    // score for that category. Categories are averaged, then combined into
    // an overall readiness percentage.
    var QUESTIONS = [
        {
            category: "Academics",
            text: "How would you describe your current grades / GPA?",
            options: [
                { label: "Consistently top of my class", score: 100 },
                { label: "Strong, a few dips", score: 75 },
                { label: "Average, room to grow", score: 45 },
                { label: "Struggling / not sure", score: 20 }
            ]
        },
        {
            category: "Academics",
            text: "How challenging is your course load (honours, AP, IB, A-levels)?",
            options: [
                { label: "The most rigorous my school offers", score: 100 },
                { label: "A few advanced courses", score: 70 },
                { label: "Mostly standard courses", score: 40 },
                { label: "I haven't thought about it", score: 15 }
            ]
        },
        {
            category: "Testing",
            text: "Where are you with standardised tests (SAT / ACT / IELTS / TOEFL)?",
            options: [
                { label: "Taken and happy with my score", score: 100 },
                { label: "Taken, planning to retake", score: 65 },
                { label: "Registered but haven't sat yet", score: 40 },
                { label: "Haven't started", score: 15 }
            ]
        },
        {
            category: "Essays",
            text: "How far along are your personal statement / essays?",
            options: [
                { label: "Drafted and revised", score: 100 },
                { label: "Rough first draft", score: 60 },
                { label: "Just brainstorming ideas", score: 35 },
                { label: "Haven't begun", score: 10 }
            ]
        },
        {
            category: "Activities",
            text: "How strong is your extracurricular / leadership profile?",
            options: [
                { label: "Deep commitment + leadership roles", score: 100 },
                { label: "A few activities I care about", score: 70 },
                { label: "Some involvement, nothing major", score: 40 },
                { label: "Very little so far", score: 15 }
            ]
        },
        {
            category: "Activities",
            text: "Do you have a clear \"spike\" — a standout interest or achievement?",
            options: [
                { label: "Yes, and I can tell its story", score: 100 },
                { label: "Sort of, still shaping it", score: 60 },
                { label: "Not really", score: 30 },
                { label: "No idea what mine would be", score: 10 }
            ]
        },
        {
            category: "Timeline",
            text: "How far are you from your application deadlines?",
            options: [
                { label: "12+ months — plenty of runway", score: 100 },
                { label: "6-12 months out", score: 80 },
                { label: "3-6 months out", score: 50 },
                { label: "Under 3 months / already late", score: 25 }
            ]
        },
        {
            category: "Finances",
            text: "How is your plan for tuition, scholarships and financial aid?",
            options: [
                { label: "Researched aid & scholarships in detail", score: 100 },
                { label: "Some idea of costs & options", score: 60 },
                { label: "Haven't looked into it yet", score: 30 },
                { label: "Cost is a major worry", score: 15 }
            ]
        }
    ];

    // Tiers by overall score.
    var TIERS = [
        {
            min: 80,
            badge: "Application Ready",
            badgeBg: "#28a745",
            title: "You're in great shape 🎉",
            desc: "Your profile is well-rounded and on schedule. The focus now is polish and strategy — refining essays, finalising your school list and maximising scholarship opportunities."
        },
        {
            min: 55,
            badge: "Nearly There",
            badgeBg: "#FDAC53",
            title: "Solid foundation, a few gaps to close",
            desc: "You've got real momentum. A focused push on the weaker areas below will move you into the application-ready zone well before deadlines."
        },
        {
            min: 30,
            badge: "Building Up",
            badgeBg: "#17a2b8",
            title: "Good instincts — time to build the plan",
            desc: "You're early enough that everything below is fixable. A structured, term-by-term plan will turn these gaps into strengths."
        },
        {
            min: 0,
            badge: "Just Starting",
            badgeBg: "#6c757d",
            title: "The best time to start is now",
            desc: "There's a lot of upside ahead. With the right guidance and a clear roadmap, you can build a compelling application from the ground up."
        }
    ];

    // Category-specific advice, chosen when a category scores low.
    var ADVICE = {
        Academics: "Lock in your grades and pick the most rigorous courses you can handle — colleges look at trajectory, not just averages.",
        Testing: "Build a test-prep timeline now: a diagnostic, a target score, and at least one retake window before deadlines.",
        Essays: "Start your personal statement early. Great essays come from many drafts — begin with story-mining, not the blank page.",
        Activities: "Go deeper, not wider. Pick the activities you love and pursue leadership or a signature project to build a memorable “spike.”",
        Timeline: "Deadlines are close — we'll reverse-engineer a week-by-week plan so nothing slips through the cracks.",
        Finances: "Map costs early and start a scholarship & financial-aid search — funding options are far wider than most families realise."
    };

    // ---- State ----
    var current = 0;
    var answers = new Array(QUESTIONS.length).fill(null);

    // ---- Element refs ----
    function $(id) { return document.getElementById(id); }

    var intro = $("quiz-intro");
    var qWrap = $("quiz-questions");
    var result = $("quiz-result");

    function show(el) { el.classList.remove("d-none"); }
    function hide(el) { el.classList.add("d-none"); }

    function renderQuestion() {
        var q = QUESTIONS[current];
        qWrap.classList.add("fade-swap");
        // restart animation
        void qWrap.offsetWidth;
        qWrap.classList.remove("fade-swap");
        qWrap.classList.add("fade-swap");

        $("quiz-cat-label").textContent = q.category;
        $("quiz-counter").textContent = (current + 1) + " / " + QUESTIONS.length;
        $("quiz-progress-bar").style.width = ((current) / QUESTIONS.length * 100) + "%";
        $("quiz-question").textContent = q.text;

        var box = $("quiz-options");
        box.innerHTML = "";
        q.options.forEach(function (opt, i) {
            var div = document.createElement("div");
            div.className = "quiz-option mb-3" + (answers[current] === i ? " selected" : "");
            div.setAttribute("role", "button");
            div.setAttribute("tabindex", "0");
            div.innerHTML = '<span class="dot"></span><span class="font-weight-semi-bold">' + opt.label + "</span>";
            function pick() {
                answers[current] = i;
                Array.prototype.forEach.call(box.children, function (c) { c.classList.remove("selected"); });
                div.classList.add("selected");
                $("quiz-next").disabled = false;
            }
            div.addEventListener("click", pick);
            div.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
            });
            box.appendChild(div);
        });

        $("quiz-back").disabled = current === 0;
        $("quiz-next").disabled = answers[current] === null;
        $("quiz-next").textContent = current === QUESTIONS.length - 1 ? "See My Result" : "Next";
    }

    function computeResult() {
        var catTotals = {};
        var catCounts = {};
        QUESTIONS.forEach(function (q, idx) {
            var s = q.options[answers[idx]].score;
            catTotals[q.category] = (catTotals[q.category] || 0) + s;
            catCounts[q.category] = (catCounts[q.category] || 0) + 1;
        });
        var cats = [];
        var sum = 0;
        Object.keys(catTotals).forEach(function (name) {
            var avg = Math.round(catTotals[name] / catCounts[name]);
            cats.push({ name: name, score: avg });
            sum += avg;
        });
        var overall = Math.round(sum / cats.length);
        return { overall: overall, cats: cats };
    }

    function tierFor(score) {
        for (var i = 0; i < TIERS.length; i++) {
            if (score >= TIERS[i].min) return TIERS[i];
        }
        return TIERS[TIERS.length - 1];
    }

    function renderResult() {
        var r = computeResult();
        var tier = tierFor(r.overall);

        // Badge + copy
        var badge = $("quiz-tier-badge");
        badge.textContent = tier.badge;
        badge.style.background = tier.badgeBg;
        badge.style.color = "#fff";
        $("quiz-tier-title").textContent = tier.title;
        $("quiz-tier-desc").textContent = tier.desc;

        // Ring + count-up number
        var circumference = 2 * Math.PI * 70; // r = 70
        var fill = $("quiz-ring-fill");
        var scoreEl = $("quiz-score");
        // reset then animate on next frame
        fill.style.strokeDashoffset = circumference;
        scoreEl.textContent = "0";
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                fill.style.strokeDashoffset = circumference * (1 - r.overall / 100);
            });
        });
        animateNumber(scoreEl, r.overall, 1000);

        // Breakdown bars
        var bd = $("quiz-breakdown");
        bd.innerHTML = "";
        r.cats.forEach(function (c) {
            var row = document.createElement("div");
            row.className = "mb-3";
            row.innerHTML =
                '<div class="d-flex justify-content-between mb-1">' +
                '<span class="font-weight-semi-bold">' + c.name + "</span>" +
                '<span class="font-weight-bold text-secondary">' + c.score + "%</span></div>" +
                '<div class="cat-track"><div class="cat-fill"></div></div>';
            bd.appendChild(row);
            var barFill = row.querySelector(".cat-fill");
            requestAnimationFrame(function () {
                requestAnimationFrame(function () { barFill.style.width = c.score + "%"; });
            });
        });

        // Recommendations: weakest areas first, plus a always-on strategy tip.
        var recs = $("quiz-recs");
        recs.innerHTML = "";
        var weak = r.cats.slice().sort(function (a, b) { return a.score - b.score; })
            .filter(function (c) { return c.score < 70; }).slice(0, 3);
        if (weak.length === 0) {
            addRec(recs, "check-circle",
                "Every area is strong. Focus on strategy: refine your final school list, sharpen your essays, and target the scholarships with the best fit.");
        } else {
            weak.forEach(function (c) { addRec(recs, "arrow-circle-right", "<strong>" + c.name + ":</strong> " + ADVICE[c.name]); });
        }

        hide(qWrap);
        show(result);
        result.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function addRec(container, icon, html) {
        var d = document.createElement("div");
        d.className = "rec-item mb-3 d-flex align-items-start";
        d.innerHTML = '<i class="fa fa-' + icon + ' text-primary mr-3 mt-1"></i><div>' + html + "</div>";
        container.appendChild(d);
    }

    function animateNumber(el, target, duration) {
        var start = null;
        function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            el.textContent = Math.round(p * target);
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    function reset() {
        current = 0;
        answers = new Array(QUESTIONS.length).fill(null);
    }

    // ---- Wire up ----
    document.addEventListener("DOMContentLoaded", function () {
        $("quiz-start").addEventListener("click", function () {
            hide(intro);
            show(qWrap);
            renderQuestion();
        });

        $("quiz-next").addEventListener("click", function () {
            if (answers[current] === null) return;
            if (current === QUESTIONS.length - 1) {
                $("quiz-progress-bar").style.width = "100%";
                renderResult();
            } else {
                current++;
                renderQuestion();
            }
        });

        $("quiz-back").addEventListener("click", function () {
            if (current > 0) { current--; renderQuestion(); }
        });

        $("quiz-retake").addEventListener("click", function () {
            reset();
            hide(result);
            show(qWrap);
            renderQuestion();
            qWrap.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
})();
