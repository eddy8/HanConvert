(function () {
  var STORAGE_KEY = "jianfan-theme";
  var root = document.documentElement;
  var labels = {
    "zh-cn": ["切换到亮色主题", "切换到暗色主题"],
    "zh-tw": ["切換到亮色主題", "切換到暗色主題"],
    en: ["Switch to light theme", "Switch to dark theme"],
    ja: ["ライトテーマに切り替え", "ダークテーマに切り替え"],
    ko: ["라이트 테마로 전환", "다크 테마로 전환"]
  };

  function readStored() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function preferredTheme() {
    var stored = readStored();
    if (stored) return stored;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function labelFor(theme) {
    var lang = (root.lang || "zh-CN").toLowerCase();
    if (lang === "zh-hant" || lang.startsWith("zh-hant-")) lang = "zh-tw";
    var set = labels[lang] || labels[lang.split("-")[0]] || labels["zh-cn"];
    return theme === "light" ? set[1] : set[0];
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var button = document.getElementById("themeToggle");
    if (!button) return;
    var label = labelFor(theme);
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
  }

  applyTheme(preferredTheme());

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== "function" || !target.closest("#themeToggle")) return;
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      /* Storage can be unavailable; the choice still applies to this page view. */
    }
    applyTheme(next);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyTheme(root.getAttribute("data-theme") || "dark");
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) applyTheme(preferredTheme());
  });
})();

// The static link still opens the footer directory without dialog support.
(function () {
  function setupDirectory() {
    const trigger = document.querySelector(".tool-index");
    const directory = document.getElementById("tool-directory");
    if (!trigger || !directory || typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const dialog = document.createElement("dialog");
      dialog.className = "tool-finder";
      dialog.setAttribute("aria-labelledby", "finderTitle");
      const bar = document.createElement("div");
      bar.className = "finder-bar";
      const title = document.createElement("h2");
      title.id = "finderTitle";
      title.textContent = trigger.textContent;
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = trigger.dataset.close;
      close.addEventListener("click", () => dialog.close());
      const input = document.createElement("input");
      input.type = "search";
      input.name = "tool";
      input.autocomplete = "off";
      input.autofocus = true;
      input.placeholder = trigger.dataset.search + "…";
      input.setAttribute("aria-label", trigger.dataset.search);
      bar.append(title, close, input);

      const list = directory.cloneNode(true);
      list.removeAttribute("id");
      list.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      const empty = document.createElement("p");
      empty.setAttribute("role", "status");
      const normalize = (value) => value.normalize("NFKC").toLowerCase().trim();
      const tools = Array.from(list.querySelectorAll("li"), item => ({
        item, text: normalize(item.closest(".site-directory-group").querySelector("p").textContent + " " + item.textContent)
      }));
      input.addEventListener("input", () => {
        const terms = normalize(input.value).split(/\s+/);
        for (const { item, text } of tools) item.hidden = !terms.every(term => text.includes(term));
        for (const group of list.children) group.hidden = !group.querySelector("li:not([hidden])");
        empty.textContent = list.querySelector("li:not([hidden])") ? "" : trigger.dataset.empty;
      });
      input.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        if (event.key === "Enter") list.querySelector("li:not([hidden]) a")?.click();
        if (event.key === "Escape") {
          event.preventDefault();
          dialog.close();
        }
      });
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog || event.target.closest("a")) dialog.close();
      });
      dialog.addEventListener("close", () => {
        dialog.remove();
        trigger.focus({ preventScroll: true });
      }, { once: true });
      const panel = document.createElement("div");
      panel.append(bar, list, empty);
      dialog.append(panel);
      document.body.append(dialog);
      dialog.showModal();
    });
  }
  document.addEventListener("DOMContentLoaded", setupDirectory, { once: true });
})();
