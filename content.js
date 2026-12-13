(function () {
  "use strict";

  let indicatorEl = null;
  let hideTimer = null;
  let indicatorEnabled = true;

  // ---------- Load initial setting ----------
  chrome.storage.sync.get({ showIndicator: true }, (settings) => {
    indicatorEnabled = settings.showIndicator;
    attachVideoListener();
  });

  // ---------- Create the floating indicator ----------
  function createIndicator() {
    const el = document.createElement("div");
    el.id = "ytspeed-indicator";
    el.style.cssText = `
      position: fixed;
      top: 80px;
      right: 24px;
      background: rgba(239, 68, 68, 0.95);
      color: white;
      padding: 10px 16px;
      border-radius: 10px;
      font-family: 'Roboto', 'Segoe UI', sans-serif;
      font-size: 18px;
      font-weight: 800;
      z-index: 2147483647;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
      opacity: 0;
      transform: translateY(-10px);
      transition: opacity 0.2s, transform 0.2s;
      pointer-events: none;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.5px;
    `;
    document.body.appendChild(el);
    return el;
  }

  // ---------- Show the indicator ----------
  function showIndicator(speed) {
    if (!indicatorEnabled) return;
    if (!indicatorEl) indicatorEl = createIndicator();

    indicatorEl.textContent = speed.toFixed(2) + "×";
    indicatorEl.style.opacity = "1";
    indicatorEl.style.transform = "translateY(0)";

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      indicatorEl.style.opacity = "0";
      indicatorEl.style.transform = "translateY(-10px)";
    }, 1400);
  }

  // ---------- Watch for speed changes ----------
  function attachVideoListener() {
    // YouTube replaces <video> on navigation — poll for the current one
    let currentVideo = null;

    setInterval(() => {
      const video = document.querySelector("video");
      if (!video) return;

      if (video !== currentVideo) {
        currentVideo = video;
        let lastRate = video.playbackRate;

        video.addEventListener("ratechange", () => {
          if (video.playbackRate !== lastRate) {
            lastRate = video.playbackRate;
            showIndicator(video.playbackRate);
          }
        });
      }
    }, 1000);
  }

  // ---------- Messages from popup ----------
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "SET_INDICATOR") {
      indicatorEnabled = msg.enabled;
      sendResponse({ ok: true });
    }
    return true;
  });

})();