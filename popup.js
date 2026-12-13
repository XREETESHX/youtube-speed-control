// ---------- DOM ----------
const speedBadge    = document.getElementById("speedBadge");
const speedValue    = document.getElementById("speedValue");
const speedSlider   = document.getElementById("speedSlider");
const presetButtons = document.querySelectorAll(".preset-btn");
const decrementBtn  = document.getElementById("decrement");
const incrementBtn  = document.getElementById("increment");
const resetBtn      = document.getElementById("reset");
const notYoutube    = document.getElementById("notYoutube");
const controls      = document.getElementById("controls");
const rememberToggle = document.getElementById("rememberToggle");
const indicatorToggle = document.getElementById("indicatorToggle");
const openShortcuts = document.getElementById("openShortcuts");

// ---------- State ----------
const MIN_SPEED = 0.25;
const MAX_SPEED = 4;
const STEP = 0.25;
const KEY_PREFIX = "ytspeed_";

let currentTabId = null;
let currentSpeed = 1;
let rememberPerTab = true;
let showIndicator = true;

// ---------- Init ----------
async function init() {
  // Load global settings
  const settings = await chrome.storage.sync.get({
    rememberPerTab: true,
    showIndicator: true,
  });
  rememberPerTab = settings.rememberPerTab;
  showIndicator = settings.showIndicator;
  rememberToggle.checked = rememberPerTab;
  indicatorToggle.checked = showIndicator;

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !isYouTube(tab.url)) {
    notYoutube.style.display = "block";
    controls.style.display = "none";
    return;
  }

  currentTabId = tab.id;

  // Read the current playback speed
  const speed = await getSpeedFromTab(tab.id);
  currentSpeed = speed !== null ? speed : 1;

  // Restore per-tab saved speed if enabled
  if (rememberPerTab) {
    const saved = await chrome.storage.session.get(KEY_PREFIX + tab.id);
    const savedSpeed = saved[KEY_PREFIX + tab.id];
    if (savedSpeed !== undefined && savedSpeed !== speed) {
      await setSpeedOnTab(tab.id, savedSpeed);
      currentSpeed = savedSpeed;
    }
  }

  // Show UI
  notYoutube.style.display = "none";
  controls.style.display = "block";
  updateUI();
}

function isYouTube(url) {
  return typeof url === "string" && /^https?:\/\/(www\.|m\.|music\.)?youtube\.com\//.test(url);
}

// ---------- Read current speed ----------
async function getSpeedFromTab(tabId) {
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const video = document.querySelector("video");
        return video ? video.playbackRate : null;
      },
    });
    return result;
  } catch (e) {
    console.warn("Could not read speed:", e);
    return null;
  }
}

// ---------- Set speed on tab ----------
async function setSpeedOnTab(tabId, speed) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (s) => {
        const video = document.querySelector("video");
        if (video) video.playbackRate = s;
      },
      args: [speed],
    });
  } catch (e) {
    console.warn("Could not set speed:", e);
  }
}

// ---------- Apply a speed ----------
async function applySpeed(speed) {
  // Clamp and round to nearest step
  speed = Math.round(speed / STEP) * STEP;
  speed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
  speed = Math.round(speed * 100) / 100; // avoid float artifacts

  currentSpeed = speed;

  // Save if per-tab memory is on
  if (rememberPerTab && currentTabId !== null) {
    await chrome.storage.session.set({ [KEY_PREFIX + currentTabId]: speed });
  }

  // Set on the page
  if (currentTabId !== null) {
    await setSpeedOnTab(currentTabId, speed);
  }

  // Update UI + badge
  updateUI();
  updateBadge(speed);

  // Pulse animation on the number
  speedValue.classList.remove("changed");
  void speedValue.offsetWidth;
  speedValue.classList.add("changed");
}

// ---------- UI update ----------
function updateUI() {
  const formatted = currentSpeed.toFixed(2);

  speedValue.textContent = formatted;
  speedBadge.textContent = formatted + "×";
  speedSlider.value = currentSpeed;

  // Slider fill
  const pct = ((currentSpeed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100;
  speedSlider.style.setProperty("--fill", pct + "%");

  // Preset active state
  presetButtons.forEach((btn) => {
    const s = parseFloat(btn.dataset.speed);
    btn.classList.toggle("active", Math.abs(s - currentSpeed) < 0.001);
  });
}

// ---------- Badge on extension icon ----------
function updateBadge(speed) {
  const text = speed === 1 ? "" : speed.toFixed(2).replace(/\.?0+$/, "") + "×";
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
  chrome.action.setBadgeTextColor({ color: "#ffffff" });
}

// ---------- Event listeners ----------
speedSlider.addEventListener("input", () => {
  const v = parseFloat(speedSlider.value);
  // Update the visual immediately for snappy feel
  speedValue.textContent = v.toFixed(2);
  speedBadge.textContent = v.toFixed(2) + "×";
  const pct = ((v - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100;
  speedSlider.style.setProperty("--fill", pct + "%");
});

speedSlider.addEventListener("change", () => {
  const v = parseFloat(speedSlider.value);
  applySpeed(v);
});

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    applySpeed(parseFloat(btn.dataset.speed));
  });
});

decrementBtn.addEventListener("click", () => {
  applySpeed(currentSpeed - STEP);
});

incrementBtn.addEventListener("click", () => {
  applySpeed(currentSpeed + STEP);
});

resetBtn.addEventListener("click", () => {
  applySpeed(1);
});

rememberToggle.addEventListener("change", async () => {
  rememberPerTab = rememberToggle.checked;
  await chrome.storage.sync.set({ rememberPerTab });
  if (!rememberPerTab && currentTabId !== null) {
    await chrome.storage.session.remove(KEY_PREFIX + currentTabId);
  }
});

indicatorToggle.addEventListener("change", async () => {
  showIndicator = indicatorToggle.checked;
  await chrome.storage.sync.set({ showIndicator });
  // Notify the content script
  if (currentTabId !== null) {
    try {
      await chrome.tabs.sendMessage(currentTabId, {
        type: "SET_INDICATOR",
        enabled: showIndicator,
      });
    } catch (e) { /* content script may not be injected yet */ }
  }
});

openShortcuts.addEventListener("click", () => {
  chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  window.close();
});

// ---------- Boot ----------
init();