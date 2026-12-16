// ! Header Navigation, Dropdowns & Sticky Behavior

document.addEventListener("DOMContentLoaded", function () {
    const header = document.getElementById("siteHeader");
    const navCollapse = document.getElementById("navbarNav");
    const dropdownItems = document.querySelectorAll("header .nav-item.has-dropdown");
    const DESKTOP_BREAKPOINT = 992;

    if (!header) return;

    function isDesktop() {
        return window.innerWidth >= DESKTOP_BREAKPOINT;
    }

    function closeAllDropdowns(exceptItem = null) {
        dropdownItems.forEach((item) => {
            if (item !== exceptItem) {
                item.classList.remove("is-open");
                const toggle = item.querySelector(".dropdown_toggle");
                if (toggle) {
                    toggle.setAttribute("aria-expanded", "false");
                }
            }
        });
    }

    function openDropdown(item) {
        closeAllDropdowns(item);
        item.classList.add("is-open");
        const toggle = item.querySelector(".dropdown_toggle");
        if (toggle) {
            toggle.setAttribute("aria-expanded", "true");
        }
    }

    function toggleDropdown(item) {
        const isOpen = item.classList.contains("is-open");
        if (isOpen) {
            item.classList.remove("is-open");
            const toggle = item.querySelector(".dropdown_toggle");
            if (toggle) {
                toggle.setAttribute("aria-expanded", "false");
            }
        } else {
            openDropdown(item);
        }
    }

    dropdownItems.forEach((item) => {
        const toggle = item.querySelector(".dropdown_toggle");
        let hoverCloseTimer = null;

        item.addEventListener("mouseenter", function () {
            if (!isDesktop()) return;
            clearTimeout(hoverCloseTimer);
            openDropdown(item);
        });

        item.addEventListener("mouseleave", function () {
            if (!isDesktop()) return;
            hoverCloseTimer = setTimeout(() => {
                item.classList.remove("is-open");
                if (toggle) {
                    toggle.setAttribute("aria-expanded", "false");
                }
            }, 120);
        });

        if (toggle) {
            toggle.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                toggleDropdown(item);
            });
        }
    });

    // Close dropdowns when clicking outside header
    document.addEventListener("click", function (e) {
        if (!header.contains(e.target)) {
            closeAllDropdowns();
            if (!isDesktop() && navCollapse && navCollapse.classList.contains("show")) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        }
    });

    // Close dropdowns and mobile menu on Escape key
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeAllDropdowns();
            if (!isDesktop() && navCollapse && navCollapse.classList.contains("show")) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        }
    });

    // Close mobile menu when clicking a standard nav link or dropdown sub-link
    const clickableLinks = header.querySelectorAll(".nav-item:not(.has-dropdown) .nav-link, .header_dropdown a, .header_cta_btn");
    clickableLinks.forEach((link) => {
        link.addEventListener("click", function () {
            closeAllDropdowns();
            if (!isDesktop() && navCollapse && navCollapse.classList.contains("show")) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        });
    });

    // Reset dropdowns when resizing across breakpoints
    let wasDesktop = isDesktop();
    window.addEventListener("resize", function () {
        const nowDesktop = isDesktop();
        if (nowDesktop !== wasDesktop) {
            closeAllDropdowns();
            if (nowDesktop && navCollapse && navCollapse.classList.contains("show")) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
            wasDesktop = nowDesktop;
        }
    });

    // Sticky header scroll state
    function handleHeaderScroll() {
        if (window.scrollY > 20) {
            header.classList.add("active");
        } else {
            header.classList.remove("active");
        }
    }

    handleHeaderScroll();
    window.addEventListener("scroll", handleHeaderScroll, { passive: true });
});

// =======================<<<<<>>>>>=======================

// ! Hero / Banner Readiness & Cursor Glow

(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Start entrance animations once images + fonts are ready
    const go = () => root.classList.add("ready");
    Promise.race([
        Promise.all([
            document.fonts ? document.fonts.ready : Promise.resolve(),
            new Promise((resolve) => {
                if (document.readyState === "complete") {
                    resolve();
                } else {
                    window.addEventListener("load", resolve, { once: true });
                }
            })
        ]),
        new Promise((resolve) => setTimeout(resolve, 2500))
    ]).then(go);

    // Cursor-following blush glow
    const hero = document.getElementById("hero");
    if (!hero) return;

    const glow = hero.querySelector(".glow");
    if (glow && !reduce && window.matchMedia("(hover: hover)").matches) {
        const MAX = 70;
        const PULL = 0.18;
        const clamp = (val) => Math.max(-MAX, Math.min(MAX, val));

        hero.addEventListener("mousemove", (e) => {
            const rect = hero.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width * 0.68)) * PULL;
            const dy = (e.clientY - (rect.top + rect.height * 0.55)) * PULL;
            glow.style.setProperty("--gx", clamp(dx) + "px");
            glow.style.setProperty("--gy", clamp(dy) + "px");
        });

        hero.addEventListener("mouseleave", () => {
            glow.style.setProperty("--gx", "0px");
            glow.style.setProperty("--gy", "0px");
        });
    }
})();

// =======================<<<<<>>>>>=======================

// ! Find The Perfect Moment Section (Stack & 3D Tilt)

(() => {
    const section = document.getElementById("moments");
    if (!section) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const grid = section.querySelector(".cards");
    if (!grid) return;

    const cards = [...grid.children];
    const ROT = [-4, 3, -2, 4, -5, 2];

    const stack = () => {
        section.classList.add("stacking");
        const cx = grid.clientWidth / 2;
        const cy = grid.clientHeight / 2;

        cards.forEach((c, i) => {
            const dx = cx - (c.offsetLeft + c.offsetWidth / 2) + (i - 2.5) * 5;
            const dy = cy - (c.offsetTop + c.offsetHeight / 2) - (i - 2.5) * 2;
            c.style.setProperty("--sx", dx.toFixed(1) + "px");
            c.style.setProperty("--sy", dy.toFixed(1) + "px");
            c.style.setProperty("--sr", ROT[i % ROT.length] + "deg");
        });

        grid.offsetWidth;
        section.classList.remove("stacking");
    };

    if (reduce || !("IntersectionObserver" in window)) {
        section.classList.add("in");
    } else {
        stack();
        // Keep the pile centered while images load or the grid changes columns.
        const resize = "ResizeObserver" in window ? new ResizeObserver(stack) : null;
        resize?.observe(grid);

        const spread = () => {
            observer.disconnect();
            resize?.disconnect();
            section.removeEventListener("focusin", spread);
            section.classList.add("in");
        };
        const threshold = 0.45;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.intersectionRatio >= threshold)) spread();
        }, { threshold });
        observer.observe(grid);
        section.addEventListener("focusin", spread);
    }

    // Card tilt: max 5deg, follows cursor, eases back on leave
    const hasHover = window.matchMedia("(hover: hover)").matches;
    if (!reduce && hasHover) {
        const MAX = 5;
        section.querySelectorAll(".card").forEach((card) => {
            const tilt = card.querySelector(".tilt");
            if (!tilt) return;

            card.addEventListener("mousemove", (e) => {
                if (card.classList.contains("is-lifted")) return;
                const r = tilt.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
                const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
                tilt.classList.add("moving");
                tilt.style.setProperty("--ry", (x * MAX).toFixed(2) + "deg");
                tilt.style.setProperty("--rx", (-y * MAX).toFixed(2) + "deg");
            });

            card.addEventListener("mouseleave", () => {
                tilt.classList.remove("moving");
                tilt.style.setProperty("--rx", "0deg");
                tilt.style.setProperty("--ry", "0deg");
            });
        });
    }

    const preview = section.querySelector(".moments-focus-backdrop");
    if (!preview) return;

    const image = preview.querySelector(".moments-focus-card");
    const send = preview.querySelector(".moments-focus-send");
    let activeCard;
    let hoverTimer;
    let lastScroll = -Infinity;
    function cancelHover() {
        clearTimeout(hoverTimer);
        hoverTimer = null;
    }
    function cancelForScroll() {
        lastScroll = performance.now();
        cancelHover();
    }
    window.addEventListener("scroll", cancelForScroll, { passive: true });
    window.addEventListener("wheel", cancelForScroll, { passive: true });
    window.addEventListener("blur", cancelHover);
    const hint = preview.querySelector("#moments-preview-hint");
    const letter = preview.querySelector(".moments-letter");
    const lid = preview.querySelector(".moments-lid");
    const envelope = preview.querySelectorAll(".moments-envelope, .moments-pocket, .moments-lid");
    let canSend;

    function setSendMode(share) {
        canSend = share;
        hint.textContent = share
            ? "Choose an app to send this card and let them know you’re thinking of them."
            : "Save this card, then send it with a personal note to someone you love.";
    }

    function revealLetter() {
        if (reduce) return;
        // Move the flap behind the paper as it turns edge-on.
        lid.animate([
            { transform: "rotateX(0deg)", zIndex: 3 },
            { transform: "rotateX(90deg)", zIndex: 3, offset: .49 },
            { transform: "rotateX(90deg)", zIndex: 0, offset: .5 },
            { transform: "rotateX(180deg)", zIndex: 0 }
        ], { duration: 490, easing: "ease-in-out" });

        envelope.forEach((part) => {
            part.animate([
                { translate: "0 0" },
                { translate: "0 185%" }
            ], { delay: 520, duration: 670, easing: "cubic-bezier(.52,0,.35,1)", fill: "backwards" });
        });
        letter.animate([
            { transform: "translateY(19%) scale(.69)", offset: 0 },
            { transform: "translateY(19%) scale(.69)", offset: .28, easing: "ease-in-out" },
            { transform: "translateY(-12%) scale(.86)", offset: .72, easing: "ease-out" },
            { transform: "rotate(-4deg) scale(1.025)", offset: .91 },
            { transform: "rotate(-3deg)" }
        ], { duration: 1320 });
    }

    function openPreview(card) {
        cancelHover();
        if (preview.open) return;

        const face = card.querySelector(".face");
        activeCard = card;
        image.src = face.currentSrc || face.src;
        image.alt = face.alt;
        send.href = image.src;
        send.download = image.src.split("/").pop();
        setSendMode(!!navigator.share && /^https?:/.test(location.protocol));
        preview.showModal();
        card.classList.add("is-lifted");

        revealLetter();
    }

    function dismissPreview() {
        cancelHover();
        preview.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
        activeCard.classList.remove("is-lifted");
        preview.close();
    }

    cards.forEach((card) => {
        const link = card.querySelector("a");
        link.setAttribute("aria-haspopup", "dialog");
        // Require actual movement so dismissing over another card doesn't reopen it.
        link.addEventListener("pointermove", (event) => {
            if (event.pointerType !== "mouse" || hoverTimer || preview.open) return;
            if (performance.now() - lastScroll < 300 || event.buttons) return;
            hoverTimer = setTimeout(() => {
                hoverTimer = null;
                if (link.matches(":hover")) openPreview(card);
            }, 5000);
        });
        link.addEventListener("pointerleave", cancelHover);
        link.addEventListener("pointercancel", cancelHover);
        link.addEventListener("click", (event) => {
            event.preventDefault();
            openPreview(card);
        });
    });

    preview.addEventListener("cancel", (event) => {
        event.preventDefault();
        dismissPreview();
    });
    preview.addEventListener("click", (event) => {
        if (event.target !== image && !send.contains(event.target)) dismissPreview();
    });

    send.addEventListener("click", async (event) => {
        if (!canSend) return;
        event.preventDefault();
        const url = send.href;
        try {
            const data = { title: image.alt };
            if (navigator.canShare) {
                const response = await fetch(url);
                if (!response.ok) throw new Error("Card unavailable");
                const file = new File([await response.blob()], send.download, { type: "image/png" });
                if (navigator.canShare({ files: [file] })) data.files = [file];
            }
            if (!preview.open || send.href !== url) return;
            if (!data.files) data.url = url;
            await navigator.share(data);
        } catch (error) {
            if (error.name !== "AbortError" && send.href === url) setSendMode(false);
        }
    });
})();

// =======================<<<<<>>>>>=======================

// The Spotlight note uses pen strokes, so each letter is drawn in writing order.
(() => {
    const scene = document.querySelector("#spotlight .spotlight_visual");
    if (!scene) return;
    const mail = scene.querySelector(".sp_mail");
    const book = scene.querySelector(".sp_book");
    const close = scene.querySelector(".sp_dismiss");
    const ink = scene.querySelector(".sp_ink");
    const hearts = scene.querySelector(".sp_hearts");

    const strokes = {
        D: "M2 2L1 17M0 2C17 -2 17 17 1 17",
        T: "M0 2Q6 0 13 1M7 1L6 17",
        H: "M2 1L1 17M12 1L11 17M1 10L12 8",
        M: "M0 17L2 1L7 14L13 1L13 17",
        a: "M9 9C7 3 0 10 1 15S7 16 9 7Q7 19 11 16",
        b: "M2 16Q6 -2 3 1T1 15C5 3 14 6 9 14Q5 19 2 16",
        c: "M9 9C9 3 0 8 1 14Q2 20 10 14",
        d: "M9 9C5 2 -2 14 2 17S10 7 11 0Q7 19 11 16",
        e: "M1 13C12 12 9 3 4 8S0 21 10 14",
        f: "M10 3C6 -3 3 6 3 21Q3 25 1 22M0 10L9 9",
        g: "M9 9C4 2 -2 15 2 17S8 11 9 7C9 20 6 28 0 22Q0 19 11 16",
        h: "M2 1L1 17C4 5 11 4 9 12Q8 19 11 16",
        i: "M3 8Q0 20 5 16M4 3L4 3.5",
        j: "M5 8Q6 27 -1 22M5 3L5 3.5",
        k: "M3 1L1 17M9 7L2 13L10 17",
        l: "M1 13Q8 -2 4 1C0 3 -1 23 6 16",
        m: "M1 7L1 17C4 4 9 4 7 16C10 4 16 5 14 13Q14 19 17 16",
        n: "M1 7L1 17C4 6 11 3 9 13Q8 19 12 16",
        o: "M7 8C3 4 -2 15 3 17S12 9 7 8Q6 11 11 10",
        p: "M2 7L1 23M2 13C6 2 14 6 9 14Q7 18 2 16",
        r: "M1 7L1 17Q4 5 9 8",
        s: "M9 8Q5 5 2 9C0 12 11 12 8 16Q4 19 1 16",
        t: "M5 3Q0 23 9 15M0 9L10 8",
        u: "M2 7C-2 23 7 18 9 7Q7 19 12 16",
        v: "M1 7L4 17Q10 11 9 7",
        w: "M1 7Q1 26 8 9Q10 26 16 7",
        y: "M1 7C0 21 6 19 9 7C9 22 3 27 0 22Q0 20 11 16",
        "’": "M3 1L2 5", ".": "M2 16L2 17"
    };
    const widths = { " ": 6, "’": 5, ".": 5, i: 6, j: 6, l: 7, m: 18, w: 17, M: 16, H: 14, T: 14 };
    const lines = ["Thank you for", "always seeing the", "big picture and", "projecting so much", "love into our lives.", "Happy Mother’s Day", "to a truly stellar", "mom."];
    let letter = 0;
    lines.forEach((line, row) => {
        let x = 130 - [...line].reduce((sum, ch) => sum + (widths[ch] || 12), 0) / 2;
        for (const ch of line) {
            if (strokes[ch]) {
                const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                path.setAttribute("d", strokes[ch]);
                path.setAttribute("pathLength", "1");
                path.setAttribute("transform", `translate(${x} ${6 + row * 30 + Math.sin(letter) * .6}) skewX(-8)`);
                path.style.setProperty("--ink-delay", (letter++ * .03) + "s");
                ink.append(path);
            }
            x += widths[ch] || 12;
        }
    });

    for (let i = 0; i < 10; i++) {
        const heart = document.createElement("span");
        heart.textContent = "♥";
        heart.style.left = (i % 2 ? 94 : 3) + "%";
        heart.style.top = (18 + (i * 27) % 74) + "%";
        heart.style.setProperty("--drift", (i % 2 ? 1 : -1) * (3 + i % 4) + "cqw");
        heart.style.setProperty("--heart-delay", (2.2 + i * .11) + "s");
        hearts.append(heart);
    }

    function sizeCover() {
        scene.style.setProperty("--sp-scale", scene.clientWidth * .45 / 300);
    }
    new ResizeObserver(sizeCover).observe(scene);
    sizeCover();

    function showCard(open) {
        scene.classList.toggle("sp_reading", open);
        mail.setAttribute("aria-expanded", String(open));
        mail.inert = open;
        book.setAttribute("aria-hidden", String(!open));
        close.hidden = !open;
        (open ? close : mail).focus({ preventScroll: true });
    }
    mail.addEventListener("click", () => showCard(true));
    close.addEventListener("click", () => showCard(false));
    scene.addEventListener("keydown", event => {
        if (event.key === "Escape" && !close.hidden) showCard(false);
    });
})();

(() => {
    const spotlight = document.getElementById("spotlight");
    if (!spotlight) return;

    const desc = spotlight.querySelector(".sp_desc");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rawText = desc ? desc.textContent.trim() : "";

    const buildScanLines = () => {
        if (!desc || !rawText || reduce || spotlight.classList.contains("in")) return;

        desc.classList.remove("is-line-scan");
        desc.textContent = "";

        const words = rawText.split(/\s+/);
        const wordSpans = [];
        words.forEach((word, index) => {
            if (index > 0) desc.appendChild(document.createTextNode(" "));
            const span = document.createElement("span");
            span.textContent = word;
            desc.appendChild(span);
            wordSpans.push(span);
        });

        const lines = [];
        let currentTop = null;
        let currentLine = [];

        wordSpans.forEach((span) => {
            const top = span.getBoundingClientRect().top;
            if (currentTop === null || Math.abs(top - currentTop) <= 4) {
                currentTop = currentTop === null ? top : currentTop;
                currentLine.push(span.textContent);
            } else {
                lines.push(currentLine.join(" "));
                currentLine = [span.textContent];
                currentTop = top;
            }
        });
        if (currentLine.length) lines.push(currentLine.join(" "));

        desc.textContent = "";
        desc.setAttribute("aria-label", rawText);
        desc.classList.add("is-line-scan");

        lines.forEach((lineText, idx) => {
            const row = document.createElement("span");
            row.className = "sp_scan_line";
            row.style.setProperty("--line-i", String(idx));

            const sharp = document.createElement("span");
            sharp.className = "sp_scan_sharp";
            sharp.textContent = lineText;

            const blur = document.createElement("span");
            blur.className = "sp_scan_blur";
            blur.setAttribute("aria-hidden", "true");
            blur.textContent = lineText;

            const beam = document.createElement("span");
            beam.className = "sp_scan_beam";
            beam.setAttribute("aria-hidden", "true");

            row.appendChild(sharp);
            row.appendChild(blur);
            row.appendChild(beam);
            desc.appendChild(row);
        });
    };

    buildScanLines();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(buildScanLines);
    }

    let lastWidth = window.innerWidth;
    window.addEventListener("resize", () => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;

        if (!spotlight.classList.contains("in")) {
            buildScanLines();
        } else if (desc && desc.classList.contains("is-line-scan")) {
            desc.textContent = rawText;
            desc.classList.remove("is-line-scan");
        }
    });

    requestAnimationFrame(() => spotlight.classList.add("in"));
})();

// =======================<<<<<>>>>>=======================

// ! Cards With Meaning Section (Word Reveal & Click 3D Card Sequence)

(() => {
    const section = document.getElementById("meaning");
    if (!section) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const subdesc = section.querySelector(".mn_subdesc");

    // Split description paragraph into individual word spans (40ms stagger)
    if (subdesc && !reduce) {
        const text = subdesc.textContent.trim();
        const words = text.split(/\s+/);
        subdesc.setAttribute("aria-label", text);
        subdesc.textContent = "";

        words.forEach((word, index) => {
            if (index > 0) subdesc.appendChild(document.createTextNode(" "));
            const span = document.createElement("span");
            span.className = "mn_word";
            span.setAttribute("aria-hidden", "true");
            span.style.setProperty("--wi", String(index));
            span.textContent = word;
            subdesc.appendChild(span);
        });
    }

    requestAnimationFrame(() => section.classList.add("in"));

    // Interactive 5-step card open/close sequence on click
    const cards = section.querySelectorAll(".mn_card");

    // Each strip hinges on the previous one. Keep both faces at full size
    // and clip them so the illustration stays aligned across the bend.
    function curvePage(leaf) {
        const count = 10;
        const faces = [...leaf.children];
        let parent = leaf;
        for (let i = 0; i < count; i++) {
            const strip = document.createElement("div");
            strip.className = "mn_page_strip";
            strip.style.setProperty("--start", (100 * i / count) + "%");
            strip.style.setProperty("--end", (100 * (count - i - 1) / count) + "%");
            strip.setAttribute("aria-hidden", "true");
            strip.append(...faces.map(face => face.cloneNode(false)));
            parent.append(strip);
            parent = strip;
        }
    }

    function setCardOpen(card, open) {
        const visual = card.querySelector(".mn_visual");
        const stage = card.querySelector(".mn_stage");
        const closeBtn = card.querySelector(".mn_close_btn");
        const openCta = card.querySelector(".mn_open_cta");

        card.classList.toggle("is-open", open);
        if (!open) card.querySelector(".mn_page_strip")?.remove();
        if (visual) visual.setAttribute("aria-expanded", String(open));
        if (stage) stage.setAttribute("aria-hidden", String(!open));
        if (closeBtn) closeBtn.tabIndex = open ? 0 : -1;
        if (openCta) openCta.tabIndex = open ? 0 : -1;
    }

    function resetEnvelope(clickTarget = null) {
        const openCard = section.querySelector(".mn_card.is-open");
        if (openCard && !openCard.contains(clickTarget)) setCardOpen(openCard, false);
    }

    document.addEventListener("click", (event) => resetEnvelope(event.target), true);

    section.addEventListener("pointerleave", (event) => {
        // Touch releases also fire pointerleave, immediately after a tap.
        if (event.pointerType === "mouse") resetEnvelope();
    });
    section.addEventListener("focusout", (event) => {
        if (event.relatedTarget && !section.contains(event.relatedTarget)) resetEnvelope();
    });
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) resetEnvelope();
        }).observe(section);
    }

    cards.forEach((card) => {
        const visual = card.querySelector(".mn_visual");
        const closeBtn = card.querySelector(".mn_close_btn");
        if (!visual) return;

        const leaf = visual.querySelector(".mn_cover_leaf");
        leaf.addEventListener("animationstart", (event) => {
            if (event.animationName === "mnCardUnfold" && !reduce && !leaf.querySelector(".mn_page_strip")) {
                curvePage(leaf);
            }
        });
        leaf.addEventListener("animationend", (event) => {
            if (event.animationName === "mnCardUnfold") leaf.querySelector(".mn_page_strip")?.remove();
        });

        visual.addEventListener("click", (e) => {
            if (e.target.closest(".mn_close_btn")) {
                setCardOpen(card, false);
                return;
            }

            const willOpen = !card.classList.contains("is-open");
            cards.forEach((other) => {
                if (other !== card) setCardOpen(other, false);
            });
            setCardOpen(card, willOpen);
        });

        card.addEventListener("keydown", (e) => {
            if (e.target === visual && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                const willOpen = !card.classList.contains("is-open");
                cards.forEach((other) => {
                    if (other !== card) setCardOpen(other, false);
                });
                setCardOpen(card, willOpen);
            } else if (e.key === "Escape" && card.classList.contains("is-open")) {
                setCardOpen(card, false);
                visual.focus({ preventScroll: true });
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                setCardOpen(card, false);
                visual.focus();
            });
        }

    });
})();

// =======================<<<<<>>>>>=======================

// ! Pre Loader By Jquery

// $(window).on("load", function () {
//     $("#pre_Loader").fadeOut(2000);
// });

// =======================<<<<<>>>>>=======================


// ! Custom Fixed NavBar

// $(function () {
//     $(window).scroll(function () {
//         if ($(window).scrollTop() > 400) {
//             $("header").addClass("active");
//         } else {
//             $("header").removeClass("active");
//         }
//     });
// });

// =======================<<<<<>>>>>=======================


// ! Back To Top (Jquery)

// let btn = $('#backToTop');
// $(window).on('scroll', function () {
//     if ($(window).scrollTop() > 300) {
//         btn.addClass('show');
//     } else {
//         btn.removeClass('show');
//     }
// });
// btn.on('click', function (e) {
//     e.preventDefault();
//     $('html, body').animate({
//         scrollTop: 0
//     }, '1000');
// });


// =======================<<<<<>>>>>=======================

// ! Easy Responsive Tabs

// $(document).ready(function () {
//     $('#horizontalTab').easyResponsiveTabs({
//         type: 'default',
//         width: 'auto',
//         fit: true,
//         closed: 'accordion',
//         activate: function (event) {
//             var $tab = $(this);
//             var $info = $('#tabInfo');
//             var $name = $('span', $info);
//             $name.text($tab.text());
//             $info.show();
//         }
//     });
// });

// =======================<<<<<>>>>>=======================


// ! Swiper Slider

// var swiper = new Swiper(".mySwiper", {
//     loop: true,
//     // centeredSlides: true,
//     slidesPerView: 3,
//     spaceBetween: 30,
//     autoplay: {
//         delay: 1000,
//         disableOnInteraction: true,
//     },
//     speed: 1500,
//     // direction: "vertical",
//     navigation: {
//         nextEl: ".swiper-button-next",
//         prevEl: ".swiper-button-prev",
//     },
// });

// Autoplay Stop on Hover

/* $(".swiper").mouseenter(function () {
    swiper.autoplay.stop();
});

$(".swiper").mouseleave(function () {
    swiper.autoplay.start();
});

*/

// =======================<<<<<>>>>>=======================

// Run section entrances independently of the viewport.
requestAnimationFrame(() => {
    document.querySelectorAll(".section").forEach(section => section.classList.add("in"));
});

// ! Stories: Drag to scroll the portraits (touch scrolls natively)

(() => {
    const strip = document.querySelector(".stories .people");
    if (!strip) return;

    let startX = null;
    let startScroll = 0;

    strip.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse") return;
        startX = e.clientX;
        startScroll = strip.scrollLeft;
        strip.classList.add("dragging");
    });

    window.addEventListener("pointermove", (e) => {
        if (startX !== null) {
            strip.scrollLeft = startScroll - (e.clientX - startX);
        }
    });

    window.addEventListener("pointerup", () => {
        startX = null;
        strip.classList.remove("dragging");
    });
})();

// =======================<<<<<>>>>>=======================

// ! Feedback form submission

(() => {
    const feedbackForm = document.getElementById("feedbackForm");
    const status = document.getElementById("status");
    if (!feedbackForm || !status) return;

    feedbackForm.addEventListener("submit", (e) => {
        e.preventDefault();
        status.textContent = "Thank you for your feedback!";
        e.target.reset();
    });
})();
