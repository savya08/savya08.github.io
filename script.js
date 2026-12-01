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
        readMoreLink.textContent = isExpanded ? "Read More" : "Show Less";
    });
}
