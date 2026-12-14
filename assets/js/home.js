(function () {
    "use strict";

    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    let savedTheme;
    try {
        savedTheme = localStorage.getItem("theme");
    } catch {
        // 浏览器禁止本地存储时仍允许在本页切换主题。
    }

    applyTheme(savedTheme || (systemTheme.matches ? "dark" : "light"));

    function initHome() {
        const themeToggle = document.getElementById("themeToggle");
        const currentYear = document.getElementById("currentYear");

        currentYear.textContent = String(new Date().getFullYear());
        updateThemeControl(themeToggle);

        themeToggle.addEventListener("click", () => {
            const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
            savedTheme = nextTheme;
            try {
                localStorage.setItem("theme", nextTheme);
            } catch {
                // 仅对当前页生效。
            }
            applyTheme(nextTheme);
            updateThemeControl(themeToggle);
        });

        systemTheme.addEventListener("change", (event) => {
            if (savedTheme) return;
            applyTheme(event.matches ? "dark" : "light");
            updateThemeControl(themeToggle);
        });

    }

    function applyTheme(theme) {
        root.dataset.theme = theme === "dark" ? "dark" : "light";
    }

    function updateThemeControl(button) {
        const isDark = root.dataset.theme === "dark";
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", isDark ? "切换到浅色主题" : "切换到深色主题");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initHome, { once: true });
    } else {
        initHome();
    }
})();
