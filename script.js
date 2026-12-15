const tabAliases = {
    publications: "research",
    experience: "experiences",
    cv: "documents",
};

const tabHashes = {
    research: "publications",
    experiences: "experience",
    documents: "documents",
    news: "news",
    home: "home",
};

function resolveTabName(name) {
    return tabAliases[name] || name;
}

function showTab(tabName, updateHash = true) {
    tabName = resolveTabName(tabName);

    const tabContents = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].style.display = "none";
    }

    const tabToShow = document.getElementById(tabName);
    if (!tabToShow) {
        return;
    }

    tabToShow.style.display = "block";

    const tabs = document.getElementsByClassName("tab");
    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove("active");
    }

    const clickedTab = document.querySelector(`[onclick*="showTab('${tabName}')"]`);
    if (clickedTab) {
        clickedTab.classList.add("active");
    }

    if (updateHash) {
        history.replaceState(null, "", "#" + (tabHashes[tabName] || tabName));
    }
}

function tabFromHash() {
    const raw = location.hash.replace(/^#/, "");
    const tabName = resolveTabName(raw);
    return document.getElementById(tabName) ? tabName : "home";
}

showTab(tabFromHash(), true);

window.addEventListener("hashchange", function () {
    showTab(tabFromHash(), false);
});

const readMoreLink = document.getElementById("read-more");
if (readMoreLink) {
    readMoreLink.addEventListener("click", function (e) {
        e.preventDefault();
        var hiddenItems = document.querySelectorAll(".hidden");
        if (!hiddenItems.length) {
            return;
        }

        var isExpanded = hiddenItems[0].style.display === "list-item";
        hiddenItems.forEach(function (item) {
            item.style.display = isExpanded ? "none" : "list-item";
        });
        readMoreLink.textContent = isExpanded ? "Show more" : "Show less";
    });
}

(function initHighlightsStrip() {
    var track = document.querySelector(".hl-track");
    if (!track) {
        return;
    }

    var hl = track.closest(".hl");
    var viewport = hl.querySelector(".hl-viewport");
    var sets = track.querySelectorAll(".hl-set");
    var set = sets[0];
    var STEP = 348;

    if (sets[1]) {
        sets[1].innerHTML = "";
        Array.prototype.forEach.call(set.querySelectorAll(".hl-card"), function (card) {
            sets[1].appendChild(card.cloneNode(true));
        });
        Array.prototype.forEach.call(sets[1].querySelectorAll("video"), function (video) {
            video.muted = true;
            var play = video.play();
            if (play && play.catch) {
                play.catch(function () {});
            }
        });
    }

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
        hl.querySelector(".hl-prev").addEventListener("click", function () {
            viewport.scrollBy({ left: -STEP, behavior: "smooth" });
        });
        hl.querySelector(".hl-next").addEventListener("click", function () {
            viewport.scrollBy({ left: STEP, behavior: "smooth" });
        });
        return;
    }

    var NORMAL = 38;
    var HOVER = 0;
    var x = 0;
    var speed = NORMAL;
    var target = NORMAL;
    var last = null;
    var hovering = false;
    var touching = false;
    var dragging = false;
    var idleTimer = null;
    var pendingShift = 0;
    var moved = 0;

    function stepSize() {
        var cards = set.querySelectorAll(".hl-card");
        if (cards.length >= 2) {
            return cards[1].offsetLeft - cards[0].offsetLeft;
        }
        return cards[0] ? cards[0].offsetWidth + 12 : STEP;
    }

    function wantSpeed() {
        return dragging || touching || hovering ? HOVER : NORMAL;
    }

    function userActive() {
        target = 0;
        clearTimeout(idleTimer);
        idleTimer = setTimeout(function () {
            target = wantSpeed();
        }, 2500);
    }

    function wrap() {
        var w = set.offsetWidth;
        if (w > 0) {
            while (x <= -w) {
                x += w;
            }
            while (x > 0) {
                x -= w;
            }
        }
    }

    function nudge(dir) {
        pendingShift += dir * stepSize();
        userActive();
    }

    hl.addEventListener("mouseenter", function () {
        hovering = true;
        if (!idleTimer) {
            target = wantSpeed();
        }
    });
    hl.addEventListener("mouseleave", function () {
        hovering = false;
        if (!idleTimer) {
            target = wantSpeed();
        }
    });
    hl.addEventListener("focusin", function () {
        target = 0;
    });
    hl.addEventListener("focusout", function () {
        if (!idleTimer) {
            target = wantSpeed();
        }
    });

    hl.querySelector(".hl-prev").addEventListener("click", function () {
        nudge(1);
    });
    hl.querySelector(".hl-next").addEventListener("click", function () {
        nudge(-1);
    });

    viewport.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") {
            e.preventDefault();
            nudge(1);
        }
        if (e.key === "ArrowRight") {
            e.preventDefault();
            nudge(-1);
        }
    });

    viewport.addEventListener(
        "wheel",
        function (e) {
            if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) {
                return;
            }
            e.preventDefault();
            x -= e.deltaX;
            wrap();
            userActive();
        },
        { passive: false }
    );

    var startX = 0;
    var startPos = 0;
    var pressed = false;

    viewport.addEventListener("pointerdown", function (e) {
        if (e.button !== 0 && e.pointerType === "mouse") {
            return;
        }
        pressed = true;
        dragging = false;
        touching = true;
        moved = 0;
        startX = e.clientX;
        startPos = x;
        target = 0;
        clearTimeout(idleTimer);
        idleTimer = null;
    });

    viewport.addEventListener("pointermove", function (e) {
        if (!pressed) {
            return;
        }
        var dx = e.clientX - startX;
        moved = Math.max(moved, Math.abs(dx));
        if (!dragging) {
            if (moved <= 6) {
                return;
            }
            dragging = true;
            target = 0;
            viewport.classList.add("is-dragging");
            try {
                viewport.setPointerCapture(e.pointerId);
            } catch (err) {}
        }
        x = startPos + dx;
        wrap();
    });

    function endPress(e) {
        if (!pressed) {
            return;
        }
        pressed = false;
        touching = false;
        if (dragging) {
            dragging = false;
            viewport.classList.remove("is-dragging");
            try {
                viewport.releasePointerCapture(e.pointerId);
            } catch (err) {}
        }
        userActive();
    }

    viewport.addEventListener("pointerup", endPress);
    viewport.addEventListener("pointercancel", endPress);
    viewport.addEventListener(
        "click",
        function (e) {
            if (moved > 6) {
                e.preventDefault();
                e.stopPropagation();
                moved = 0;
            }
        },
        true
    );

    function step(t) {
        if (last !== null) {
            var dt = Math.min((t - last) / 1000, 0.05);
            speed += (target - speed) * Math.min(1, dt * 3);
            x -= speed * dt;
            if (pendingShift) {
                var m = pendingShift * Math.min(1, dt * 9);
                if (Math.abs(pendingShift) < 0.5) {
                    m = pendingShift;
                }
                x += m;
                pendingShift -= m;
            }
            wrap();
            track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
        }
        last = t;
        requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
})();
