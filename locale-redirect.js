(() => {
  try {    
    const path = window.location.pathname.replace(/\/+$/, "/");
    const hasManualLocale = localStorage.getItem("jianfan-locale-manual") === "1";
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
    const normalizedLanguages = languages.filter(Boolean).map((language) => language.toLowerCase().replace("_", "-"));

    setupSegmentedRadioGroups();

    if (shouldShowMirrorBanner(normalizedLanguages)) {
      reserveMirrorBannerSpace();
      showMirrorBanner();
    }
    return;

    if (hasManualLocale || /^\/(zh-tw|en|ja|ko)(\/|$)/.test(path)) return;

    const localePath = normalizedLanguages.reduce((matchedPath, language) => {
      if (matchedPath) return matchedPath;
      if (language.startsWith("zh-hant") || language === "zh-tw" || language === "zh-hk" || language === "zh-mo") {
        return "/zh-tw/";
      }
      if (language.startsWith("zh")) return "/";
      if (language.startsWith("en")) return "/en/";
      if (language.startsWith("ja")) return "/ja/";
      if (language.startsWith("ko")) return "/ko/";
      return "";
    }, "");

    if (!localePath || localePath === "/") return;

    const suffix = path === "/" ? "" : path.slice(1);
    window.location.replace(`${localePath}${suffix}${window.location.search}${window.location.hash}`);
  } catch (error) {
    console.warn(error);
  }

  function shouldShowMirrorBanner(languages) {
    if (window.location.hostname === "jf.soushula.com") return false;
    if (localStorage.getItem("jianfan-mirror-banner-dismissed") === "1") return false;

    const primaryLanguage = languages[0];
    if (!primaryLanguage?.startsWith("zh")) return false;

    if (
      primaryLanguage.startsWith("zh-hant") ||
      primaryLanguage === "zh-tw" ||
      primaryLanguage === "zh-hk" ||
      primaryLanguage === "zh-mo"
    ) {
      return false;
    }

    return (
      primaryLanguage === "zh" ||
      primaryLanguage.startsWith("zh-hans") ||
      primaryLanguage === "zh-cn" ||
      primaryLanguage === "zh-sg" ||
      primaryLanguage === "zh-my"
    );
  }

  function setupSegmentedRadioGroups() {
    if (typeof document.querySelectorAll !== "function") return;
    const runAfterFrame = typeof window.requestAnimationFrame === "function"
      ? window.requestAnimationFrame.bind(window)
      : (callback) => setTimeout(callback, 0);

    const initialize = () => {
      document.querySelectorAll('[role="radiogroup"]').forEach((group) => {
        const radios = getRadioButtons(group);
        if (!radios.length || group.dataset.radioKeyboardReady === "1") return;

        group.dataset.radioKeyboardReady = "1";
        syncRadioTabStops(group);

        group.addEventListener("click", (event) => {
          if (!findClosestRadio(event.target)) return;
          runAfterFrame(() => syncRadioTabStops(group));
        });

        group.addEventListener("keydown", (event) => {
          const current = findClosestRadio(event.target);
          if (!current || current.closest('[role="radiogroup"]') !== group) return;

          const currentRadios = getRadioButtons(group);
          if (!currentRadios.length) return;

          const currentIndex = currentRadios.indexOf(current);
          if (currentIndex === -1) return;

          const nextIndex = getNextRadioIndex(event.key, currentIndex, currentRadios.length);
          if (nextIndex === currentIndex) return;

          event.preventDefault();
          const nextRadio = currentRadios[nextIndex];
          nextRadio.focus();
          nextRadio.click();
          runAfterFrame(() => syncRadioTabStops(group));
        });
      });
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initialize, { once: true });
      return;
    }

    initialize();
  }

  function findClosestRadio(target) {
    if (typeof target?.closest !== "function") return null;
    return target.closest('[role="radio"]');
  }

  function getRadioButtons(group) {
    return [...group.querySelectorAll('[role="radio"]')].filter((radio) => {
      return !radio.disabled && radio.getAttribute("aria-disabled") !== "true" && !radio.hidden;
    });
  }

  function getNextRadioIndex(key, currentIndex, radioCount) {
    switch (key) {
      case "ArrowRight":
      case "ArrowDown":
        return (currentIndex + 1) % radioCount;
      case "ArrowLeft":
      case "ArrowUp":
        return (currentIndex - 1 + radioCount) % radioCount;
      case "Home":
        return 0;
      case "End":
        return radioCount - 1;
      default:
        return currentIndex;
    }
  }

  function syncRadioTabStops(group) {
    const radios = getRadioButtons(group);
    if (!radios.length) return;

    const checkedRadio = radios.find((radio) => radio.getAttribute("aria-checked") === "true") || radios[0];
    radios.forEach((radio) => {
      radio.tabIndex = radio === checkedRadio ? 0 : -1;
    });
  }

  function reserveMirrorBannerSpace() {
    // Reserve the banner height before first paint so the page does not jump when the banner is inserted.
    const style = document.createElement("style");
    style.id = "mirrorSpeedBannerSpace";
    style.textContent = "html.has-mirror-banner body { padding-top: var(--mirror-banner-height, 52px); }";
    document.head.append(style);
    document.documentElement.classList.add("has-mirror-banner");
  }

  function releaseMirrorBannerSpace() {
    document.documentElement.classList.remove("has-mirror-banner");
    document.documentElement.style.removeProperty("--mirror-banner-height");
  }

  function showMirrorBanner() {
    const insertBanner = (banner) => {
      const skip = document.querySelector(".skip-nav");
      if (skip) skip.after(banner);
      else document.body.prepend(banner);
    };

    const renderBanner = () => {
      if (document.getElementById("mirrorSpeedBanner")) return;

      const style = document.createElement("style");
      style.textContent = `
        .mirror-speed-banner {
          position: absolute;
          top: 0;
          right: 0;
          left: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          min-height: 46px;
          padding: 0 18px;
          border-bottom: 1px solid var(--line);
          background: var(--bg-2);
          color: var(--ink-soft);
          font-family: var(--font-ui);
          font-size: 14px;
          line-height: 1.35;
        }
        .mirror-speed-banner a {
          flex: 0 0 auto;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          padding-inline: 6px;
          color: var(--ink);
          font-weight: 600;
          text-underline-offset: 3px;
        }
        .mirror-speed-banner button {
          display: grid;
          flex: 0 0 auto;
          width: 44px;
          height: 44px;
          place-items: center;
          border: 0;
          border-radius: 50%;
          background: transparent;
          color: var(--ink-soft);
          cursor: pointer;
          font: inherit;
        }
        .mirror-speed-banner a:focus-visible,
        .mirror-speed-banner button:focus-visible {
          outline: 3px solid var(--focus);
          outline-offset: 2px;
        }
        @media (max-width: 680px) {
          .mirror-speed-banner {
            gap: 8px;
            justify-content: space-between;
            padding: 0 8px;
            font-size: 13px;
          }
          .mirror-speed-banner span {
            display: none;
          }
        }
      `;

      const lang = document.documentElement.lang?.toLowerCase();
      const labels = {
        "zh-cn": ["访问缓慢？", "访问中国大陆镜像", "关闭镜像提示"],
        "zh-tw": ["載入緩慢嗎？", "前往中國大陸鏡像站", "關閉鏡像站提示"],
        en: ["Slow connection?", "Open mainland China mirror", "Dismiss mirror notice"],
        ja: ["読み込みが遅い場合は", "中国本土向けミラーサイトを開く", "ミラーサイトの案内を閉じる"],
        ko: ["접속이 느린가요?", "중국 본토용 미러 사이트 열기", "미러 사이트 안내 닫기"]
      };
      const [prompt, action, dismiss] = labels[lang === "zh-hant" ? "zh-tw" : lang] || labels[lang?.split("-")[0]] || labels["zh-cn"];
      const banner = document.createElement("div");
      banner.id = "mirrorSpeedBanner";
      banner.className = "mirror-speed-banner";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", action);

      const message = document.createElement("span");
      message.textContent = prompt;

      const link = document.createElement("a");
      link.href = "https://jf.soushula.com";
      link.textContent = action;
      link.target = "_blank";

      const closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.setAttribute("aria-label", dismiss);
      closeButton.textContent = "×";
      let observer;
      closeButton.addEventListener("click", () => {
        localStorage.setItem("jianfan-mirror-banner-dismissed", "1");
        observer?.disconnect();
        banner.remove();
        releaseMirrorBannerSpace();
      });

      banner.append(message, link, closeButton);
      document.head.append(style);
      // The head script runs before <body> exists; attach to <html> so the banner paints with the first frame.
      if (document.body) insertBanner(banner);
      else document.documentElement.append(banner);

      const syncHeight = () => {
        document.documentElement.style.setProperty("--mirror-banner-height", `${banner.offsetHeight}px`);
      };
      syncHeight();
      if (typeof ResizeObserver === "function") {
        observer = new ResizeObserver(syncHeight);
        observer.observe(banner);
      }
    };

    renderBanner();

    if (document.readyState === "loading") {
      // Move the banner into <body> once it is parsed so sibling selectors keep working.
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          const banner = document.getElementById("mirrorSpeedBanner");
          if (banner && document.body) insertBanner(banner);
        },
        { once: true }
      );
    }
  }
})();
