const MIN_SPEED = 0.25;
const MAX_SPEED = 4;
const STEP = 0.25;

// ---------- Respond to keyboard shortcuts ----------
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !/^https?:\/\/(www\.|m\.|music\.)?youtube\.com\//.test(tab.url)) {
    return;
  }

  // Read current speed from the page
  let current = 1;
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const v = document.querySelector("video");
        return v ? v.playbackRate : 1;
      },
    });
    if (typeof result === "number") current = result;
  } catch (e) {
    return;
  }

  let next = current;

  if (command === "speed-up") {
    next = Math.min(MAX_SPEED, roundToStep(current + STEP));
  } else if (command === "speed-down") {
    next = Math.max(MIN_SPEED, roundToStep(current - STEP));
  } else if (command === "speed-reset") {
    next = 1;
  }

  // Apply
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (s) => {
        const v = document.querySelector("video");
        if (v) v.playbackRate = s;
      },
      args: [next],
    });

    // Update badge
    updateBadge(tab.id, next);

    // Save per-tab
    const settings = await chrome.storage.sync.get({ rememberPerTab: true });
    if (settings.rememberPerTab) {
      await chrome.storage.session.set({ ["ytspeed_" + tab.id]: next });
    }

    // Show a brief badge flash
    flashBadge(tab.id, next);
  } catch (e) {
    console.warn("Could not set speed:", e);
  }
});

function roundToStep(v) {
  return Math.round(v / STEP) * STEP;
}

// ---------- Badge helpers ----------
function updateBadge(tabId, speed) {
  const text = speed === 1 ? "" : speed.toFixed(2).replace(/\.?0+$/, "") + "×";
  chrome.action.setBadgeText({ tabId, text });
  chrome.action.setBadgeBackgroundColor({ tabId, color: "#ef4444" });
}

function flashBadge(tabId, speed) {
  updateBadge(tabId, speed);
  setTimeout(() => {
    // Reset after 2 seconds back to the actual current speed
    chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const v = document.querySelector("video");
        return v ? v.playbackRate : null;
      },
    }).then(([{ result }]) => {
      if (typeof result === "number") {
        updateBadge(tabId, result);
      } else {
        chrome.action.setBadgeText({ tabId, text: "" });
      }
    }).catch(() => {
      chrome.action.setBadgeText({ tabId, text: "" });
    });
  }, 2000);
}

// ---------- Inject content script when tab finishes loading ----------
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url &&
      /^https?:\/\/(www\.|m\.|music\.)?youtube\.com\//.test(tab.url)) {
    chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"],
    }).catch(() => {
      // Ignore — happens on pages where scripting is blocked
    });
  }
});