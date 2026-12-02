const DOORS = [
  { day: 1,  x: 3027, y: 1127, w: 360,  h: 556,  shape: "rect", anim: "frost",   sprite: "assets/sprites/snowball.png" },
  { day: 2,  x: 2664, y: 61,   w: 700,  h: 450,  shape: "rect", anim: "shutter", sprite: "assets/sprites/egg.png" },
  { day: 3,  x: 79,   y: 826,  w: 665,  h: 508,  shape: "rect", anim: "frost",   sprite: "assets/sprites/shark.png" },
  { day: 4,  x: 1351, y: 1106, w: 428,  h: 615,  shape: "rect", anim: "gift",    sprite: "assets/sprites/cupcake.png" },
  { day: 5,  x: 3031, y: 1733, w: 683,  h: 756,  shape: "rect", anim: "frost",   sprite: "assets/sprites/bear.png" },
  { day: 6,  x: 4297, y: 699,  w: 828,  h: 992,  shape: "rect", anim: "frost",   sprite: "assets/sprites/cookie.png" },
  { day: 7,  x: 3751, y: 1713, w: 675,  h: 790,  shape: "rect", anim: "gift",    sprite: "assets/sprites/shark.png" },
  { day: 8,  x: 1464, y: 1753, w: 761,  h: 727,  shape: "rect", anim: "frost",   sprite: "assets/sprites/pizza.png" },
  { day: 9,  x: 785,  y: 80,   w: 1116, h: 981,  shape: "rect", anim: "frost",   sprite: "assets/sprites/ice_cream.png" },
  { day: 10, x: 2652, y: 526,  w: 724,  h: 566,  shape: "rect", anim: "frost",   sprite: "assets/sprites/bear.png" },
  { day: 11, x: 4480, y: 1728, w: 580,  h: 762,  shape: "rect", anim: "frost",   sprite: "assets/sprites/cookie.png" },
  { day: 12, x: 772,  y: 1107, w: 558,  h: 613,  shape: "rect", anim: "gift",    sprite: "assets/sprites/shark.png" },
  { day: 13, x: 68,   y: 77,   w: 697,  h: 725,  shape: "rect", anim: "shutter", sprite: "assets/sprites/bear.png" },
  { day: 14, x: 1946, y: 69,   w: 679,  h: 999,  shape: "rect", anim: "gift",    sprite: "assets/sprites/snowball.png" },
  { day: 15, x: 3889, y: 67,   w: 1158, h: 599,  shape: "rect", anim: "shutter", sprite: "assets/sprites/cookie.png" },
  { day: 16, x: 77,   y: 1745, w: 1359, h: 741,  shape: "rect", anim: "frost",   sprite: "assets/sprites/pizza.png" },
  { day: 17, x: 1814, y: 1130, w: 412,  h: 576,  shape: "rect", anim: "gift",    sprite: "assets/sprites/ice_cream.png" },
  { day: 18, x: 3408, y: 687,  w: 849,  h: 1017, shape: "rect", anim: "frost",   sprite: "assets/sprites/cupcake.png" },
  { day: 19, x: 68,   y: 1369, w: 685,  h: 354,  shape: "rect", anim: "shutter", sprite: "assets/sprites/bear.png" },
  { day: 20, x: 5089, y: 1717, w: 669,  h: 758,  shape: "rect", anim: "frost",   sprite: "assets/sprites/shark.png" },
  { day: 21, x: 5084, y: 57,   w: 696,  h: 624,  shape: "rect", anim: "frost",   sprite: "assets/sprites/cookie.png" },
  { day: 22, x: 3403, y: 68,   w: 441,  h: 575,  shape: "rect", anim: "frost",   sprite: "assets/sprites/pizza.png" },
  { day: 23, x: 5167, y: 711,  w: 590,  h: 968,  shape: "rect", anim: "frost",   sprite: "assets/sprites/shark.png" },
  { day: 24, x: 2246, y: 1100, w: 754,  h: 1408, shape: "rect", anim: "door",    sprite: "assets/sprites/bear.png" }
];

const IMG_W = 5848;
const IMG_H = 2565;
const STORAGE_KEY = "pink_advent_opened_days_v6";
const LED_STORAGE_KEY = "pink_advent_led_prefs_v6";
const PET_STORAGE_KEY = "pink_advent_shark_unlocked_v6";
const PET_NAME_KEY = "pink_advent_shark_name_v6";

let openedDays = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
let sharkUnlocked = localStorage.getItem(PET_STORAGE_KEY) === "true";
let sharkName = localStorage.getItem(PET_NAME_KEY) || "desk shark";
let previewMode = CALENDAR_CONFIG.previewModeDefault || new URLSearchParams(location.search).get("preview") === "1";
let soundEnabled = true;
let audioCtx = null;
let activeCleanup = null;

const doorsLayer = document.getElementById("doors-layer");
const houseCamera = document.getElementById("house-camera");
const houseWrapper = document.getElementById("house-wrapper");
const progressBadge = document.getElementById("progress-badge");
const soundToggle = document.getElementById("sound-toggle");
const previewToggle = document.getElementById("preview-toggle");
const resetBtn = document.getElementById("reset-progress");
const ledPresetSelect = document.getElementById("led-preset");

const floatingPetEl = document.getElementById("floating-shark-pet");
const floatingPetTag = document.getElementById("floating-pet-tag");
const petSpeechEl = document.getElementById("pet-speech");
const petHeartsLayer = document.getElementById("pet-hearts-layer");

const stageOverlay = document.getElementById("door-stage-overlay");
const stageBadge = document.getElementById("door-stage-badge");
const animatedPortal = document.getElementById("animated-portal");
const stageCaption = document.getElementById("door-stage-caption");

const surpriseModal = document.getElementById("surprise-modal");
const surpriseCard = document.getElementById("surprise-card");
const surpriseBackdrop = document.getElementById("surprise-backdrop");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalDayChip = document.getElementById("modal-day-chip");
const modalTitle = document.getElementById("modal-title");
const modalSubtitle = document.getElementById("modal-subtitle");
const surpriseBody = document.getElementById("surprise-body");

function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playChime(type = "open") {
  if (!soundEnabled) return;
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    const notes = type === "locked"
      ? [240, 210]
      : type === "win"
      ? [523.25, 659.25, 783.99, 1046.5]
      : type === "hello"
      ? [659.25, 880]
      : [587.33, 783.99, 987.77];

    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.45);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.5);
    });
  } catch (e) {}
}

function playBubblePopSound() {
  if (!soundEnabled) return;
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  } catch (e) {}
}

function playNomNomSound() {
  if (!soundEnabled) return;
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    [0, 0.22, 0.44].forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now + offset);
      osc.frequency.exponentialRampToValueAtTime(590, now + offset + 0.08);
      osc.frequency.exponentialRampToValueAtTime(280, now + offset + 0.16);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.19);
    });
  } catch (e) {}
}

function playSharkVoice(mood = "random") {
  if (!soundEnabled) return;
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    const patterns = [
      { type: "sine", freqs: [520, 680, 880], step: 0.08 },
      { type: "triangle", freqs: [340, 490, 380, 580, 660], step: 0.07 },
      { type: "sine", freqs: [440, 493.88, 587.33, 659.25], step: 0.11 },
      { type: "sine", freqs: [740, 620, 830], step: 0.09 },
      { type: "triangle", freqs: [660, 784, 660, 880], step: 0.065 },
      { type: "sine", freqs: [523.25, 659.25, 783.99, 1046.5], step: 0.085 },
      { type: "sine", freqs: [390, 540, 720], step: 0.095 },
      { type: "triangle", freqs: [587.33, 659.25, 587.33, 783.99], step: 0.08 },
      { type: "sine", freqs: [880, 987.77, 1174.66], step: 0.075 },
      { type: "triangle", freqs: [310, 370, 440, 520, 620], step: 0.065 },
      { type: "sine", freqs: [659.25, 587.33, 523.25, 659.25], step: 0.095 },
      { type: "sine", freqs: [493.88, 659.25, 880, 987.77], step: 0.08 },
      { type: "triangle", freqs: [783.99, 659.25, 783.99, 1046.5], step: 0.075 },
      { type: "sine", freqs: [415.3, 523.25, 622.25, 830.6], step: 0.09 },
      { type: "sine", freqs: [600, 720, 640, 840, 960], step: 0.06 },
      { type: "triangle", freqs: [466.16, 587.33, 698.46, 932.33], step: 0.085 }
    ];
    const pick = mood === "pet"
      ? patterns[Math.random() > 0.5 ? 2 : 5]
      : patterns[Math.floor(Math.random() * patterns.length)];

    pick.freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = pick.type;
      osc.frequency.setValueAtTime(f, now + i * pick.step);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + i * pick.step + pick.step * 0.8);
      gain.gain.setValueAtTime(0.001, now + i * pick.step);
      gain.gain.linearRampToValueAtTime(0.11, now + i * pick.step + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * pick.step + pick.step + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * pick.step);
      osc.stop(now + i * pick.step + pick.step + 0.1);
    });
  } catch (e) {}
}

function showSharkSpeech(text, duration = 2200) {
  petSpeechEl.textContent = text;
  petSpeechEl.classList.remove("hidden");
  clearTimeout(showSharkSpeech._t);
  showSharkSpeech._t = setTimeout(() => petSpeechEl.classList.add("hidden"), duration);
}

function spawnSharkHearts() {
  for (let i = 0; i < 5; i++) {
    const h = document.createElement("span");
    h.className = "floating-heart";
    h.textContent = "♥";
    h.style.left = `${22 + Math.random() * 75}px`;
    h.style.top = `${10 + Math.random() * 40}px`;
    h.style.animationDelay = `${i * 0.08}s`;
    petHeartsLayer.appendChild(h);
    setTimeout(() => h.remove(), 1200);
  }
}

function petShark() {
  floatingPetEl.classList.remove("wiggle");
  void floatingPetEl.offsetWidth;
  floatingPetEl.classList.add("wiggle");
  spawnSharkHearts();
  playSharkVoice("pet");
  const lines = ["purrr", "i love pets!", "yay", "i love you", "WOOHOO"];
  showSharkSpeech(lines[Math.floor(Math.random() * lines.length)]);
}

function feedShark() {
  floatingPetEl.classList.remove("munching");
  void floatingPetEl.offsetWidth;
  floatingPetEl.classList.add("munching");

  const cookieEl = document.getElementById("pet-feeding-cookie");
  if (cookieEl) {
    cookieEl.classList.remove("hidden");
    cookieEl.style.animation = "none";
    void cookieEl.offsetWidth;
    cookieEl.style.animation = "";
    clearTimeout(feedShark._ct);
    feedShark._ct = setTimeout(() => cookieEl.classList.add("hidden"), 1150);
  }

  playNomNomSound();
  showSharkSpeech("nom nom nom! 🍪");
}

function renameShark() {
  openSurpriseModal(2);
  setTimeout(() => {
    const pop = document.getElementById("rename-inline-popup");
    const inp = document.getElementById("rename-inline-input");
    if (pop && inp) {
      pop.classList.remove("hidden");
      inp.value = sharkName;
      inp.focus();
      inp.select();
    }
  }, 60);
}

function initFloatingShark() {
  floatingPetTag.textContent = sharkName;
  if (sharkUnlocked) floatingPetEl.classList.remove("hidden");

  document.getElementById("pet-action-pet").addEventListener("click", (e) => { e.stopPropagation(); petShark(); });
  document.getElementById("pet-action-feed").addEventListener("click", (e) => { e.stopPropagation(); feedShark(); });
  document.getElementById("pet-action-name").addEventListener("click", (e) => { e.stopPropagation(); renameShark(); });

  setInterval(() => {
    if (!sharkUnlocked || floatingPetEl.classList.contains("hidden")) return;
    const idleLines = ["hi!", "blub blub!", "feed me a cookie?", "pet me"];
    showSharkSpeech(idleLines[Math.floor(Math.random() * idleLines.length)], 2600);
    playSharkVoice("random");
  }, 55000);

  let dragging = false;
  let moved = false;
  let offsetX = 0;
  let offsetY = 0;

  function onDown(e) {
    if (e.target.tagName === "BUTTON") return;
    dragging = true;
    moved = false;
    const rect = floatingPetEl.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
    floatingPetEl.style.bottom = "auto";
    floatingPetEl.style.right = "auto";
    floatingPetEl.style.left = `${rect.left}px`;
    floatingPetEl.style.top = `${rect.top}px`;
  }

  function onMove(e) {
    if (!dragging) return;
    moved = true;
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = Math.max(4, Math.min(window.innerWidth - 136, clientX - offsetX));
    const y = Math.max(4, Math.min(window.innerHeight - 148, clientY - offsetY));
    floatingPetEl.style.left = `${x}px`;
    floatingPetEl.style.top = `${y}px`;
  }

  function onUp() {
    if (dragging && !moved) petShark();
    dragging = false;
  }

  floatingPetEl.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  floatingPetEl.addEventListener("touchstart", onDown, { passive: false });
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onUp);
}

function triggerDirectDownload(href, filename) {
  const link = document.createElement("a");
  link.setAttribute("download", filename);
  link.setAttribute("href", href);
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    if (link.parentNode) link.parentNode.removeChild(link);
  }, 400);
}

function downloadCanvasAsPng(canvas, filename, fallbackSrc = null) {
  try {
    const dataUrl = canvas.toDataURL("image/png");
    triggerDirectDownload(dataUrl, filename);
  } catch (err) {
    if (fallbackSrc) {
      triggerDirectDownload(fallbackSrc, filename);
    } else {
      alert("Tip: to export images with local assets in this browser, open index.html via Live Server or localhost.");
    }
  }
}

const sideSettingsEl = document.getElementById("side-settings");
const menuToggleBtn = document.getElementById("menu-toggle-btn");
const menuCloseBtn = document.getElementById("menu-close-btn");

function setMenuOpen(open) {
  if (!sideSettingsEl || !menuToggleBtn) return;
  sideSettingsEl.classList.toggle("is-collapsed", !open);
  menuToggleBtn.classList.toggle("is-hidden", open);
  menuToggleBtn.setAttribute("aria-expanded", String(open));
}

if (menuToggleBtn) {
  menuToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(true);
  });
}
if (menuCloseBtn) {
  menuCloseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(false);
  });
}
document.addEventListener("click", (e) => {
  if (
    sideSettingsEl &&
    !sideSettingsEl.classList.contains("is-collapsed") &&
    !sideSettingsEl.contains(e.target) &&
    e.target !== menuToggleBtn
  ) {
    setMenuOpen(false);
  }
});

const fairyLightsWrap = document.getElementById("fairy-lights-wrap");

function initFairyLights() {
  const container = document.getElementById("fairy-bulbs");
  const count = 26;
  for (let i = 0; i < count; i++) {
    const pct = (i + 0.5) / count;
    const x = pct * 100;
    const wave = Math.sin(pct * Math.PI * 4) * 18 + 26;
    const bulb = document.createElement("div");
    bulb.className = "bulb";
    bulb.style.left = `${x}%`;
    bulb.style.top = `${wave}px`;
    bulb.style.animationDelay = `${(i % 5) * 0.35}s, ${(i % 4) * 0.4}s`;
    container.appendChild(bulb);
  }
  const saved = localStorage.getItem(LED_STORAGE_KEY) || "off";
  ledPresetSelect.value = (saved === "classic" || saved === "purple-green") ? saved : "off";
  applyLedColors();
}

function applyLedColors() {
  const preset = ledPresetSelect.value;
  localStorage.setItem(LED_STORAGE_KEY, preset);
  if (preset === "off") {
    if (fairyLightsWrap) fairyLightsWrap.classList.add("hidden");
    return;
  }
  if (fairyLightsWrap) fairyLightsWrap.classList.remove("hidden");
  const palette = preset === "purple-green"
    ? ["#9b5de5", "#52b788", "#c77dff", "#74c69d"]
    : ["#ff7eb3", "#ffd166", "#7bdff2", "#b8f2e6", "#ff9f1c", "#ff5d8f"];
  document.querySelectorAll("#fairy-bulbs .bulb").forEach((bulb, idx) => {
    const c = palette[idx % palette.length];
    bulb.style.background = c;
    bulb.style.boxShadow = `0 0 12px ${c}, 0 0 22px ${c}`;
  });
}
ledPresetSelect.addEventListener("change", applyLedColors);

function initSnow() {
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 85 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 3.2 + 1.4,
    speedY: Math.random() * 1.1 + 0.45,
    drift: Math.random() * 0.6 - 0.3,
    alpha: Math.random() * 0.55 + 0.35
  }));

  function loop() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.y * 0.015) * 0.35;
      if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
      if (f.x > w + 10) f.x = -10;
      if (f.x < -10) f.x = w + 10;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(loop);
  }
  loop();
}

function isDayUnlocked(day) {
  if (previewMode) return true;
  const now = calendarNow();
  if (now.y > CALENDAR_CONFIG.year) return true;
  return isDecemberOfCalendar(now) && now.d >= day;
}

function showLockedToast(day) {
  document.querySelectorAll(".locked-toast").forEach(n => n.remove());
  const t = document.createElement("div");
  t.className = "locked-toast";
  t.textContent = `this one opens on december ${day} ♥`;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("fade"), 1700);
  setTimeout(() => t.remove(), 2300);
}

function renderDoors() {
  doorsLayer.innerHTML = "";
  const todayDay = getTodayDay(openedDays, previewMode);
  DOORS.forEach((door) => {
    const btn = document.createElement("button");
    btn.className = `door-hotspot ${door.shape === "arch" ? "arch" : ""}`;
    if (openedDays.has(door.day)) btn.classList.add("opened");
    if (!isDayUnlocked(door.day)) btn.classList.add("locked");
    if (door.day === todayDay) btn.classList.add("today");
    btn.classList.add(door.day % 2 === 0 ? "badge-bow" : "badge-heart");

    btn.style.left = `${(door.x / IMG_W) * 100}%`;
    btn.style.top = `${(door.y / IMG_H) * 100}%`;
    btn.style.width = `${(door.w / IMG_W) * 100}%`;
    btn.style.height = `${(door.h / IMG_H) * 100}%`;
    btn.setAttribute("aria-label", `open day ${door.day}`);

    btn.addEventListener("click", () => handleDoorClick(door, btn));
    doorsLayer.appendChild(btn);
  });
  progressBadge.textContent = `${openedDays.size} / 24 opened`;
}

function handleDoorClick(door, btnEl) {
  if (!isDayUnlocked(door.day)) {
    playChime("locked");
    btnEl.classList.remove("shake");
    void btnEl.offsetWidth;
    btnEl.classList.add("shake");
    showLockedToast(door.day);
    return;
  }

  playChime("open");

  if (isScrollLayout()) {
    btnEl.classList.add("pop-open");
    setTimeout(() => {
      openedDays.add(door.day);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...openedDays]));
      renderDoors();
      openSurpriseModal(door.day);
    }, 260);
    return;
  }

  const rect = houseWrapper.getBoundingClientRect();
  const doorCenterX = ((door.x + door.w / 2) / IMG_W) * rect.width;
  const doorCenterY = ((door.y + door.h / 2) / IMG_H) * rect.height;
  const scale = 2.15;
  const translateX = (rect.width / 2 - doorCenterX) * scale;
  const translateY = (rect.height / 2 - doorCenterY) * scale;

  houseCamera.style.transformOrigin = "center center";
  houseCamera.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;

  setTimeout(() => {
    openedDays.add(door.day);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...openedDays]));
    renderDoors();
    openSurpriseModal(door.day);
  }, 460);
}

function resetCameraZoom() {
  houseCamera.style.transform = "translate(0px, 0px) scale(1)";
}

function runCleanup() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

function openSurpriseModal(day) {
  runCleanup();
  const data = SURPRISES[day];
  if (!data) return;

  const themes = ["pink", "purple", "green"];
  const chosenTheme = data.theme || themes[day % themes.length];
  surpriseCard.className = `surprise-card theme-${chosenTheme}`;
  surpriseModal.dataset.theme = chosenTheme;
  surpriseCard.dataset.day = day;
  surpriseCard.querySelectorAll(".card-decor").forEach(n => n.remove());

  modalDayChip.textContent = `december ${day}`;
  modalTitle.textContent = data.title;
  modalSubtitle.textContent = data.subtitle || "";
  surpriseBody.innerHTML = "";

  switch (data.type) {
    case "snowglobe":   renderSnowGlobe(data); break;
    case "deskpet":     renderDeskPetEgg(data); break;
    case "wordle":      renderWordleGame(data); break;
    case "connections": renderConnectionsGame(data); break;
    case "polaroid":    renderInteractivePolaroid(data); break;
    case "catcher":     renderCatcherGame(data); break;
    case "scratch":     renderScratchCard(data); break;
    case "sudoku":      renderEmojiSudoku(data); break;
    case "playlist":    renderPlaylist(data); break;
    case "crossword":   renderCrosswordMini(data); break;
    case "whosaidit":   renderWhoSaidIt(data); break;
    case "jigsaw":      renderJigsawPuzzle(data); break;
    case "snowangel":   renderSnowAngelCanvas(data); break;
    case "cryptic":     renderMinuteCryptic(data); break;
    case "spinner":     renderDateSpinner(data); break;
    case "simon":       renderSimonGame(data); break;
    case "coloring":    renderWatercolorStudio(data); break;
    case "hangman":     renderHangmanGame(data); break;
    case "doodle":      renderDoodleStudio(data); break;
    case "lights":      renderLightsGame(data); break;
    case "anagrams":    renderAnagrams(data); break;
    case "wordhunt":    renderWordHunt(data); break;
    case "aquarium":    renderVirtualAquarium(data); break;
    case "puzzle":      renderSlidingPuzzle(data); break;
    case "miniroom":    renderDecorateMiniRoom(data); break;
    case "numberguess": renderMultiNumberGuess(data); break;
    case "sugarcookie": renderSugarCookieDecorator(data); break;
    case "teddybear":   renderTeddyBearDecorator(data); break;
    case "morse":       renderLetterByLetterMorse(data); break;
    case "pixelart":    renderPixelArtMaker(data); break;
    case "bouquet":     renderBuildBouquet(data); break;
    case "scramble":    renderScrambleGame(data); break;
  }

  const decorHTML = cardDecorHTML(day);
  if (decorHTML) {
    const dec = document.createElement("div");
    dec.className = "card-decor";
    dec.setAttribute("aria-hidden", "true");
    dec.innerHTML = decorHTML;
    surpriseCard.prepend(dec);
  }

  surpriseCard.scrollTop = 0;
  surpriseModal.classList.remove("hidden");
}

function renderSnowGlobe(data) {
  surpriseBody.innerHTML = `
    <div class="globe-stage">
      <div class="globe-left">
        <canvas id="snowglobe-canvas" width="270" height="296"></canvas>
      </div>
      <div class="globe-note-card">
        <div class="globe-note-label">hi baby!</div>
        <p class="globe-note-text">${escapeHtml(data.caption)}</p>
      </div>
    </div>
  `;
  const canvas = document.getElementById("snowglobe-canvas");
  const ctx = canvas.getContext("2d");
  let animId;

  const duoImg = new Image();
  duoImg.src = "assets/sprites/bear_shark_ride.png";

  const cx = 135;
  const cy = 130;
  const R = 114;

  const particles = Array.from({ length: 110 }, (_, i) => {
    const kind = i % 5 === 0 ? "glitter" : (i % 3 === 0 ? "sparkle" : "snow");
    const cols = ["#ffffff", "#fff5f9", "#ffe8f0", "#fde2e4", "#fff3b0", "#e0fbfc"];
    return {
      x: cx - 88 + Math.random() * 176,
      y: cy - 88 + Math.random() * 165,
      vx: (Math.random() - 0.5) * 0.45,
      vy: Math.random() * 0.55 + 0.18,
      r: kind === "glitter" ? 2.4 + Math.random() * 1.6 : 1.4 + Math.random() * 1.8,
      kind,
      col: cols[i % cols.length],
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.12,
      phase: Math.random() * Math.PI * 2
    };
  });

  function shake() {
    playChime("open");
    particles.forEach(p => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 6.5;
      p.vx = Math.cos(ang) * spd;
      p.vy = -Math.abs(Math.sin(ang) * spd) - 1.4;
      p.spin = (Math.random() - 0.5) * 0.25;
    });
  }

  canvas.addEventListener("mousemove", (e) => { if (e.buttons) shake(); });
  canvas.addEventListener("touchmove", (e) => { e.preventDefault(); shake(); }, { passive: false });
  canvas.addEventListener("click", shake);

  let t = 0;
  function frame() {
    t += 0.03;
    ctx.clearRect(0, 0, 270, 296);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const skyGrad = ctx.createRadialGradient(cx - 26, cy - 44, 14, cx, cy, R * 1.08);
    skyGrad.addColorStop(0, "#fff9fc");
    skyGrad.addColorStop(0.42, "#fde4ee");
    skyGrad.addColorStop(0.78, "#dbeeff");
    skyGrad.addColorStop(1, "#b8d8f2");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 270, 296);

    [
      [96, 72, 18, "rgba(255, 255, 255, 0.42)"],
      [194, 84, 14, "rgba(255, 240, 246, 0.45)"],
      [148, 54, 11, "rgba(255, 250, 224, 0.50)"],
      [82, 124, 10, "rgba(255, 255, 255, 0.35)"],
      [208, 126, 12, "rgba(224, 247, 255, 0.45)"]
    ].forEach(([bx, by, br, bc]) => {
      ctx.fillStyle = bc;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });

    [
      [98, 66, 3.5], [188, 62, 4.0], [142, 46, 3.2], [74, 106, 2.8], [214, 102, 3.0]
    ].forEach(([sx, sy, sr], idx) => {
      const pulse = 0.65 + 0.35 * Math.sin(t * 2.2 + idx);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.moveTo(0, -sr);
      ctx.quadraticCurveTo(0, 0, sr, 0);
      ctx.quadraticCurveTo(0, 0, 0, sr);
      ctx.quadraticCurveTo(0, 0, -sr, 0);
      ctx.quadraticCurveTo(0, 0, 0, -sr);
      ctx.fill();
      ctx.restore();
    });

    const seaGrad = ctx.createLinearGradient(0, 185, 0, 255);
    seaGrad.addColorStop(0, "#8ed8d2");
    seaGrad.addColorStop(0.5, "#67c3be");
    seaGrad.addColorStop(1, "#4aa8a4");
    ctx.fillStyle = seaGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 232, 118, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    const bobY = Math.sin(t * 1.6) * 2.2;
    if (duoImg.complete && duoImg.naturalWidth > 0) {
      const spriteW = 166;
      const spriteH = 175;
      ctx.drawImage(duoImg, cx - spriteW / 2 + 2, 66 + bobY, spriteW, spriteH);
    }

    const snowRim = ctx.createLinearGradient(0, 214, 0, 254);
    snowRim.addColorStop(0, "rgba(255, 255, 255, 0.92)");
    snowRim.addColorStop(1, "rgba(240, 248, 255, 0.98)");
    ctx.fillStyle = snowRim;
    ctx.beginPath();
    ctx.ellipse(cx, 244, 114, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    particles.forEach(p => {
      p.x += p.vx + Math.sin(t + p.phase) * 0.14;
      p.y += p.vy;
      p.angle += p.spin;
      p.vx *= 0.975;
      p.vy = Math.min(p.vy + 0.055, 0.85);

      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > R - 8) {
        const nx = dx / dist;
        const ny = dy / dist;
        p.x = cx + nx * (R - 8);
        p.y = cy + ny * (R - 8);
        p.vx *= -0.5;
      }
      if (p.y > 224) {
        p.y = 224;
        p.vx *= 0.5;
        p.spin *= 0.6;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.kind === "glitter") {
        ctx.fillStyle = p.col;
        ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 3 + p.phase);
        ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
      } else if (p.kind === "sparkle") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    const innerRim = ctx.createRadialGradient(cx, cy, R - 18, cx, cy, R);
    innerRim.addColorStop(0, "rgba(255, 255, 255, 0)");
    innerRim.addColorStop(0.65, "rgba(255, 255, 255, 0.16)");
    innerRim.addColorStop(1, "rgba(255, 255, 255, 0.58)");
    ctx.fillStyle = innerRim;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, R - 13, Math.PI * 1.14, Math.PI * 1.44);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.ellipse(cx - 72, cy - 64, 5, 3, -0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 11, Math.PI * 0.16, Math.PI * 0.36);
    ctx.stroke();

    ctx.restore();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    const collarGrad = ctx.createLinearGradient(cx - 72, 0, cx + 72, 0);
    collarGrad.addColorStop(0, "#e7b89c");
    collarGrad.addColorStop(0.35, "#fae1cd");
    collarGrad.addColorStop(0.7, "#e5b293");
    collarGrad.addColorStop(1, "#c99375");
    ctx.fillStyle = collarGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 66, 236, 132, 14, 7);
    ctx.fill();
    ctx.strokeStyle = "#9c6d63";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const baseGrad = ctx.createLinearGradient(cx - 86, 0, cx + 86, 0);
    baseGrad.addColorStop(0, "#e598b2");
    baseGrad.addColorStop(0.32, "#ffc8dd");
    baseGrad.addColorStop(0.68, "#f4a5c1");
    baseGrad.addColorStop(1, "#cf7c9a");
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 62, 248);
    ctx.lineTo(cx + 62, 248);
    ctx.quadraticCurveTo(cx + 76, 266, cx + 82, 282);
    ctx.lineTo(cx - 82, 282);
    ctx.quadraticCurveTo(cx - 76, 266, cx - 62, 248);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = collarGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 86, 278, 172, 13, 6.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8ee";
    ctx.strokeStyle = "#c99375";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, 264, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d96b94";
    ctx.font = "bold 12px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♥", cx, 268);

    animId = requestAnimationFrame(frame);
  }
  frame();
  activeCleanup = () => cancelAnimationFrame(animId);
}

function renderDeskPetEgg(data) {
  const totalTaps = 8;
  let taps = sharkUnlocked ? totalTaps : 0;

  surpriseBody.innerHTML = `
    <div class="pet-card">
      <button class="pet-sprite-btn" id="egg-tap-btn" style="position:relative;display:inline-flex;align-items:center;justify-content:center;">
        <canvas id="egg-crack-canvas" width="180" height="180" style="${sharkUnlocked ? "display:none;" : ""}"></canvas>
        <img id="egg-sprite-img" src="assets/sprites/shark_egg.png" alt="desk shark" style="${sharkUnlocked ? "width:165px;animation: popIn 0.45s cubic-bezier(0.22,1.35,0.4,1);" : "display:none;"}" />
      </button>
      <div id="egg-controls" style="margin-top:10px;${sharkUnlocked ? "" : "display:none;"}">
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:8px;">
          <button class="action-btn secondary" id="modal-pet-shark">♥ pet</button>
          <button class="action-btn secondary" id="modal-feed-shark">🍪 feed</button>
          <button class="action-btn" id="modal-name-shark">✎ name</button>
        </div>
        <div id="rename-inline-popup" class="rename-inline-popup hidden">
          <div style="font-family:'Fredoka',sans-serif;color:var(--berry);font-size:0.9rem;">give your shark a name!</div>
          <div class="rename-inline-row">
            <input type="text" id="rename-inline-input" maxlength="18" value="${escapeHtml(sharkName)}" placeholder="chompy" />
            <button class="action-btn" id="rename-inline-save" style="padding:6px 14px;">save</button>
          </div>
        </div>
      </div>
      <p class="game-status" id="egg-status">
        ${sharkUnlocked ? escapeHtml(data.caption) : "tap the mystery egg to hatch it!"}
      </p>
    </div>
  `;

  const btn = document.getElementById("egg-tap-btn");
  const eggCanvas = document.getElementById("egg-crack-canvas");
  const ectx = eggCanvas.getContext("2d");
  const img = document.getElementById("egg-sprite-img");
  const statusEl = document.getElementById("egg-status");
  const controlsEl = document.getElementById("egg-controls");
  const customEggImg = new Image();
  customEggImg.src = "assets/sprites/egg.png";
  customEggImg.onload = () => { if (!sharkUnlocked) drawCrackingEgg(taps); };

  function drawCrackingEgg(stage) {
    ectx.clearRect(0, 0, 180, 180);
    ectx.save();
    ectx.translate(90, 92);

    ectx.fillStyle = "rgba(184, 50, 106, 0.14)";
    ectx.beginPath();
    ectx.ellipse(0, 68, 44, 10, 0, 0, Math.PI * 2);
    ectx.fill();

    let drawW = 104, drawH = 132;
    if (customEggImg.complete && customEggImg.naturalWidth > 0) {
      const ratio = customEggImg.naturalWidth / customEggImg.naturalHeight;
      drawW = Math.round(drawH * ratio);
      ectx.drawImage(customEggImg, -drawW / 2, -66, drawW, drawH);
    } else {
      ectx.fillStyle = "#fff5fa";
      ectx.strokeStyle = "#b85d82";
      ectx.lineWidth = 3.2;
      ectx.beginPath();
      ectx.moveTo(0, -66);
      ectx.bezierCurveTo(44, -66, 52, 12, 44, 46);
      ectx.bezierCurveTo(36, 66, -36, 66, -44, 46);
      ectx.bezierCurveTo(-52, 12, -44, -66, 0, -66);
      ectx.closePath();
      ectx.fill();
      ectx.stroke();
    }

    ectx.save();
    ectx.beginPath();
    ectx.moveTo(0, -62);
    ectx.bezierCurveTo(36, -62, 46, 8, 38, 42);
    ectx.bezierCurveTo(31, 61, -31, 61, -38, 42);
    ectx.bezierCurveTo(-46, 8, -36, -62, 0, -62);
    ectx.closePath();
    ectx.clip();

    function strokeCrack(pts, width) {
      ectx.lineCap = "round";
      ectx.lineJoin = "round";
      ectx.strokeStyle = "rgba(255, 255, 255, 0.65)";
      ectx.lineWidth = width + 1.4;
      ectx.beginPath();
      pts.forEach(([px, py], i) => i === 0 ? ectx.moveTo(px + 1, py + 1) : ectx.lineTo(px + 1, py + 1));
      ectx.stroke();

      ectx.strokeStyle = "#a06a86";
      ectx.lineWidth = width;
      ectx.beginPath();
      pts.forEach(([px, py], i) => i === 0 ? ectx.moveTo(px, py) : ectx.lineTo(px, py));
      ectx.stroke();
    }

    if (stage >= 1) {
      strokeCrack([[-3, -54], [4, -42], [-4, -32]], 2.1);
    }
    if (stage >= 2) {
      strokeCrack([[-4, -32], [6, -20], [-5, -8], [4, 5]], 2.3);
    }
    if (stage >= 3) {
      strokeCrack([[-5, -8], [-17, -14], [-28, -6]], 2.2);
    }
    if (stage >= 4) {
      strokeCrack([[6, -20], [18, -26], [30, -18]], 2.2);
    }
    if (stage >= 5) {
      strokeCrack([[4, 5], [-6, 18], [5, 31], [-3, 44]], 2.5);
    }
    if (stage >= 6) {
      strokeCrack([[-36, 4], [-22, -3], [-10, 7], [4, 5], [17, -2], [31, 6], [38, 1]], 2.7);
    }
    if (stage >= 7) {
      strokeCrack([[-17, -14], [-22, -26]], 2.0);
      strokeCrack([[17, -2], [24, 12], [18, 22]], 2.1);
      strokeCrack([[-6, 18], [-20, 25], [-28, 20]], 2.1);
    }

    ectx.restore();
    ectx.restore();
  }

  if (!sharkUnlocked) drawCrackingEgg(0);

  const renamePop = document.getElementById("rename-inline-popup");
  const renameInp = document.getElementById("rename-inline-input");
  const renameSave = document.getElementById("rename-inline-save");

  function saveInlineName() {
    const next = renameInp.value.trim();
    if (next) {
      sharkName = next.toLowerCase();
      localStorage.setItem(PET_NAME_KEY, sharkName);
      floatingPetTag.textContent = sharkName;
      showSharkSpeech(`hi, i'm ${sharkName}!`);
      playChime("hello");
      statusEl.textContent = `say hi to ${sharkName}! drag him anywhere on the screen.`;
    }
    renamePop.classList.add("hidden");
  }

  document.getElementById("modal-pet-shark").addEventListener("click", petShark);
  document.getElementById("modal-feed-shark").addEventListener("click", feedShark);
  document.getElementById("modal-name-shark").addEventListener("click", () => {
    renamePop.classList.remove("hidden");
    renameInp.value = sharkName;
    renameInp.focus();
    renameInp.select();
  });
  renameSave.addEventListener("click", saveInlineName);
  renameInp.addEventListener("keydown", (e) => { if (e.key === "Enter") saveInlineName(); });

  btn.addEventListener("click", () => {
    if (sharkUnlocked) {
      petShark();
      return;
    }
    taps++;
    playChime("open");
    eggCanvas.classList.remove("egg-wobble");
    void eggCanvas.offsetWidth;
    eggCanvas.classList.add("egg-wobble");

    if (taps >= totalTaps) {
      sharkUnlocked = true;
      localStorage.setItem(PET_STORAGE_KEY, "true");
      playChime("win"); celebrate("hearts");
      eggCanvas.style.display = "none";
      img.style.display = "block";
      img.style.width = "165px";
      img.style.animation = "popIn 0.5s cubic-bezier(0.22, 1.38, 0.38, 1)";
      controlsEl.style.display = "block";
      statusEl.textContent = data.caption;
      floatingPetEl.classList.remove("hidden");
      showSharkSpeech("hi! i hatched!");
    } else {
      drawCrackingEgg(taps);
      const msgs = [
        "tap!", "a tiny crack appeared!", "a tiny crack appeared!", "more cracks!",
        "more cracks!", "almost hatched!", "one more tap!"
      ];
      statusEl.textContent = `${msgs[taps - 1] || "crack..."} (${taps} / ${totalTaps})`;
    }
  });
}

function evaluateWordleGuess(guess, target) {
  const result = Array(target.length).fill("absent");
  const targetChars = target.split("");
  const used = Array(target.length).fill(false);
  for (let i = 0; i < target.length; i++) {
    if (guess[i] === targetChars[i]) { result[i] = "correct"; used[i] = true; }
  }
  for (let i = 0; i < target.length; i++) {
    if (result[i] === "correct") continue;
    for (let j = 0; j < target.length; j++) {
      if (!used[j] && guess[i] === targetChars[j]) { result[i] = "present"; used[j] = true; break; }
    }
  }
  return result;
}

function renderWordleGame(data) {
  const target = data.word.toUpperCase();
  const maxGuesses = 6;
  let guesses = [];
  let currentGuess = "";
  let gameOver = false;
  const keyStates = {};

  surpriseBody.innerHTML = `
    <p style="text-align:center;font-size:0.9rem;color:#6b4b5e;">${escapeHtml(data.hint || "")}</p>
    <div class="wordle-grid" id="wordle-grid"></div>
    <p class="game-status" id="wordle-status"></p>
    <div class="wordle-kb" id="wordle-kb"></div>
  `;

  const gridEl = document.getElementById("wordle-grid");
  const statusEl = document.getElementById("wordle-status");
  const kbEl = document.getElementById("wordle-kb");
  const rows = [
    ["q","w","e","r","t","y","u","i","o","p"],
    ["a","s","d","f","g","h","j","k","l"],
    ["enter","z","x","c","v","b","n","m","⌫"]
  ];

  function drawGrid() {
    gridEl.innerHTML = "";
    for (let r = 0; r < maxGuesses; r++) {
      const row = document.createElement("div");
      row.className = "wordle-row";
      const isCurrentRow = r === guesses.length && !gameOver;
      const word = r < guesses.length ? guesses[r] : isCurrentRow ? currentGuess : "";
      const states = r < guesses.length ? evaluateWordleGuess(word, target) : [];
      for (let c = 0; c < target.length; c++) {
        const tile = document.createElement("div");
        tile.className = "wordle-tile";
        const ch = word[c] || "";
        tile.textContent = ch.toLowerCase();
        if (isCurrentRow && ch) tile.classList.add("active-char");
        if (r < guesses.length) tile.classList.add(states[c]);
        row.appendChild(tile);
      }
      gridEl.appendChild(row);
    }
  }

  function drawKeyboard() {
    kbEl.innerHTML = "";
    rows.forEach(rKeys => {
      const rDiv = document.createElement("div");
      rDiv.className = "wordle-kb-row";
      rKeys.forEach(k => {
        const up = k.toUpperCase();
        const btn = document.createElement("button");
        btn.className = `kb-key ${k.length > 1 ? "wide" : ""} ${keyStates[up] || ""}`;
        btn.textContent = k;
        btn.addEventListener("click", () => handleKey(up));
        rDiv.appendChild(btn);
      });
      kbEl.appendChild(rDiv);
    });
  }

  function handleKey(key) {
    if (gameOver) return;
    if (key === "⌫" || key === "BACKSPACE") {
      currentGuess = currentGuess.slice(0, -1);
      statusEl.textContent = "";
      drawGrid();
    } else if (key === "ENTER") {
      if (currentGuess.length !== target.length) { statusEl.textContent = `type ${target.length} letters first`; return; }
      const evals = evaluateWordleGuess(currentGuess, target);
      currentGuess.split("").forEach((ch, idx) => {
        const st = evals[idx];
        if (st === "correct") keyStates[ch] = "correct";
        else if (st === "present" && keyStates[ch] !== "correct") keyStates[ch] = "present";
        else if (!keyStates[ch]) keyStates[ch] = "absent";
      });
      guesses.push(currentGuess);
      if (currentGuess === target) {
        gameOver = true; playChime("win"); celebrate(); statusEl.textContent = `good job! the word was ${target.toLowerCase()}. me when you btw.`;
      } else if (guesses.length >= maxGuesses) {
        gameOver = true; statusEl.textContent = `the word was ${target.toLowerCase()}`;
      } else {
        statusEl.textContent = "";
      }
      currentGuess = "";
      drawGrid();
      drawKeyboard();
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < target.length) {
      currentGuess += key;
      statusEl.textContent = "";
      drawGrid();
    }
  }

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (k === "ENTER" || k === "BACKSPACE" || /^[A-Z]$/.test(k)) { e.preventDefault(); handleKey(k); }
  };
  document.addEventListener("keydown", onKeyDown);
  activeCleanup = () => document.removeEventListener("keydown", onKeyDown);

  drawGrid();
  drawKeyboard();
}

function renderConnectionsGame(data) {
  let solved = [];
  let selected = new Set();
  let remainingWords = data.groups.flatMap(g => g.words).sort(() => Math.random() - 0.5);

  surpriseBody.innerHTML = `
    <div id="conn-solved"></div>
    <div class="connections-grid" id="conn-grid"></div>
    <div style="text-align:center;margin-top:10px;">
      <button class="action-btn" id="conn-submit">submit 4 words</button>
    </div>
    <p class="game-status" id="conn-status"></p>
  `;

  const solvedEl = document.getElementById("conn-solved");
  const gridEl = document.getElementById("conn-grid");
  const statusEl = document.getElementById("conn-status");

  function draw() {
    solvedEl.innerHTML = solved.map(g => `
      <div class="conn-solved-banner" style="background:${g.color}">
        <div>${escapeHtml(g.category)}</div>
        <small>${g.words.join(" • ")}</small>
      </div>`).join("");
    gridEl.innerHTML = "";
    remainingWords.forEach(w => {
      const btn = document.createElement("button");
      btn.className = `conn-word ${selected.has(w) ? "selected" : ""}`;
      btn.textContent = w;
      btn.addEventListener("click", () => {
        if (selected.has(w)) selected.delete(w);
        else if (selected.size < 4) selected.add(w);
        draw();
      });
      gridEl.appendChild(btn);
    });
  }

  document.getElementById("conn-submit").addEventListener("click", () => {
    if (selected.size !== 4) { statusEl.textContent = "pick 4 words first"; return; }
    const chosen = [...selected];
    const match = data.groups.find(g => !solved.includes(g) && g.words.every(w => chosen.includes(w)));
    if (match) {
      playChime("win");
      solved.push(match);
      remainingWords = remainingWords.filter(w => !chosen.includes(w));
      selected.clear();
      statusEl.textContent = solved.length === data.groups.length ? "good job!" : "";
      if (solved.length === data.groups.length) celebrate();
      draw();
    } else {
      playChime("locked");
      statusEl.textContent = "not quite! try again!";
    }
  });
  draw();
}

function renderInteractivePolaroid(data) {
  let taps = 0;
  const maxTaps = 8;
  surpriseBody.innerHTML = `
    <div class="polaroid-wrap">
      <span class="washi washi-l"></span><span class="washi washi-r"></span>
      <div class="polaroid-frame" id="polaroid-card">
        <div class="polaroid-photo-box">
          <img id="polaroid-img" src="${data.imageUrl}" alt="polaroid memory" />
          <div class="polaroid-hint" id="polaroid-hint">
            <span class="hint-sparkle s1">${SVGBITS.sparkle("#ffe9f2")}</span>
            <span class="hint-sparkle s2">${SVGBITS.sparkle("#ffd1e3")}</span>
            <span class="hint-sparkle s3">${SVGBITS.sparkle("#fff")}</span>
            <span class="hint-heart">${SVGBITS.heart("#ff9fc2")}</span>
            <span class="hint-text">tap me</span>
            <span class="hint-arrow">↓ ♥ ↓</span>
          </div>
        </div>
        <div class="polaroid-caption" id="polaroid-cap">tap to develop (0/${maxTaps})</div>
      </div>
    </div>
  `;
  const card = document.getElementById("polaroid-card");
  const img = document.getElementById("polaroid-img");
  const cap = document.getElementById("polaroid-cap");

  card.addEventListener("click", () => {
    if (taps >= maxTaps) return;
    taps++;
    const progress = taps / maxTaps;
    img.style.opacity = progress;
    img.style.filter = `blur(${Math.max(0, 14 - progress * 14)}px)`;
    const hintEl = document.getElementById("polaroid-hint");
    if (hintEl) hintEl.style.opacity = Math.max(0, 1 - progress * 1.6);
    if (taps >= maxTaps) { playChime("win"); celebrate("hearts"); cap.textContent = data.caption; card.classList.add("developed"); }
    else cap.textContent = `keep tapping to develop... (${taps}/${maxTaps})`;
  });
}

function renderCatcherGame(data) {
  let selectedChar = "shark";
  let started = false;

  surpriseBody.innerHTML = `
    <div class="game-stage-shell">
      <div class="game-intro-overlay" id="catcher-intro">
        <div class="game-intro-card">
          <button class="game-intro-close" id="catcher-intro-close" aria-label="close">✕</button>
          <h3>snack catcher</h3>
          <p>
            move your mouse, drag on screen, or use left &amp; right arrow keys to catch yummy treats (+1) and dodge snowballs (-1).<br><br>
            close this box, pick <strong>shark</strong> or <strong>bear</strong>, and press start!
          </p>
          <button class="action-btn" id="catcher-intro-ok">got it</button>
        </div>
      </div>

      <div class="char-select-bar">
        <button class="char-choice-btn active" id="pick-shark">
          <img src="assets/sprites/catcher_shark.png" alt="shark" /> shark
        </button>
        <button class="char-choice-btn" id="pick-bear">
          <img src="assets/sprites/catcher_bear.png" alt="bear" /> bear
        </button>
        <button class="action-btn" id="catcher-start-btn" style="padding:7px 16px;">start</button>
      </div>

      <canvas id="catcher-canvas" width="390" height="275"></canvas>
      <p class="game-status" id="catcher-status">score: 0 / ${data.targetScore}</p>
    </div>
  `;

  const introOverlay = document.getElementById("catcher-intro");
  const sharkBtn = document.getElementById("pick-shark");
  const bearBtn = document.getElementById("pick-bear");
  const startBtn = document.getElementById("catcher-start-btn");
  const canvas = document.getElementById("catcher-canvas");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("catcher-status");

  function closeIntro() {
    introOverlay.classList.add("hidden");
    playChime("open");
  }
  document.getElementById("catcher-intro-close").addEventListener("click", closeIntro);
  document.getElementById("catcher-intro-ok").addEventListener("click", closeIntro);

  const sprites = {};
  ["shark", "bear", "ice_cream", "pizza", "cookie", "cupcake", "snowball"].forEach(name => {
    const im = new Image();
    im.src = (name === "shark" || name === "bear") ? `assets/sprites/catcher_${name}.png` : `assets/sprites/${name}.png`;
    sprites[name] = im;
  });

  sharkBtn.addEventListener("click", () => {
    selectedChar = "shark";
    sharkBtn.classList.add("active");
    bearBtn.classList.remove("active");
    playChime("open");
  });
  bearBtn.addEventListener("click", () => {
    selectedChar = "bear";
    bearBtn.classList.add("active");
    sharkBtn.classList.remove("active");
    playChime("open");
  });

  let playerX = 195;
  let score = 0;
  let won = false;
  let items = [];
  let frameCount = 0;
  let animId;
  const treats = ["ice_cream", "pizza", "cookie", "cupcake"];

  function startOrRestart() {
    started = true;
    score = 0;
    won = false;
    items = [];
    frameCount = 0;
    startBtn.textContent = "restart";
    statusEl.textContent = `score: 0 / ${data.targetScore}`;
    playChime("open");
  }
  startBtn.addEventListener("click", startOrRestart);

  function setPlayerFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    playerX = Math.max(36, Math.min(354, ((clientX - rect.left) / rect.width) * 390));
  }

  canvas.addEventListener("mousemove", (e) => setPlayerFromClientX(e.clientX));
  canvas.addEventListener("touchmove", (e) => { e.preventDefault(); setPlayerFromClientX(e.touches[0].clientX); }, { passive: false });

  const onKey = (e) => {
    if (e.key === "ArrowLeft") playerX = Math.max(36, playerX - 26);
    if (e.key === "ArrowRight") playerX = Math.min(354, playerX + 26);
  };
  document.addEventListener("keydown", onKey);

  function loop() {
    ctx.clearRect(0, 0, 390, 275);
    frameCount++;
    drawCatcherScene(ctx, frameCount);

    if (started && !won && frameCount % 32 === 0) {
      const isSnowball = Math.random() < 0.28;
      items.push({
        x: 28 + Math.random() * 334,
        y: -24,
        vy: 2.6 + Math.random() * 1.6,
        kind: isSnowball ? "snowball" : treats[Math.floor(Math.random() * treats.length)],
        bad: isSnowball
      });
    }

    const pImg = sprites[selectedChar];
    if (pImg && pImg.complete) {
      ctx.drawImage(pImg, playerX - 34, 206, 68, 68);
    }

    if (!started) {
      drawCatcherStartBanner(ctx);
    }

    items.forEach(it => {
      it.y += it.vy;
      const fImg = sprites[it.kind];
      if (fImg && fImg.complete) {
        ctx.drawImage(fImg, it.x - 20, it.y - 20, 40, 40);
      }

      if (!it.hit && Math.abs(it.x - playerX) < 38 && Math.abs(it.y - 236) < 26) {
        it.hit = true;
        if (it.bad) {
          score = Math.max(0, score - 1);
          playChime("locked");
        } else {
          score++;
          playChime("open");
        }
        if (score >= data.targetScore && !won) {
          won = true;
          started = false;
          playChime("win"); celebrate();
          statusEl.textContent = data.winMessage;
          const shell = document.querySelector("#surprise-body .game-stage-shell");
          if (shell && !document.getElementById("catcher-win-overlay")) {
            const winOv = document.createElement("div");
            winOv.className = "game-intro-overlay";
            winOv.id = "catcher-win-overlay";
            winOv.innerHTML = `
              <div class="game-intro-card">
                <h3>you won! 🎉</h3>
                <p>${escapeHtml(data.winMessage)}</p>
                <button class="action-btn" id="catcher-play-again-btn">play again</button>
              </div>
            `;
            shell.appendChild(winOv);
            document.getElementById("catcher-play-again-btn").addEventListener("click", () => {
              winOv.remove();
              startOrRestart();
            });
          }
        } else if (!won) {
          statusEl.textContent = `score: ${score} / ${data.targetScore}`;
        }
      }
    });

    items = items.filter(it => !it.hit && it.y < 300);
    animId = requestAnimationFrame(loop);
  }
  loop();
  activeCleanup = () => {
    cancelAnimationFrame(animId);
    document.removeEventListener("keydown", onKey);
  };
}

let spotifyHolder = null;
let spotifyFrame = null;
let spotifyFrameUrl = null;
function initSpotifyPrewarm(urlOverride) {
  const url = urlOverride || (typeof SURPRISES !== "undefined" && SURPRISES[10] && SURPRISES[10].embedUrl);
  if (!url) return;
  if (spotifyHolder && spotifyFrameUrl === url) return;
  if (spotifyHolder) spotifyHolder.remove();
  spotifyFrameUrl = url;
  spotifyHolder = document.createElement("div");
  spotifyHolder.id = "spotify-prewarm-holder";
  spotifyFrame = document.createElement("iframe");
  spotifyFrame.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  spotifyFrame.setAttribute("loading", "eager");
  spotifyFrame.setAttribute("title", "christmas playlist");
  spotifyFrame.addEventListener("load", () => { spotifyFrame.dataset.loaded = "1"; });
  spotifyFrame.src = url;
  spotifyHolder.appendChild(spotifyFrame);
  document.body.appendChild(spotifyHolder);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => initSpotifyPrewarm());
else initSpotifyPrewarm();

function drawFoilDecor(ctx, W, H) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#ffffff";
  [[-40, 90], [120, 70], [300, 80]].forEach(([x, w]) => {
    ctx.beginPath(); ctx.moveTo(x + 40, 0); ctx.lineTo(x + 40 + w, 0); ctx.lineTo(x + w - 40, H); ctx.lineTo(x - 40, H); ctx.closePath(); ctx.fill();
  });
  ctx.restore();

  function heart(x, y, sz, col, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sz / 10, sz / 10);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-13, -2, -6, -11, 0, -4); ctx.bezierCurveTo(6, -11, 13, -2, 0, 7); ctx.fill();
    ctx.restore();
  }
  function sparkle(x, y, sz, col) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, -sz); ctx.quadraticCurveTo(0, 0, sz, 0); ctx.quadraticCurveTo(0, 0, 0, sz); ctx.quadraticCurveTo(0, 0, -sz, 0); ctx.quadraticCurveTo(0, 0, 0, -sz); ctx.fill();
    ctx.restore();
  }
  const hearts = ["rgba(255,170,205,0.85)", "rgba(255,205,225,0.9)", "rgba(214,190,255,0.85)", "rgba(255,255,255,0.8)"];
  let n = 0;
  for (let gy = 22; gy < H; gy += 38) {
    for (let gx = 22 + ((gy / 38) % 2) * 26; gx < W; gx += 52) {
      const jx = Math.sin(gx * 12.9898 + gy * 78.233) * 7;
      const jy = Math.cos(gx * 39.346 + gy * 11.135) * 6;
      heart(gx + jx, gy + jy, 7 + (n % 3) * 1.6, hearts[n % hearts.length], ((n * 37) % 40 - 20) * Math.PI / 180);
      n++;
    }
  }
  for (let gy = 40; gy < H; gy += 38) {
    for (let gx = 48 + ((gy / 38) % 2) * 26; gx < W; gx += 52) {
      const jx = Math.sin(gx * 4.1 + gy * 9.3) * 6;
      const jy = Math.cos(gx * 7.7 + gy * 3.3) * 5;
      sparkle(gx + jx, gy + jy, 4 + (n % 3) * 1.5, "rgba(255,255,255,0.95)");
      n++;
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.lineCap = "round";
  ctx.beginPath(); ctx.roundRect(8, 8, W - 16, H - 16, 14); ctx.stroke();
  ctx.setLineDash([]);
}

function renderScratchCard(data) {
  const couponSrc = data.couponImage || "assets/media/scratch-coupon.jpg";
  const dlName = data.downloadName || "love-coupon.jpg";
  surpriseBody.innerHTML = `
    <div class="scratch-container coupon-aspect">
      <img class="scratch-coupon-img" id="scratch-coupon-img" src="${couponSrc}" alt="love coupon" />
      <canvas id="scratch-canvas" width="440" height="217"></canvas>
    </div>
    <p class="game-status" id="scratch-status">scratch the silver foil above to reveal your coupon</p>
    <div id="scratch-actions" style="display:none;justify-content:center;gap:10px;margin-top:10px;">
      <button class="action-btn" id="scratch-save">download</button>
    </div>
  `;
  const canvas = document.getElementById("scratch-canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const statusEl = document.getElementById("scratch-status");
  const actionsEl = document.getElementById("scratch-actions");
  const saveBtn = document.getElementById("scratch-save");

  const grad = ctx.createLinearGradient(0, 0, 440, 217);
  grad.addColorStop(0, "#e2dff0");
  grad.addColorStop(0.5, "#c2bcdb");
  grad.addColorStop(1, "#a69ec7");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 440, 217);
  drawFoilDecor(ctx, 440, 217);

  let scratching = false;
  let revealed = false;
  let strokeCount = 0;

  function checkRevealProgress() {
    if (revealed) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const totalSamples = pixels.length / 16;
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] < 128) cleared++;
    }
    if (cleared / totalSamples >= 0.90) {
      revealed = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.pointerEvents = "none";
      statusEl.textContent = data.secretText || "love coupon unlocked ♥";
      actionsEl.style.display = "flex";
      playChime("win"); celebrate();
    }
  }

  function scratch(e) {
    if (!scratching || revealed) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
    strokeCount++;
    if (strokeCount % 6 === 0) checkRevealProgress();
  }

  const onMouseUp = () => {
    if (scratching) {
      scratching = false;
      checkRevealProgress();
    }
  };
  const onTouchEnd = () => {
    if (scratching) {
      scratching = false;
      checkRevealProgress();
    }
  };

  canvas.addEventListener("mousedown", (e) => { scratching = true; scratch(e); });
  canvas.addEventListener("mousemove", scratch);
  window.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("touchstart", (e) => { scratching = true; scratch(e); }, { passive: false });
  canvas.addEventListener("touchmove", scratch, { passive: false });
  canvas.addEventListener("touchend", onTouchEnd);

  saveBtn.addEventListener("click", () => {
    triggerDirectDownload(couponSrc, dlName);
  });

  activeCleanup = () => {
    window.removeEventListener("mouseup", onMouseUp);
  };
}

function renderEmojiSudoku(data) {
  const board = [...data.puzzle];
  const size = data.symbols.length;
  let activeEmoji = data.symbols[0];
  let selectedCell = null;
  let autoCheck = false;

  surpriseBody.innerHTML = `
    <div class="sudoku-shell">
      <button class="icon-dock-btn sudoku-info-btn" id="sudoku-info" title="how to play" aria-label="how to play">i</button>
      <div class="game-intro-overlay" id="sudoku-intro">
        <div class="game-intro-card">
          <button class="game-intro-close" id="sudoku-intro-close" aria-label="close">✕</button>
          <h3>how to play</h3>
          <p>
            fill every empty square so each row, column, and 2×3 box has 1 of each emoji.<br><br>
            pick an emoji, then tap an empty square. tap it again with the same emoji to remove it.<br><br>
            <b>autocheck</b> shows right (green) and wrong (red), <b>clear board</b> starts over, and <b>check board</b> checks your finished puzzle.
          </p>
        </div>
      </div>
      <div class="sudoku-toolbar">
        <span class="sudoku-step-pill">1. pick emoji</span>
        <div class="emoji-palette" id="sudoku-palette"></div>
      </div>
      <div class="sudoku-board-frame">
        <div class="sudoku-grid ${size === 6 ? "grid-6x6" : ""}" id="sudoku-grid"></div>
      </div>
      <div class="sudoku-actions">
        <button class="action-btn secondary" id="sudoku-autocheck">autocheck: off</button>
        <button class="action-btn secondary" id="sudoku-reset">clear board</button>
        <button class="action-btn" id="sudoku-check">check board</button>
      </div>
      <p class="game-status" id="sudoku-status"></p>
    </div>
  `;
  const paletteEl = document.getElementById("sudoku-palette");
  const gridEl = document.getElementById("sudoku-grid");
  const statusEl = document.getElementById("sudoku-status");
  const autoBtn = document.getElementById("sudoku-autocheck");

  const rulesEl = document.getElementById("sudoku-intro");
  document.getElementById("sudoku-intro-close").addEventListener("click", () => { rulesEl.classList.add("hidden"); playChime("open"); });
  document.getElementById("sudoku-info").addEventListener("click", () => { rulesEl.classList.remove("hidden"); playChime("open"); });

  function getBoxId(idx) {
    const r = Math.floor(idx / 6);
    const c = idx % 6;
    return Math.floor(r / 2) * 2 + Math.floor(c / 3);
  }

  function getCellState(idx) {
    const val = board[idx];
    if (val === 0) return "";
    const r = Math.floor(idx / size);
    const c = idx % size;
    const boxRows = size === 6 ? 2 : Math.sqrt(size);
    const boxCols = size === 6 ? 3 : Math.sqrt(size);
    const br = Math.floor(r / boxRows) * boxRows;
    const bc = Math.floor(c / boxCols) * boxCols;

    for (let i = 0; i < size; i++) {
      if (i !== c && board[r * size + i] === val) return "sudoku-wrong";
      if (i !== r && board[i * size + c] === val) return "sudoku-wrong";
    }
    for (let rr = br; rr < br + boxRows; rr++) {
      for (let cc = bc; cc < bc + boxCols; cc++) {
        const otherIdx = rr * size + cc;
        if (otherIdx !== idx && board[otherIdx] === val) return "sudoku-wrong";
      }
    }

    const testBoard = [...board];
    const syms = data.symbols;
    function canComplete(pos) {
      while (pos < size * size && testBoard[pos] !== 0) pos++;
      if (pos === size * size) return true;
      const tr = Math.floor(pos / size);
      const tc = pos % size;
      const tbr = Math.floor(tr / boxRows) * boxRows;
      const tbc = Math.floor(tc / boxCols) * boxCols;
      for (const s of syms) {
        let ok = true;
        for (let i = 0; i < size; i++) {
          if (testBoard[tr * size + i] === s || testBoard[i * size + tc] === s) { ok = false; break; }
        }
        if (ok) {
          for (let rr = tbr; rr < tbr + boxRows; rr++) {
            for (let cc = tbc; cc < tbc + boxCols; cc++) {
              if (testBoard[rr * size + cc] === s) { ok = false; break; }
            }
            if (!ok) break;
          }
        }
        if (ok) {
          testBoard[pos] = s;
          if (canComplete(pos + 1)) return true;
          testBoard[pos] = 0;
        }
      }
      return false;
    }

    return canComplete(0) ? "sudoku-right" : "sudoku-wrong";
  }

  function drawPalette() {
    paletteEl.innerHTML = "";
    data.symbols.forEach(sym => {
      const usedCount = board.filter(v => v === sym).length;
      const btn = document.createElement("button");
      btn.className = `palette-btn ${activeEmoji === sym ? "active" : ""} ${usedCount >= 6 ? "complete-sym" : ""}`;
      btn.innerHTML = `<span>${sym}</span><small class="sym-count">${usedCount}/6</small>`;
      btn.addEventListener("click", () => {
        activeEmoji = sym;
        drawPalette();
        drawGrid();
      });
      paletteEl.appendChild(btn);
    });
  }

  function drawGrid() {
    gridEl.innerHTML = "";
    board.forEach((val, idx) => {
      const isGiven = data.puzzle[idx] !== 0;
      const r = Math.floor(idx / size);
      const c = idx % size;
      const boxId = size === 6 ? getBoxId(idx) : 0;
      const isAltBox = size === 6 && (boxId === 1 || boxId === 2 || boxId === 5);
      const boxClasses = size === 6
        ? `${c === 2 ? "box-right" : ""} ${(r === 1 || r === 3) ? "box-bottom" : ""} ${isAltBox ? "box-alt" : ""}`
        : "";
      const autoClass = (!isGiven && autoCheck && val !== 0) ? getCellState(idx) : "";
      const cell = document.createElement("button");
      cell.className = `sudoku-cell ${isGiven ? "given" : "editable"} ${boxClasses} ${autoClass} ${val === activeEmoji && val !== 0 ? "same-emoji" : ""} ${selectedCell === idx ? "selected-cell" : ""}`;
      cell.textContent = val === 0 ? "" : val;
      if (!isGiven) {
        cell.addEventListener("click", () => {
          selectedCell = idx;
          board[idx] = board[idx] === activeEmoji ? 0 : activeEmoji;
          playChime("open");
          drawPalette();
          drawGrid();
        });
      }
      gridEl.appendChild(cell);
    });
  }

  autoBtn.addEventListener("click", () => {
    autoCheck = !autoCheck;
    autoBtn.textContent = autoCheck ? "autocheck: on" : "autocheck: off";
    playChime("open");
    drawGrid();
  });

  document.getElementById("sudoku-reset").addEventListener("click", () => {
    for (let i = 0; i < board.length; i++) board[i] = data.puzzle[i];
    selectedCell = null;
    statusEl.textContent = "";
    playChime("open");
    drawPalette();
    drawGrid();
  });

  function isValidSudokuBoard() {
    const syms = data.symbols;
    const hasAllSymbols = (arr) => arr.length === syms.length && syms.every(s => arr.includes(s));

    for (let i = 0; i < size; i++) {
      const row = board.slice(i * size, (i + 1) * size);
      const col = Array.from({ length: size }, (_, r) => board[r * size + i]);
      if (!hasAllSymbols(row) || !hasAllSymbols(col)) return false;
    }

    const boxRows = size === 6 ? 2 : Math.sqrt(size);
    const boxCols = size === 6 ? 3 : Math.sqrt(size);
    for (let br = 0; br < size; br += boxRows) {
      for (let bc = 0; bc < size; bc += boxCols) {
        const box = [];
        for (let r = br; r < br + boxRows; r++) {
          for (let c = bc; c < bc + boxCols; c++) {
            box.push(board[r * size + c]);
          }
        }
        if (!hasAllSymbols(box)) return false;
      }
    }

    return data.puzzle.every((v, i) => v === 0 || board[i] === v);
  }

  document.getElementById("sudoku-check").addEventListener("click", () => {
    if (board.includes(0)) { playChime("locked"); statusEl.textContent = "not quite"; return; }
    if (isValidSudokuBoard()) {
      playChime("win"); celebrate();
      statusEl.textContent = data.winMessage;
    } else {
      playChime("locked");
      statusEl.textContent = "not quite";
    }
  });
  drawPalette();
  drawGrid();
}

function renderPlaylist(data) {
  surpriseBody.innerHTML = `
    <div class="love-letter">
      <div class="letter-stamp">${SVGBITS.heart("#ff8fb4")}</div>
      <span class="letter-tape"></span>
      <div class="letter-paper">
        <div class="letter-lines"></div>
        <p class="letter-text">${escapeHtml(data.note || "")}</p>
        <div class="letter-sign">xoxo <span class="letter-heart">${SVGBITS.heart("#ff8fb4")}</span></div>
      </div>
      <div class="letter-seal">${SVGBITS.heart("#f0527f")}</div>
    </div>
    <div id="playlist-slot" class="playlist-embed-wrap">
      <div class="playlist-loading"><span class="pl-heart">${SVGBITS.heart("#ff9fc2")}</span><span>warming up your playlist...</span></div>
    </div>
  `;
  const slot = document.getElementById("playlist-slot");
  if (!spotifyFrame || spotifyFrameUrl !== data.embedUrl) initSpotifyPrewarm(data.embedUrl);

  spotifyHolder.classList.add("is-live");
  function sync() {
    const r = slot.getBoundingClientRect();
    spotifyHolder.style.left = r.left + "px";
    spotifyHolder.style.top = r.top + "px";
    spotifyHolder.style.width = r.width + "px";
    spotifyHolder.style.height = r.height + "px";
    const c = surpriseCard.getBoundingClientRect();
    const t = Math.max(0, c.top - r.top), bt = Math.max(0, r.bottom - (c.bottom - 18)), l = Math.max(0, c.left - r.left), rt = Math.max(0, r.right - (c.right - 18));
    spotifyHolder.style.clipPath = `inset(${t}px ${rt}px ${bt}px ${l}px round 18px)`;
  }
  slot.style.height = "232px";
  function fitSlot() {
    const card = surpriseCard.getBoundingClientRect();
    const top = slot.getBoundingClientRect().top;
    const scale = card.height / surpriseCard.offsetHeight || 1;
    const room = (card.bottom - top) / scale - 26;
    slot.style.height = Math.max(152, Math.min(352, Math.floor(room))) + "px";
  }
  setTimeout(fitSlot, 520);
  window.addEventListener("resize", fitSlot);
  sync();
  let raf = requestAnimationFrame(function tick() { sync(); raf = requestAnimationFrame(tick); });
  const stopLoading = () => slot.classList.add("is-loaded");
  if (spotifyFrame.dataset.loaded === "1") stopLoading();
  else spotifyFrame.addEventListener("load", stopLoading, { once: true });
  activeCleanup = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", fitSlot);
    spotifyHolder.classList.remove("is-live");
    spotifyHolder.style.cssText = "";
  };
}

function renderCrosswordMini(data) {
  const solution = data.customGrid;
  const userGrid = solution.map(ch => (ch === "#" ? "#" : ""));
  let activeIdx = 0;
  let direction = "down";
  let autoCheck = false;

  surpriseBody.innerHTML = `
    <div class="cw-shell">
      <div class="cw-top-row">
        <div class="cw-active-clue-bar" id="cw-active-clue">click a square to start</div>
        <div class="cw-toolbar">
          <button class="action-btn secondary" id="cw-autocheck-btn">autocheck: off</button>
          <button class="action-btn" id="cw-check-btn">check</button>
        </div>
      </div>
      <div class="cw-main-stage">
        <div class="cw-grid" id="cw-grid"></div>
        <div class="cw-clues">
          <div class="cw-clue-card">
            <div class="cw-clue-heading">across <span class="cw-hint-tag">2× click</span></div>
            <div class="cw-clue-list">${Object.values(data.cluesAcross).map(c => `<div class="cw-clue-item">${escapeHtml(c)}</div>`).join("")}</div>
          </div>
          <div class="cw-clue-card">
            <div class="cw-clue-heading">down <span class="cw-hint-tag">1× click</span></div>
            <div class="cw-clue-list">${Object.values(data.cluesDown).map(c => `<div class="cw-clue-item">${escapeHtml(c)}</div>`).join("")}</div>
          </div>
        </div>
      </div>
      <p class="game-status" id="cw-status"></p>
    </div>
  `;

  const gridEl = document.getElementById("cw-grid");
  const clueBar = document.getElementById("cw-active-clue");
  const statusEl = document.getElementById("cw-status");
  const autoBtn = document.getElementById("cw-autocheck-btn");

  function getWordCells(idx, dir) {
    if (solution[idx] === "#") return [];
    const r = Math.floor(idx / 6);
    const c = idx % 6;
    const cells = [];
    if (dir === "across") {
      let sc = c;
      while (sc > 0 && solution[r * 6 + (sc - 1)] !== "#") sc--;
      while (sc < 6 && solution[r * 6 + sc] !== "#") {
        cells.push(r * 6 + sc);
        sc++;
      }
    } else {
      let sr = r;
      while (sr > 0 && solution[(sr - 1) * 6 + c] !== "#") sr--;
      while (sr < 6 && solution[sr * 6 + c] !== "#") {
        cells.push(sr * 6 + c);
        sr++;
      }
    }
    return cells;
  }

  function updateClueBanner(wordCells) {
    if (!wordCells.length) return;
    const startIdx = wordCells[0];
    const clueText = direction === "across" ? data.cluesAcross[startIdx] : data.cluesDown[startIdx];
    clueBar.textContent = clueText || `${direction} word`;
  }

  function draw() {
    let wordCells = getWordCells(activeIdx, direction);
    if (wordCells.length <= 1) {
      const alt = direction === "down" ? "across" : "down";
      const altCells = getWordCells(activeIdx, alt);
      if (altCells.length > 1) {
        direction = alt;
        wordCells = altCells;
      }
    }
    updateClueBanner(wordCells);

    gridEl.innerHTML = "";
    solution.forEach((solVal, idx) => {
      const cell = document.createElement("div");
      if (solVal === "#") {
        cell.className = "cw-cell block";
      } else {
        cell.className = "cw-cell";
        if (wordCells.includes(idx)) cell.classList.add("word-highlight");
        if (idx === activeIdx) cell.classList.add("active-cell");

        if (autoCheck && userGrid[idx]) {
          cell.classList.add(userGrid[idx] === solVal ? "auto-correct" : "auto-wrong");
        }

        if (data.numbers[idx]) {
          const num = document.createElement("span");
          num.className = "cw-num";
          num.textContent = data.numbers[idx];
          cell.appendChild(num);
        }
        cell.appendChild(document.createTextNode(userGrid[idx].toLowerCase()));

        cell.addEventListener("click", () => {
          activeIdx = idx;
          direction = "down";
          draw();
        });
        cell.addEventListener("dblclick", () => {
          activeIdx = idx;
          direction = "across";
          draw();
        });
      }
      gridEl.appendChild(cell);
    });
  }

  autoBtn.addEventListener("click", () => {
    autoCheck = !autoCheck;
    autoBtn.textContent = autoCheck ? "autocheck: on" : "autocheck: off";
    draw();
  });

  document.getElementById("cw-check-btn").addEventListener("click", () => {
    const solved = solution.every((val, idx) => val === "#" || userGrid[idx] === val);
    if (solved) {
      playChime("win"); celebrate();
      statusEl.textContent = data.winMessage;
    } else {
      playChime("locked");
      statusEl.textContent = "not quite finished yet — turn on autocheck to spot any tricky letters";
    }
  });

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    const wordCells = getWordCells(activeIdx, direction);
    const posInWord = wordCells.indexOf(activeIdx);

    if (/^[A-Z]$/.test(k)) {
      e.preventDefault();
      userGrid[activeIdx] = k;
      if (posInWord >= 0 && posInWord + 1 < wordCells.length) {
        activeIdx = wordCells[posInWord + 1];
      }
      draw();
      if (solution.every((val, idx) => val === "#" || userGrid[idx] === val)) {
        playChime("win"); celebrate();
        statusEl.textContent = data.winMessage;
      }
    } else if (k === "BACKSPACE") {
      e.preventDefault();
      if (userGrid[activeIdx]) {
        userGrid[activeIdx] = "";
      } else if (posInWord > 0) {
        activeIdx = wordCells[posInWord - 1];
        userGrid[activeIdx] = "";
      }
      draw();
    }
  };

  document.addEventListener("keydown", onKeyDown);
  activeCleanup = () => document.removeEventListener("keydown", onKeyDown);
  draw();
}

function renderWhoSaidIt(data) {
  let idx = 0;
  let score = 0;

  function draw() {
    if (idx >= data.messages.length) {
      playChime("win"); celebrate();
      surpriseBody.innerHTML = `
        <div class="imessage-phone" style="text-align:center;">
          <p style="font-family:'Fredoka',sans-serif;font-size:1.3rem;color:var(--berry);margin:14px 0;">
            you scored ${score}/${data.messages.length} ${escapeHtml(data.winMessage)}
          </p>
        </div>
      `;
      return;
    }

    const item = data.messages[idx];
    const senderLower = item.sender.toLowerCase();
    surpriseBody.innerHTML = `
      <div class="imessage-phone">
        <div class="imessage-topbar">text ${idx + 1} of ${data.messages.length}</div>
        <div class="imessage-bubble">${escapeHtml(item.text)}</div>
        ${item.note ? `<div class="imessage-context-note">${escapeHtml(item.note)}</div>` : ""}
        <div class="imessage-choices">
          <button class="action-btn secondary" id="guess-sam">sam</button>
          <button class="action-btn" id="guess-mini">mini</button>
        </div>
        <p class="game-status" id="imsg-feedback"></p>
      </div>
    `;

    let locked = false;
    function answer(choice) {
      if (locked) return;
      locked = true;
      const fb = document.getElementById("imsg-feedback");
      if (choice === senderLower) {
        score++;
        playChime("win");
        fb.textContent = `correct — ${senderLower} said it!`;
      } else {
        playChime("locked");
        fb.textContent = `nope — ${senderLower} sent that one`;
      }
      setTimeout(() => { idx++; draw(); }, 850);
    }

    document.getElementById("guess-sam").addEventListener("click", () => answer("sam"));
    document.getElementById("guess-mini").addEventListener("click", () => answer("mini"));
  }
  draw();
}

function renderJigsawPuzzle(data) {
  let order = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
  if (order.every((v, i) => v === i)) [order[0], order[1]] = [order[1], order[0]];
  let selectedIdx = null;
  let boardW = 375;
  let boardH = 240;

  surpriseBody.innerHTML = `
    <div class="jigsaw-board" id="jigsaw-board" style="width:${boardW + 12}px;grid-template-columns:repeat(3,${boardW / 3}px);grid-template-rows:repeat(3,${boardH / 3}px);"></div>
    <p class="game-status" id="jigsaw-status">tap two pieces to swap their spots</p>
  `;
  const boardEl = document.getElementById("jigsaw-board");
  const statusEl = document.getElementById("jigsaw-status");

  const probeImg = new Image();
  probeImg.onload = () => {
    if (probeImg.naturalWidth > 0 && probeImg.naturalHeight > 0) {
      const ratio = probeImg.naturalWidth / probeImg.naturalHeight;
      boardW = 390;
      boardH = Math.round(boardW / ratio);
      if (boardH > 270) {
        boardH = 270;
        boardW = Math.round(boardH * ratio);
      }
      boardW = Math.round(boardW / 3) * 3;
      boardH = Math.round(boardH / 3) * 3;
      boardEl.style.width = `${boardW + 12}px`;
      boardEl.style.gridTemplateColumns = `repeat(3, ${boardW / 3}px)`;
      boardEl.style.gridTemplateRows = `repeat(3, ${boardH / 3}px)`;
      draw();
    }
  };
  probeImg.src = data.imageUrl;

  function draw() {
    const pieceW = boardW / 3;
    const pieceH = boardH / 3;
    boardEl.innerHTML = "";
    order.forEach((tileId, posIdx) => {
      const div = document.createElement("div");
      div.className = `jig-piece ${selectedIdx === posIdx ? "selected" : ""}`;
      const col = tileId % 3;
      const row = Math.floor(tileId / 3);
      div.style.width = `${pieceW}px`;
      div.style.height = `${pieceH}px`;
      div.style.backgroundImage = `url('${data.imageUrl}')`;
      div.style.backgroundSize = `${boardW}px ${boardH}px`;
      div.style.backgroundPosition = `${-col * pieceW}px ${-row * pieceH}px`;
      div.addEventListener("click", () => {
        if (selectedIdx === null) {
          selectedIdx = posIdx;
          draw();
        } else if (selectedIdx === posIdx) {
          selectedIdx = null;
          draw();
        } else {
          [order[selectedIdx], order[posIdx]] = [order[posIdx], order[selectedIdx]];
          selectedIdx = null;
          draw();
          if (order.every((v, i) => v === i)) {
            playChime("win"); celebrate();
            statusEl.textContent = data.winMessage;
          }
        }
      });
      boardEl.appendChild(div);
    });
  }
  draw();
}

function renderSnowAngelCanvas(data) {
  surpriseBody.innerHTML = `
    <div class="snow-angel-stage">
      <div class="snow-angel-wrap">
        <canvas id="snowangel-canvas" width="460" height="270"></canvas>
      </div>
      <button class="icon-dock-btn" id="sa-eraser" title="eraser" aria-label="eraser" aria-pressed="false">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 15 14 5l6 6-8 8H8zM9 10l6 6M12 19h8"/></svg>
      </button>
    </div>
    <div class="snow-angel-controls">
      <button class="action-btn secondary" id="sa-clear">smooth snow</button>
      <button class="action-btn" id="sa-save">download</button>
    </div>
  `;
  const canvas = document.getElementById("snowangel-canvas");
  const ctx = canvas.getContext("2d");

  function fillSnow() {
    const grad = ctx.createLinearGradient(0, 0, 460, 270);
    grad.addColorStop(0, "#f4f9ff");
    grad.addColorStop(1, "#e2eefc");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 460, 270);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillRect(Math.random() * 460, Math.random() * 270, 2.5, 2.5);
    }
  }
  const cleanSnow = document.createElement("canvas");
  cleanSnow.width = 460;
  cleanSnow.height = 270;
  let snowPattern = null;
  function freshSnow() {
    fillSnow();
    cleanSnow.getContext("2d").drawImage(canvas, 0, 0);
    snowPattern = ctx.createPattern(cleanSnow, "no-repeat");
  }
  freshSnow();

  let erasing = false;
  const eraserBtn = document.getElementById("sa-eraser");
  eraserBtn.addEventListener("click", () => {
    erasing = !erasing;
    eraserBtn.classList.toggle("active", erasing);
    eraserBtn.setAttribute("aria-pressed", String(erasing));
    playChime("open");
  });

  function erase(a, b) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 34;
    ctx.strokeStyle = snowPattern;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
    ctx.restore();
  }

  let dragging = false;
  let last = null;

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - r.left) / r.width) * 460, y: ((cy - r.top) / r.height) * 270 };
  }

  function stampDot(p) {
    if (erasing) return erase(p, p);
    ctx.save();
    ctx.fillStyle = "#b8d4f2";
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function carve(a, b) {
    if (erasing) return erase(a, b);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 22;
    ctx.strokeStyle = "#b8d4f2";
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }

  canvas.addEventListener("mousedown", (e) => {
    dragging = true;
    last = pos(e);
    stampDot(last);
  });
  canvas.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const p = pos(e);
    carve(last, p);
    last = p;
  });
  window.addEventListener("mouseup", () => { dragging = false; });
  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    dragging = true;
    last = pos(e);
    stampDot(last);
  }, { passive: false });
  canvas.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    e.preventDefault();
    const p = pos(e);
    carve(last, p);
    last = p;
  }, { passive: false });
  canvas.addEventListener("touchend", () => { dragging = false; });

  document.getElementById("sa-clear").addEventListener("click", freshSnow);
  document.getElementById("sa-save").addEventListener("click", () => downloadCanvasAsPng(canvas, data.downloadName || "snow-angel.png"));
}

function renderMinuteCryptic(data) {
  const target = data.answer.toUpperCase();
  surpriseBody.innerHTML = `
    <div class="cryptic-clue-box">“${escapeHtml(data.clue)}”</div>
    <p style="text-align:center;font-size:0.88rem;color:#6b4b5e;margin-bottom:12px;">${escapeHtml(data.breakdown)}</p>
    <div class="wordle-input-bar">
      <input type="text" id="cryptic-input" placeholder="enter answer..." />
      <button class="action-btn" id="cryptic-btn">solve</button>
    </div>
    <p class="game-status" id="cryptic-status"></p>
  `;
  const inputEl = document.getElementById("cryptic-input");
  const statusEl = document.getElementById("cryptic-status");

  function check() {
    if (inputEl.value.trim().toUpperCase() === target) {
      playChime("win"); celebrate();
      statusEl.textContent = data.winMessage;
    } else {
      playChime("locked");
      statusEl.textContent = "not quite. Try again!";
    }
  }
  document.getElementById("cryptic-btn").addEventListener("click", check);
  inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
}

function renderDateSpinner(data) {
  const movies = [...data.movies];
  const foods = [...data.foods];
  const activities = [...data.activities];

  surpriseBody.innerHTML = `
    <div class="spinner-reels">
      <div class="reel-card">
        <div class="reel-label">movie / show</div>
        <div class="reel-value" id="reel-movie">${escapeHtml(movies[0])}</div>
      </div>
      <div class="reel-card">
        <div class="reel-label">food</div>
        <div class="reel-value" id="reel-food">${escapeHtml(foods[0])}</div>
      </div>
      <div class="reel-card">
        <div class="reel-label">after activity</div>
        <div class="reel-value" id="reel-act">${escapeHtml(activities[0])}</div>
      </div>
    </div>
    <div style="text-align:center;margin-bottom:12px;">
      <button class="action-btn" id="spin-all-btn">spin all 3</button>
    </div>
    <div class="custom-add-row">
      <select id="add-cat">
        <option value="movie">movie / show</option>
        <option value="food">food</option>
        <option value="act">after activity</option>
      </select>
      <input type="text" id="add-val" placeholder="add your own option..." />
      <button class="action-btn secondary" id="add-opt-btn">add</button>
    </div>
    <p class="game-status" id="spin-status"></p>
  `;

  const mEl = document.getElementById("reel-movie");
  const fEl = document.getElementById("reel-food");
  const aEl = document.getElementById("reel-act");
  const statusEl = document.getElementById("spin-status");

  document.getElementById("spin-all-btn").addEventListener("click", () => {
    let ticks = 0;
    const iv = setInterval(() => {
      ticks++;
      mEl.textContent = movies[Math.floor(Math.random() * movies.length)];
      fEl.textContent = foods[Math.floor(Math.random() * foods.length)];
      aEl.textContent = activities[Math.floor(Math.random() * activities.length)];
      playChime("open");
      if (ticks >= 12) {
        clearInterval(iv);
        playChime("win");
        statusEl.textContent = "we're locked in asf";
      }
    }, 85);
  });

  document.getElementById("add-opt-btn").addEventListener("click", () => {
    const cat = document.getElementById("add-cat").value;
    const val = document.getElementById("add-val").value.trim().toLowerCase();
    if (!val) return;
    if (cat === "movie") { movies.push(val); mEl.textContent = val; }
    else if (cat === "food") { foods.push(val); fEl.textContent = val; }
    else { activities.push(val); aEl.textContent = val; }
    document.getElementById("add-val").value = "";
    statusEl.textContent = `added "${val}" to the wheel`;
  });
}

function renderSimonGame(data) {
  let sequence = [];
  let playerStep = 0;
  let playingBack = false;

  surpriseBody.innerHTML = `
    <div class="simon-grid" id="simon-grid"></div>
    <div style="text-align:center;"><button class="action-btn" id="simon-start">start round</button></div>
    <p class="game-status" id="simon-status">press start and watch the pattern</p>
  `;
  const gridEl = document.getElementById("simon-grid");
  const statusEl = document.getElementById("simon-status");
  const startBtn = document.getElementById("simon-start");

  const padBtns = data.pads.map((item, idx) => {
    const btn = document.createElement("button");
    btn.className = `simon-pad pad-${idx}`;
    btn.innerHTML = `<img src="${item.img}" alt="${item.label}" />`;
    btn.addEventListener("click", () => handlePadPress(idx));
    gridEl.appendChild(btn);
    return btn;
  });

  function flashPad(idx) {
    padBtns[idx].classList.add("lit");
    playChime("open");
    setTimeout(() => padBtns[idx].classList.remove("lit"), 340);
  }

  function nextRound() {
    playingBack = true;
    playerStep = 0;
    sequence.push(Math.floor(Math.random() * data.pads.length));
    statusEl.textContent = `round ${sequence.length} of ${data.roundsToWin} — lock in`;
    sequence.forEach((padIdx, i) => {
      setTimeout(() => {
        flashPad(padIdx);
        if (i === sequence.length - 1) setTimeout(() => { playingBack = false; statusEl.textContent = "your turn"; }, 400);
      }, (i + 1) * 560);
    });
  }

  function handlePadPress(idx) {
    if (playingBack || sequence.length === 0) return;
    flashPad(idx);
    if (idx !== sequence[playerStep]) {
      playChime("locked"); statusEl.textContent = "missed — press start to try again"; sequence = []; startBtn.disabled = false; return;
    }
    playerStep++;
    if (playerStep === sequence.length) {
      if (sequence.length >= data.roundsToWin) {
        playChime("win"); celebrate();
        statusEl.textContent = data.winMessage;
        sequence = [];
        startBtn.disabled = false;
      } else {
        playChime("win");
        statusEl.textContent = "good job! next round...";
        setTimeout(nextRound, 650);
      }
    }
  }
  startBtn.addEventListener("click", () => { sequence = []; startBtn.disabled = true; nextRound(); });
}

function renderWatercolorStudio(data) {
  const palette = [
    { name: "pastel pink",   hex: "#ff85b8" },
    { name: "rose pink",     hex: "#ff5c9d" },
    { name: "berry red",     hex: "#e63946" },
    { name: "peach",         hex: "#ffb5a7" },
    { name: "coral orange",  hex: "#ff9f1c" },
    { name: "butter yellow", hex: "#ffe066" },
    { name: "mint green",    hex: "#6ede8a" },
    { name: "sage green",    hex: "#52b788" },
    { name: "matcha green",  hex: "#95d5b2" },
    { name: "sky blue",      hex: "#7bdff2" },
    { name: "ocean blue",    hex: "#4ea8de" },
    { name: "lavender",      hex: "#b388eb" },
    { name: "plum purple",   hex: "#7b2cbf" },
    { name: "warm cocoa",    hex: "#8d6e63" },
    { name: "charcoal",      hex: "#4a4e69" }
  ];
  let currentColor = palette[0].hex;

  surpriseBody.innerHTML = `
    <div class="draw-toolbar" id="wc-swatches"></div>
    <div class="draw-canvas-wrap">
      <canvas id="wc-canvas" width="520" height="380"></canvas>
    </div>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
      <button class="action-btn secondary" id="wc-clear">clear colors</button>
      <button class="action-btn" id="wc-save">download</button>
    </div>
  `;

  const swatchesEl = document.getElementById("wc-swatches");
  const displayCanvas = document.getElementById("wc-canvas");
  const displayCtx = displayCanvas.getContext("2d");

  const paintLayer = document.createElement("canvas");
  paintLayer.width = 520;
  paintLayer.height = 380;
  const paintCtx = paintLayer.getContext("2d");
  paintCtx.fillStyle = "#ffffff";
  paintCtx.fillRect(0, 0, 520, 380);

  const lineLayer = document.createElement("canvas");
  lineLayer.width = 520;
  lineLayer.height = 380;
  const lineCtx = lineLayer.getContext("2d");

  const coloringImg = new Image();
  coloringImg.src = window.COLORING_PAGE_DATA || "assets/media/coloring-page.png";
  coloringImg.onload = () => {
    lineCtx.clearRect(0, 0, 520, 380);
    const pad = 16;
    const scale = Math.min((520 - pad * 2) / coloringImg.width, (380 - pad * 2) / coloringImg.height);
    const dw = coloringImg.width * scale;
    const dh = coloringImg.height * scale;
    lineCtx.drawImage(coloringImg, (520 - dw) / 2, (380 - dh) / 2, dw, dh);
    compositeLayers();
  };

  function compositeLayers() {
    displayCtx.clearRect(0, 0, 520, 380);
    displayCtx.drawImage(paintLayer, 0, 0);
    displayCtx.drawImage(lineLayer, 0, 0);
  }
  compositeLayers();

  palette.forEach((item, i) => {
    const btn = document.createElement("button");
    btn.className = `swatch-btn ${i === 0 ? "active" : ""}`;
    btn.style.background = item.hex;
    btn.title = item.name;
    btn.addEventListener("click", () => {
      currentColor = item.hex;
      swatchesEl.querySelectorAll(".swatch-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
    swatchesEl.appendChild(btn);
  });

  let drawing = false;
  let lastPt = null;

  function getPos(e) {
    const rect = displayCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * displayCanvas.width,
      y: ((clientY - rect.top) / rect.height) * displayCanvas.height
    };
  }

  function paintWatercolorDab(from, to) {
    paintCtx.save();
    paintCtx.lineCap = "round";
    paintCtx.lineJoin = "round";
    paintCtx.shadowColor = currentColor;
    paintCtx.shadowBlur = 10;
    paintCtx.globalAlpha = 0.25;
    paintCtx.lineWidth = 20;
    paintCtx.strokeStyle = currentColor;
    paintCtx.beginPath();
    paintCtx.moveTo(from.x, from.y);
    paintCtx.lineTo(to.x, to.y);
    paintCtx.stroke();
    paintCtx.restore();
    compositeLayers();
  }

  function startDraw(e) { drawing = true; lastPt = getPos(e); paintWatercolorDab(lastPt, lastPt); }
  function moveDraw(e) { if (!drawing) return; e.preventDefault(); const pt = getPos(e); paintWatercolorDab(lastPt, pt); lastPt = pt; }
  function endDraw() { drawing = false; lastPt = null; }

  displayCanvas.addEventListener("mousedown", startDraw);
  displayCanvas.addEventListener("mousemove", moveDraw);
  window.addEventListener("mouseup", endDraw);
  displayCanvas.addEventListener("touchstart", startDraw, { passive: false });
  displayCanvas.addEventListener("touchmove", moveDraw, { passive: false });
  displayCanvas.addEventListener("touchend", endDraw);

  document.getElementById("wc-clear").addEventListener("click", () => {
    paintCtx.fillStyle = "#ffffff";
    paintCtx.fillRect(0, 0, 520, 380);
    compositeLayers();
  });

  document.getElementById("wc-save").addEventListener("click", () => {
    compositeLayers();
    const fname = data.downloadName || "watercolor-masterpiece.png";
    try {
      const dataUrl = displayCanvas.toDataURL("image/png");
      triggerDirectDownload(dataUrl, fname);
    } catch (err) {
      downloadCanvasAsPng(paintLayer, fname);
    }
  });

  activeCleanup = () => window.removeEventListener("mouseup", endDraw);
}

function renderHangmanGame(data) {
  const target = data.word.toUpperCase();
  const guessed = new Set();
  const maxWrong = 6;
  let wrongCount = 0;
  let finished = false;
  const letterBtns = {};

  surpriseBody.innerHTML = `
    <p style="text-align:center;color:#6b4b5e;">${escapeHtml(data.hint || "")}</p>
    <svg class="hangman-gallows" viewBox="0 0 220 170" role="img" aria-label="a snowman that slowly melts when you guess wrong">
      <defs>
        <linearGradient id="hm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9fb"/><stop offset=".7" stop-color="#ffe3ee"/><stop offset="1" stop-color="#fff3f8"/></linearGradient>
      </defs>
      <rect width="220" height="170" fill="url(#hm-sky)"/>
      <circle cx="184" cy="30" r="13" fill="#fffbe6"/><circle cx="179" cy="26" r="2.4" fill="#f3e9c8"/>
      <path d="M0 118 Q50 96 104 114 Q160 130 220 104 L220 170 L0 170Z" fill="#e7def8"/>
      <path d="M0 134 Q70 116 130 134 Q180 148 220 128 L220 170 L0 170Z" fill="#ffffff"/>
      <g id="hm-trees">
        <path d="M26 128 L38 92 L50 128Z" fill="#9fc79b"/><path d="M30 112 L38 84 L46 112Z" fill="#b4d6ae"/><path d="M35 88 L38 80 L41 88Z" fill="#fff"/><rect x="36" y="127" width="4" height="7" fill="#b88a68"/>
        <path d="M176 130 L190 88 L204 130Z" fill="#9fc79b"/><path d="M181 112 L190 80 L199 112Z" fill="#b4d6ae"/><path d="M186 84 L190 74 L194 84Z" fill="#fff"/><rect x="188" y="129" width="4" height="7" fill="#b88a68"/>
      </g>
      <g class="hm-snowfall" fill="#fff">
        <circle class="hm-flake f1" cx="22" cy="8" r="2.2"/><circle class="hm-flake f2" cx="64" cy="4" r="1.7"/><circle class="hm-flake f3" cx="96" cy="10" r="2.4"/>
        <circle class="hm-flake f4" cx="140" cy="2" r="1.8"/><circle class="hm-flake f5" cx="168" cy="8" r="2.2"/><circle class="hm-flake f6" cx="204" cy="4" r="1.7"/>
        <circle class="hm-flake f2" cx="120" cy="12" r="1.5"/><circle class="hm-flake f5" cx="44" cy="14" r="1.6"/>
      </g>
      <ellipse id="hm-puddle" cx="110" cy="146" rx="46" ry="9" fill="#bfe0f7" style="display:none"/>
      <g id="hm-snowman">
        <ellipse cx="110" cy="147" rx="40" ry="6" fill="#c9b9e6" opacity=".35"/>
        <circle cx="110" cy="122" r="29" fill="#fff"/>
        <circle cx="110" cy="84" r="22" fill="#fff"/>
        <circle cx="110" cy="54" r="17" fill="#fff"/>
        <path d="M86 112 Q90 138 112 146" fill="none" stroke="#e1e9f8" stroke-width="7" stroke-linecap="round" opacity=".8"/>
        <path d="M94 70 Q98 94 112 102" fill="none" stroke="#e1e9f8" stroke-width="5" stroke-linecap="round" opacity=".8"/>
        <g id="hm-part-6"><circle cx="110" cy="76" r="2.6" fill="#5b3a52"/><circle cx="110" cy="88" r="2.6" fill="#5b3a52"/><circle cx="110" cy="100" r="2.6" fill="#5b3a52"/></g>
        <g id="hm-part-4"><path d="M89 82 L66 68 M72 71 L66 60 M72 71 L60 72" stroke="#a9805e" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>
        <g id="hm-part-3"><path d="M131 82 L154 68 M148 71 L154 60 M148 71 L160 72" stroke="#a9805e" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>
        <circle cx="103" cy="51" r="2.4" fill="#5b3a52"/><circle cx="117" cy="51" r="2.4" fill="#5b3a52"/>
        <ellipse cx="97" cy="58" rx="4.2" ry="2.8" fill="#ff9db8" opacity=".8"/><ellipse cx="123" cy="58" rx="4.2" ry="2.8" fill="#ff9db8" opacity=".8"/>
        <path id="hm-smile" d="M104 60 Q110 66 116 60" fill="none" stroke="#5b3a52" stroke-width="2" stroke-linecap="round"/>
        <path id="hm-frown" d="M104 64 Q110 58 116 64" fill="none" stroke="#5b3a52" stroke-width="2" stroke-linecap="round" style="display:none"/>
        <g id="hm-part-5"><path d="M110 55 L128 59 L110 62Z" fill="#ff9a5c"/></g>
        <g id="hm-part-2"><path d="M92 68 Q110 78 128 68 L130 77 Q110 87 90 77Z" fill="#ff9fc2"/><path d="M98 73 L97 80 M106 76 L105 83 M114 76 L115 83 M122 73 L123 80" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M122 76 L132 96 L124 98 L118 82Z" fill="#ff8fb4"/></g>
        <g id="hm-part-1"><path d="M91 44 Q110 28 129 44 Q110 50 91 44Z" fill="#a8e2d0"/><rect x="90" y="41" width="40" height="7" rx="3.5" fill="#ff9fc2"/><circle cx="110" cy="27" r="6" fill="#fff"/><circle cx="108" cy="25" r="2" fill="#f1f1ff"/></g>
      </g>
    </svg>
    <div class="hangman-word" id="hm-word"></div>
    <p class="game-status" id="hm-lives">tries left: ${maxWrong}</p>
    <div class="alpha-pad" id="hm-pad"></div>
  `;

  const wordEl = document.getElementById("hm-word");
  const livesEl = document.getElementById("hm-lives");
  const padEl = document.getElementById("hm-pad");

  function draw() {
    wordEl.innerHTML = target.split("").map(ch => `<div class="hangman-slot">${guessed.has(ch) ? ch.toLowerCase() : ""}</div>`).join("");
    for (let i = 1; i <= maxWrong; i++) {
      const part = document.getElementById(`hm-part-${i}`);
      if (part) part.style.display = i <= wrongCount ? "none" : "block";
    }
    const sad = wrongCount >= maxWrong;
    const smile = document.getElementById("hm-smile");
    const frown = document.getElementById("hm-frown");
    const puddle = document.getElementById("hm-puddle");
    const man = document.getElementById("hm-snowman");
    if (smile) smile.style.display = sad ? "none" : "block";
    if (frown) frown.style.display = sad ? "block" : "none";
    if (puddle) puddle.style.display = sad ? "block" : "none";
    if (man) man.style.transform = sad ? "translateY(8px) scaleY(.82)" : "none";
  }

  function guessLetter(letter) {
    if (finished || guessed.has(letter) || !letterBtns[letter]) return;
    guessed.add(letter);
    letterBtns[letter].disabled = true;
    if (!target.includes(letter)) { wrongCount++; playChime("locked"); }
    draw();
    if (target.split("").every(ch => guessed.has(ch))) {
      finished = true; playChime("win"); celebrate(); livesEl.textContent = data.winMessage;
      Object.values(letterBtns).forEach(b => (b.disabled = true));
    } else if (wrongCount >= maxWrong) {
      finished = true; livesEl.textContent = `out of tries — the word was ${target.toLowerCase()}`;
      Object.values(letterBtns).forEach(b => (b.disabled = true));
    } else {
      livesEl.textContent = `tries left: ${maxWrong - wrongCount}`;
    }
  }

  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(letter => {
    const btn = document.createElement("button");
    btn.className = "alpha-btn";
    btn.textContent = letter.toLowerCase();
    btn.addEventListener("click", () => guessLetter(letter));
    padEl.appendChild(btn);
    letterBtns[letter] = btn;
  });

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (/^[A-Z]$/.test(k)) { e.preventDefault(); guessLetter(k); }
  };
  document.addEventListener("keydown", onKeyDown);
  activeCleanup = () => document.removeEventListener("keydown", onKeyDown);
  draw();
}

function renderDoodleStudio(data) {
  const palette = ["#e6619a", "#ff85b8", "#e63946", "#ff8500", "#ffd166", "#52b788", "#95d5b2", "#00b4d8", "#4ea8de", "#9d4edd", "#cbb2fe", "#8d6e63", "#4a2c2a", "#ffffff"];
  let currentColor = palette[0];

  surpriseBody.innerHTML = `
    <div class="draw-toolbar" id="dd-swatches"></div>
    <div class="draw-canvas-wrap">
      <canvas id="dd-canvas" width="520" height="380"></canvas>
    </div>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
      <button class="action-btn secondary" id="dd-clear">reset</button>
      <button class="action-btn" id="dd-save">download doodle</button>
    </div>
  `;

  const swatchesEl = document.getElementById("dd-swatches");
  const canvas = document.getElementById("dd-canvas");
  const ctx = canvas.getContext("2d");

  function drawStarterScene() {
    ctx.fillStyle = "#fffaf3";
    ctx.fillRect(0, 0, 520, 380);
    ctx.fillStyle = "#c68b59";
    ctx.strokeStyle = "#4a2c2a";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(70, 120, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(170, 120, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(120, 185, 65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4a2c2a";
    ctx.beginPath(); ctx.arc(96, 170, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(144, 170, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(120, 188, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a2c2a";
    ctx.fillRect(342, 275, 8, 75);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#e6619a";
    ctx.lineWidth = 5;
    ctx.fillRect(225, 85, 240, 190);
    ctx.strokeRect(225, 85, 240, 190);
  }
  drawStarterScene();

  palette.forEach((col, i) => {
    const btn = document.createElement("button");
    btn.className = `swatch-btn ${i === 0 ? "active" : ""}`;
    btn.style.background = col;
    btn.addEventListener("click", () => {
      currentColor = col;
      swatchesEl.querySelectorAll(".swatch-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
    swatchesEl.appendChild(btn);
  });

  let drawing = false;
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }
  function startDraw(e) { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); }
  function moveDraw(e) {
    if (!drawing) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = currentColor;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function endDraw() { drawing = false; }

  canvas.addEventListener("mousedown", startDraw);
  canvas.addEventListener("mousemove", moveDraw);
  window.addEventListener("mouseup", endDraw);
  canvas.addEventListener("touchstart", startDraw, { passive: false });
  canvas.addEventListener("touchmove", moveDraw, { passive: false });
  canvas.addEventListener("touchend", endDraw);

  document.getElementById("dd-clear").addEventListener("click", drawStarterScene);
  document.getElementById("dd-save").addEventListener("click", () => {
    downloadCanvasAsPng(canvas, data.downloadName || "finished-doodle.png");
  });
  activeCleanup = () => window.removeEventListener("mouseup", endDraw);
}

function renderSlidingPuzzle(data) {
  let tiles = [1, 2, 3, 4, 5, 6, 7, 0, 8];
  for (let i = 0; i < 36; i++) {
    const empty = tiles.indexOf(0);
    const neighbors = [empty - 1, empty + 1, empty - 3, empty + 3].filter(idx =>
      idx >= 0 && idx < 9 && (Math.abs(idx - empty) === 3 || Math.floor(idx / 3) === Math.floor(empty / 3))
    );
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[empty], tiles[pick]] = [tiles[pick], tiles[empty]];
  }

  surpriseBody.innerHTML = `
    <div class="sliding-grid" id="sliding-grid"></div>
    <p class="game-status" id="sliding-status">tap a tile next to the empty space</p>
  `;
  const gridEl = document.getElementById("sliding-grid");
  const statusEl = document.getElementById("sliding-status");

  function draw() {
    gridEl.innerHTML = "";
    tiles.forEach((val, idx) => {
      const btn = document.createElement("button");
      btn.className = `slide-tile ${val === 0 ? "empty" : ""}`;
      btn.textContent = val === 0 ? "" : val;
      btn.addEventListener("click", () => {
        const empty = tiles.indexOf(0);
        const adjacent = (Math.abs(idx - empty) === 3) || (Math.abs(idx - empty) === 1 && Math.floor(idx / 3) === Math.floor(empty / 3));
        if (!adjacent) return;
        [tiles[empty], tiles[idx]] = [tiles[idx], tiles[empty]];
        draw();
        if (tiles.join(",") === "1,2,3,4,5,6,7,8,0") { playChime("win"); celebrate(); statusEl.textContent = data.winMessage; }
      });
      gridEl.appendChild(btn);
    });
  }
  draw();
}

function renderMultiNumberGuess(data) {
  const secrets = data.secretNumbers || [23, 74, 42];
  let round = 0;

  surpriseBody.innerHTML = `
    <p class="game-status" id="num-round" style="margin-bottom:10px;">round 1 of ${secrets.length}</p>
    <div class="wordle-input-bar">
      <input type="number" id="num-input" min="1" max="100" placeholder="1 - 100" />
      <button class="action-btn" id="num-btn">guess</button>
    </div>
    <p class="game-status" id="num-status">guess a number between 1 and 100</p>
  `;

  const roundEl = document.getElementById("num-round");
  const inputEl = document.getElementById("num-input");
  const statusEl = document.getElementById("num-status");

  function check() {
    const val = parseInt(inputEl.value, 10);
    if (isNaN(val)) return;
    const target = secrets[round];
    if (val === target) {
      playChime("win");
      round++;
      inputEl.value = "";
      if (round >= secrets.length) {
        roundEl.textContent = "all rounds complete";
        statusEl.textContent = data.winMessage;
        inputEl.disabled = true;
      } else {
        roundEl.textContent = `round ${round + 1} of ${secrets.length}`;
        statusEl.textContent = `got it (${target}) — now guess the next number`;
      }
    } else if (val < target) {
      statusEl.textContent = "higher";
    } else {
      statusEl.textContent = "lower";
    }
  }
  document.getElementById("num-btn").addEventListener("click", check);
  inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
}

function renderLetterByLetterMorse(data) {
  const MORSE_MAP = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
    I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
    Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
    Y: "-.--", Z: "--.."
  };

  const words = data.message.toUpperCase().split(" ");
  const letters = words.join("").split("");
  let currentIdx = 0;

  const decoys = (data.decoyLetters || ["S", "R", "M", "K", "T", "N"]).map(c => c.toUpperCase());
  const keyPool = [...new Set([...letters, ...decoys])].sort();

  surpriseBody.innerHTML = `
    <div style="display:flex;justify-content:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
      <button class="action-btn" id="morse-play-letter">play letter ${currentIdx + 1} beeps</button>
      <button class="info-icon-btn" id="morse-info-btn" title="how to play">?</button>
    </div>

    <div class="how-to-popup hidden" id="morse-howto">
      <p style="margin-bottom:8px;">
        how to play: a dot (.) is a short beep and a dash (-) is a long beep. listen to the current letter's beeps, match them to the key below, and type or click the letter!
      </p>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button class="action-btn secondary" id="ex-dot-btn" style="padding:4px 10px;font-size:0.8rem;">hear dot (.)</button>
        <button class="action-btn secondary" id="ex-dash-btn" style="padding:4px 10px;font-size:0.8rem;">hear dash (-)</button>
      </div>
    </div>

    <div class="morse-slots" id="morse-slots"></div>

    <div class="morse-cheat">
      ${keyPool.map(ch => `<span class="morse-chip" data-ch="${ch}"><strong>${ch.toLowerCase()}</strong>: ${MORSE_MAP[ch]}</span>`).join("")}
    </div>
    <p class="game-status" id="morse-status">click "play letter 1 beeps" and listen closely</p>
  `;

  const slotsEl = document.getElementById("morse-slots");
  const playBtn = document.getElementById("morse-play-letter");
  const statusEl = document.getElementById("morse-status");
  const howtoBox = document.getElementById("morse-howto");

  document.getElementById("morse-info-btn").addEventListener("click", () => howtoBox.classList.toggle("hidden"));

  function playMorsePattern(pattern) {
    try {
      ensureAudio();
      let t = audioCtx.currentTime + 0.04;
      const unit = 0.13;
      pattern.split("").forEach(sym => {
        const dur = sym === "-" ? unit * 3 : unit;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.01);
        t += dur + unit * 1.1;
      });
    } catch (e) {}
  }

  document.getElementById("ex-dot-btn").addEventListener("click", () => playMorsePattern("."));
  document.getElementById("ex-dash-btn").addEventListener("click", () => playMorsePattern("-"));

  function renderSlots() {
    slotsEl.innerHTML = "";
    let flatIdx = 0;
    words.forEach(w => {
      const group = document.createElement("div");
      group.className = "morse-word-group";
      w.split("").forEach(ch => {
        const slot = document.createElement("div");
        slot.className = "morse-slot";
        if (flatIdx < currentIdx) {
          slot.classList.add("solved");
          slot.textContent = ch.toLowerCase();
        } else if (flatIdx === currentIdx) {
          slot.classList.add("current");
          slot.textContent = "?";
        }
        group.appendChild(slot);
        flatIdx++;
      });
      slotsEl.appendChild(group);
    });

    if (currentIdx < letters.length) {
      playBtn.textContent = `play letter ${currentIdx + 1} beeps`;
    } else {
      playBtn.textContent = "all letters decoded";
    }
  }

  function submitLetter(guessChar) {
    if (currentIdx >= letters.length) return;
    if (guessChar === letters[currentIdx]) {
      currentIdx++;
      renderSlots();
      if (currentIdx >= letters.length) {
        playChime("win"); celebrate();
        statusEl.textContent = data.winMessage;
      } else {
        playMorsePattern(MORSE_MAP[letters[currentIdx]]);
        statusEl.textContent = `nice — now listen to letter ${currentIdx + 1} of ${letters.length}`;
      }
    } else {
      playChime("locked");
      statusEl.textContent = "not that letter — replay the beeps and compare dots/dashes";
    }
  }

  playBtn.addEventListener("click", () => {
    if (currentIdx < letters.length) playMorsePattern(MORSE_MAP[letters[currentIdx]]);
  });

  document.querySelectorAll(".morse-chip").forEach(chip => {
    chip.addEventListener("click", () => submitLetter(chip.dataset.ch));
  });

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (/^[A-Z]$/.test(k)) { e.preventDefault(); submitLetter(k); }
  };
  document.addEventListener("keydown", onKeyDown);
  activeCleanup = () => document.removeEventListener("keydown", onKeyDown);

  renderSlots();
}

function renderPixelArtMaker(data) {
  const colors = ["#e6619a", "#ff85b8", "#ffc2dc", "#e63946", "#ff8500", "#ffd166", "#fff3b0", "#52b788", "#95d5b2", "#00b4d8", "#90e0ef", "#9d4edd", "#cbb2fe", "#a47148", "#4a2c2a", "#ffffff"];
  let activeColor = colors[0];
  const pixels = Array(256).fill("#ffffff");

  surpriseBody.innerHTML = `
    <div class="draw-toolbar" id="px-swatches"></div>
    <div class="pixel-grid" id="px-grid"></div>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
      <button class="action-btn secondary" id="px-clear">clear</button>
      <button class="action-btn" id="px-save">download</button>
    </div>
  `;

  const swatchesEl = document.getElementById("px-swatches");
  const gridEl = document.getElementById("px-grid");

  colors.forEach((c, i) => {
    const btn = document.createElement("button");
    btn.className = `swatch-btn ${i === 0 ? "active" : ""}`;
    btn.style.background = c;
    btn.addEventListener("click", () => {
      activeColor = c;
      swatchesEl.querySelectorAll(".swatch-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
    swatchesEl.appendChild(btn);
  });

  let painting = false;
  function drawGrid() {
    gridEl.innerHTML = "";
    pixels.forEach((col, idx) => {
      const cell = document.createElement("div");
      cell.className = "px-cell";
      cell.style.background = col;
      const paint = () => { pixels[idx] = activeColor; cell.style.background = activeColor; };
      cell.addEventListener("mousedown", () => { painting = true; paint(); });
      cell.addEventListener("mouseenter", () => { if (painting) paint(); });
      gridEl.appendChild(cell);
    });
  }
  window.addEventListener("mouseup", () => (painting = false));

  document.getElementById("px-clear").addEventListener("click", () => {
    pixels.fill("#ffffff");
    drawGrid();
  });

  document.getElementById("px-save").addEventListener("click", () => {
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 320;
    exportCanvas.height = 320;
    const eCtx = exportCanvas.getContext("2d");
    pixels.forEach((col, idx) => {
      eCtx.fillStyle = col;
      eCtx.fillRect((idx % 16) * 20, Math.floor(idx / 16) * 20, 20, 20);
    });
    downloadCanvasAsPng(exportCanvas, data.downloadName || "my-pixel-art.png");
  });

  drawGrid();
}

function renderScrambleGame(data) {
  const target = data.word.toLowerCase();
  const scrambled = target.split("").sort(() => Math.random() - 0.5).join("");

  surpriseBody.innerHTML = `
    <p style="text-align:center;color:#6b4b5e;">${escapeHtml(data.hint || "")}</p>
    <div class="scramble-letters">${scrambled}</div>
    <div class="wordle-input-bar">
      <input type="text" id="scr-input" placeholder="type your answer..." />
      <button class="action-btn" id="scr-btn">check</button>
    </div>
    <p class="game-status" id="scr-status"></p>
  `;
  const inputEl = document.getElementById("scr-input");
  const statusEl = document.getElementById("scr-status");

  function check() {
    if (inputEl.value.trim().toLowerCase() === target) { playChime("win"); celebrate(); statusEl.textContent = data.winMessage; }
    else { playChime("locked"); statusEl.textContent = "not quite — try rearranging the letters"; }
  }
  document.getElementById("scr-btn").addEventListener("click", check);
  inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function closeSurprise() {
  runCleanup();
  surpriseModal.classList.add("hidden");
  resetCameraZoom();
}

closeModalBtn.addEventListener("click", closeSurprise);
surpriseBackdrop.addEventListener("click", closeSurprise);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSurprise(); });

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.textContent = soundEnabled ? "sound: on" : "sound: muted";
});

previewToggle.hidden = !previewMode;
previewToggle.textContent = previewMode ? "preview mode: on" : "real dates only";
previewToggle.addEventListener("click", () => {
  previewMode = !previewMode;
  previewToggle.textContent = previewMode ? "preview mode: on" : "real dates only";
  renderDoors();
});

resetBtn.addEventListener("click", () => {
  openedDays.clear();
  sharkUnlocked = false;
  sharkName = "desk shark";
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PET_STORAGE_KEY);
  localStorage.removeItem(PET_NAME_KEY);
  floatingPetEl.classList.add("hidden");
  floatingPetTag.textContent = sharkName;
  renderDoors();
});

initFairyLights();
initSnow();
initFloatingShark();
renderDoors();

function renderVirtualAquarium(data) {
  surpriseBody.innerHTML = `
    <div class="game-stage-shell">
      <div class="game-intro-overlay" id="aq-intro">
        <div class="game-intro-card">
          <button class="game-intro-close" id="aq-intro-close" aria-label="close">✕</button>
          <h3>cozy virtual aquarium</h3>
          <p>
            tap the icons below to add sea friends &amp; underwater treasures.<br><br>
            drag critters or decorations anywhere, or tap the water to drop snacks!
          </p>
          <button class="action-btn" id="aq-intro-ok">let's go</button>
        </div>
      </div>

      <div class="aq-canvas-wrap" style="margin: 0 auto;">
        <canvas id="aquarium-canvas" width="490" height="275"></canvas>
      </div>

      <div class="studio-icon-dock aq-dock">
        <button class="icon-dock-btn" data-add-fish="fish_pink" title="add pink fish"><img src="assets/sprites/fish_pink.png" alt="pink fish" /></button>
        <button class="icon-dock-btn" data-add-fish="shark_swim" title="add shark"><img src="assets/sprites/shark_swim.png" alt="shark" /></button>
        <button class="icon-dock-btn" data-add-fish="fish_clown" title="add clownfish"><img src="assets/sprites/fish_clown.png" alt="clownfish" /></button>
        <button class="icon-dock-btn" data-add-fish="fish_puffer" title="add pufferfish"><img src="assets/sprites/fish_puffer.png" alt="pufferfish" /></button>
        <button class="icon-dock-btn" data-add-fish="seahorse" title="add seahorse"><img src="assets/sprites/seahorse.png" alt="seahorse" /></button>
        <button class="icon-dock-btn" data-add-decor="starfish" title="add starfish"><img src="assets/sprites/starfish.png" alt="starfish" /></button>
        <button class="icon-dock-btn" data-add-decor="coral" title="add coral"><img src="assets/sprites/coral.png" alt="coral" /></button>
        <button class="icon-dock-btn" data-add-decor="castle" title="add castle"><img src="assets/sprites/castle.png" alt="castle" /></button>
        <button class="icon-dock-btn" data-add-decor="pearl_shell" title="add pearl shell"><img src="assets/sprites/pearl_shell.png" alt="pearl shell" /></button>
        <button class="icon-dock-btn" data-add-decor="treasure_chest" title="add treasure chest"><img src="assets/sprites/treasure_chest.png" alt="treasure chest" /></button>
        <button class="icon-dock-btn" data-add-decor="seaweed" title="add seaweed"><img src="assets/sprites/seaweed.png" alt="seaweed" /></button>
        <button class="icon-dock-btn" id="aq-feed-btn" title="drop snacks">🫧</button>
        <button class="icon-dock-btn" id="aq-clear-btn" title="reset tank">↺</button>
      </div>
    </div>
  `;

  const introOverlay = document.getElementById("aq-intro");
  function closeIntro() { introOverlay.classList.add("hidden"); playChime("open"); }
  document.getElementById("aq-intro-close").addEventListener("click", closeIntro);
  document.getElementById("aq-intro-ok").addEventListener("click", closeIntro);

  const canvas = document.getElementById("aquarium-canvas");
  const ctx = canvas.getContext("2d");

  const spriteImgs = {};
  ["fish_puffer", "fish_jelly", "fish_pink", "fish_clown", "shark_swim", "seahorse", "starfish", "coral", "castle", "pearl_shell", "treasure_chest", "seaweed"].forEach(k => {
    const im = new Image();
    im.src = `assets/sprites/${k}.png`;
    spriteImgs[k] = im;
  });

  let swimmers = [];
  let decors = [];
  let pellets = [];
  let bubbles = Array.from({ length: 20 }, () => ({
    x: 20 + Math.random() * 450,
    y: 35 + Math.random() * 210,
    r: 2 + Math.random() * 3.2,
    vy: 0.38 + Math.random() * 0.55,
    heart: Math.random() < 0.28
  }));

  function openSpot() {
    let best = null;
    let bestGap = -1;
    for (let i = 0; i < 12; i++) {
      const spot = { x: 60 + Math.random() * 370, y: 45 + Math.random() * 125 };
      const gap = Math.min(999, ...swimmers.map(o => Math.hypot(o.x - spot.x, o.y - spot.y)));
      if (gap > bestGap) { best = spot; bestGap = gap; }
    }
    return best;
  }

  function spawnSwimmer(kind, startX = null, startY = null, dir = null) {
    const spot = startX !== null ? { x: startX, y: startY } : openSpot();
    const heading = dir !== null ? dir : (Math.random() > 0.5 ? 1 : -1);
    const cruise = kind === "seahorse" ? 0.32 : 0.48 + Math.random() * 0.16;
    swimmers.push({
      kind,
      x: spot.x,
      y: spot.y,
      homeY: spot.y,
      cruise,
      vx: heading * cruise,
      vy: 0,
      size: kind === "fish_puffer" ? 54 : kind === "seahorse" ? 56 : kind === "shark_swim" ? 74 : kind === "fish_clown" ? 48 : kind === "fish_pink" ? 46 : 46,
      phase: Math.random() * Math.PI * 2
    });
  }

  function separateSwimmers() {
    for (let i = 0; i < swimmers.length; i++) {
      for (let j = i + 1; j < swimmers.length; j++) {
        const a = swimmers[i];
        const b = swimmers[j];
        const minGap = (a.size + b.size) * 0.48;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        if (Math.abs(dy) < 4) dy = a.phase < b.phase ? 4 : -4;
        const dist = Math.hypot(dx, dy);
        if (dist >= minGap) continue;
        const push = Math.min(1.1, (minGap - dist) * 0.08);
        const px = (dx / dist) * push * 0.5;
        const py = (dy / dist) * push;
        if (dragObj !== a) { a.x -= px; a.y -= py; }
        if (dragObj !== b) { b.x += px; b.y += py; }
      }
    }
  }

  function spawnDecor(kind, customX = null) {
    decors.push({
      kind,
      x: customX !== null ? customX : 46 + Math.random() * 398,
      y: 244
    });
  }

  function initDefaultTank() {
    swimmers = [];
    decors = [];
    pellets = [];
    spawnSwimmer("fish_puffer", 150, 92, 1);
    spawnSwimmer("seahorse", 345, 128, -1);
    spawnSwimmer("fish_pink", 250, 60, -1);
    spawnSwimmer("fish_clown", 90, 150, 1);
    spawnSwimmer("shark_swim", 395, 70, -1);
    spawnDecor("seaweed", 52);
    spawnDecor("castle", 132);
    spawnDecor("starfish", 205);
    spawnDecor("coral", 274);
    spawnDecor("pearl_shell", 356);
    spawnDecor("treasure_chest", 436);
  }
  initDefaultTank();

  function dropFood(cx, cy) {
    playNomNomSound();
    for (let i = 0; i < 5; i++) {
      pellets.push({
        x: cx + (Math.random() - 0.5) * 26,
        y: Math.max(16, cy + (Math.random() - 0.5) * 14),
        vy: 0.72 + Math.random() * 0.35
      });
    }
  }

  let dragObj = null;
  let dragType = null;
  let didDrag = false;

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - r.left) / r.width) * 490, y: ((cy - r.top) / r.height) * 275 };
  }

  function onDown(e) {
    const p = getPt(e);
    didDrag = false;
    for (let i = decors.length - 1; i >= 0; i--) {
      if (Math.hypot(p.x - decors[i].x, p.y - (decors[i].y - 24)) < 32) {
        dragObj = decors[i];
        dragType = "decor";
        return;
      }
    }
    for (let i = swimmers.length - 1; i >= 0; i--) {
      if (Math.hypot(p.x - swimmers[i].x, p.y - swimmers[i].y) < 34) {
        dragObj = swimmers[i];
        dragType = "swimmer";
        return;
      }
    }
  }

  function onMove(e) {
    if (!dragObj) return;
    e.preventDefault();
    didDrag = true;
    const p = getPt(e);
    if (dragType === "decor") {
      dragObj.x = Math.max(28, Math.min(462, p.x));
      dragObj.y = Math.max(226, Math.min(264, p.y + 18));
    } else {
      dragObj.x = Math.max(36, Math.min(454, p.x));
      dragObj.y = Math.max(32, Math.min(210, p.y));
      dragObj.homeY = Math.min(175, dragObj.y);
    }
  }

  function onUp(e) {
    if (!dragObj && !didDrag && e.target === canvas) {
      const p = getPt(e.changedTouches ? e.changedTouches[0] : e);
      dropFood(p.x, p.y);
    }
    dragObj = null;
    dragType = null;
  }

  canvas.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  canvas.addEventListener("touchstart", onDown, { passive: false });
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onUp);

  document.querySelectorAll("[data-add-fish]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (swimmers.length >= 14) swimmers.shift();
      spawnSwimmer(btn.dataset.addFish);
      playChime("open");
    });
  });

  document.querySelectorAll("[data-add-decor]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (decors.length >= 12) decors.shift();
      spawnDecor(btn.dataset.addDecor);
      playChime("open");
    });
  });

  document.getElementById("aq-feed-btn").addEventListener("click", () => dropFood(140 + Math.random() * 210, 30));
  document.getElementById("aq-clear-btn").addEventListener("click", initDefaultTank);

  function drawScaledDecor(img, x, baseY, targetH) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    const drawW = Math.round(targetH * ratio);
    ctx.drawImage(img, Math.round(x - drawW / 2), Math.round(baseY - targetH + 6), drawW, targetH);
  }

  function drawDecorItem(d) {
    const baseY = d.y || 244;
    const heights = {
      castle: 68,
      seaweed: 62,
      coral: 50,
      treasure_chest: 46,
      pearl_shell: 44,
      starfish: 36
    };
    drawScaledDecor(spriteImgs[d.kind], d.x, baseY, heights[d.kind] || 46);
  }

  let tick = 0;
  let animId;
  function loop() {
    tick++;
    const grad = ctx.createLinearGradient(0, 0, 0, 275);
    grad.addColorStop(0, "#ffeaf4");
    grad.addColorStop(0.35, "#d6f1fb");
    grad.addColorStop(0.7, "#a8e6f7");
    grad.addColorStop(1, "#8fdaf0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 490, 275);

    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath(); ctx.moveTo(55, 0); ctx.lineTo(125, 0); ctx.lineTo(185, 242); ctx.lineTo(90, 242); ctx.fill();
    ctx.beginPath(); ctx.moveTo(275, 0); ctx.lineTo(345, 0); ctx.lineTo(405, 242); ctx.lineTo(315, 242); ctx.fill();
    drawAquariumExtras(ctx, tick);

    ctx.fillStyle = "#ffe5cc";
    ctx.beginPath();
    ctx.moveTo(0, 242);
    ctx.quadraticCurveTo(122, 234, 245, 242);
    ctx.quadraticCurveTo(368, 250, 490, 240);
    ctx.lineTo(490, 275);
    ctx.lineTo(0, 275);
    ctx.closePath();
    ctx.fill();

    [
      [24, 266, 7, 3.5, "#ffc2dc"],
      [96, 268, 5, 2.8, "#d8bbff"],
      [172, 265, 6, 3, "#fff6ee"],
      [244, 269, 5, 2.8, "#ffc2dc"],
      [318, 265, 7, 3.5, "#d8bbff"],
      [398, 268, 5, 2.8, "#fff6ee"],
      [470, 265, 6, 3, "#ffc2dc"]
    ].forEach(([px, py, rx, ry, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    });

    decors.forEach(d => drawDecorItem(d));

    bubbles.forEach(b => {
      b.y -= b.vy;
      b.x += Math.sin(tick * 0.05 + b.y * 0.05) * 0.3;
      if (b.y < 12) { b.y = 238; b.x = 20 + Math.random() * 450; }
      if (b.heart) { drawHeartBubble(ctx, b.x, b.y, b.r + 2.6); return; }
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    pellets.forEach(p => {
      p.y += p.vy;
      ctx.fillStyle = "#ff70a6";
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff3b0";
      ctx.beginPath(); ctx.arc(p.x - 1, p.y - 1, 1.6, 0, Math.PI * 2); ctx.fill();
    });
    pellets = pellets.filter(p => p.y < 242);

    swimmers.forEach(s => {
      if (dragObj === s) return;
      if (pellets.length > 0) {
        let nearest = pellets[0];
        let bestDist = Infinity;
        pellets.forEach(p => {
          const dist = Math.hypot(p.x - s.x, p.y - s.y);
          if (dist < bestDist) { bestDist = dist; nearest = p; }
        });
        if (bestDist < 24) {
          pellets = pellets.filter(p => p !== nearest);
          playNomNomSound();
        } else {
          s.vx += Math.sign(nearest.x - s.x) * 0.05;
          s.vy += Math.sign(nearest.y - s.y) * 0.04;
          s.vx = Math.max(-1.5, Math.min(1.5, s.vx));
          s.vy = Math.max(-1.1, Math.min(1.1, s.vy));
        }
      } else {
        const heading = s.vx < 0 ? -1 : 1;
        s.vx += (heading * s.cruise - s.vx) * 0.03;
        const targetY = s.homeY + Math.sin(tick * 0.03 + s.phase) * 7;
        const wantVy = Math.max(-0.6, Math.min(0.6, (targetY - s.y) * 0.03));
        s.vy += (wantVy - s.vy) * 0.08;
      }
      s.x += s.vx;
      s.y += s.vy;
    });

    separateSwimmers();

    swimmers.forEach(s => {
      if (dragObj !== s) {
        if (s.x < 42) { s.x = 42; s.vx = Math.abs(s.vx); }
        if (s.x > 448) { s.x = 448; s.vx = -Math.abs(s.vx); }
        if (s.y < 32) { s.y = 32; s.vy = Math.abs(s.vy); }
        if (s.y > 208) { s.y = 208; s.vy = -Math.abs(s.vy); }
      }

      const img = spriteImgs[s.kind];
      if (img && img.complete && img.naturalWidth > 0) {
        const ratio = img.naturalWidth / img.naturalHeight;
        const drawW = ratio >= 1 ? s.size : Math.round(s.size * ratio);
        const drawH = ratio >= 1 ? Math.round(s.size / ratio) : s.size;
        ctx.save();
        ctx.translate(s.x, s.y);
        if (s.vx > 0 && s.kind !== "fish_puffer") {
          ctx.scale(-1, 1);
        }
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }
    });

    animId = requestAnimationFrame(loop);
  }
  loop();
  activeCleanup = () => {
    cancelAnimationFrame(animId);
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    window.removeEventListener("touchmove", onMove);
    window.removeEventListener("touchend", onUp);
  };
}

function renderTeddyBearDecorator(data) {
  const state = {
    fur: "#c68b59",
    outfit: "sweater",
    bow: "head_pink",
    jewelry: "pearl_necklace",
    hat: "none",
    prop: "mini_shark"
  };

  const options = [
    { key: "fur",     label: "fur: honey",       val: "#c68b59", next: "#f7e3d4", nextLabel: "fur: cream" },
    { key: "outfit",  label: "outfit: sweater",  val: "sweater", next: "overalls", nextLabel: "outfit: overalls" },
    { key: "bow",     label: "bow: pink bow",    val: "head_pink", next: "bowtie_mint", nextLabel: "bow: mint bowtie" },
    { key: "jewelry", label: "jewelry: pearls",  val: "pearl_necklace", next: "gold_heart", nextLabel: "jewelry: gold heart" },
    { key: "hat",     label: "hat: none",        val: "none", next: "crown", nextLabel: "hat: princess crown" },
    { key: "prop",    label: "holding: shark",   val: "mini_shark", next: "heart_pillow", nextLabel: "holding: heart" }
  ];

  const cycles = {
    fur: [
      { val: "#c68b59", label: "fur: honey" },
      { val: "#f7e3d4", label: "fur: cream" },
      { val: "#8d5b4c", label: "fur: cocoa" },
      { val: "#ffc8dd", label: "fur: strawberry" }
    ],
    outfit: [
      { val: "sweater", label: "outfit: pink sweater" },
      { val: "overalls", label: "outfit: denim overalls" },
      { val: "dress", label: "outfit: frilly dress" },
      { val: "none", label: "outfit: none" }
    ],
    bow: [
      { val: "head_pink", label: "bow: ear bow" },
      { val: "bowtie_mint", label: "bow: mint bowtie" },
      { val: "both", label: "bow: double bows" },
      { val: "none", label: "bow: none" }
    ],
    jewelry: [
      { val: "pearl_necklace", label: "jewelry: pearls" },
      { val: "gold_heart", label: "jewelry: gold locket" },
      { val: "earrings", label: "jewelry: star earrings" },
      { val: "none", label: "jewelry: none" }
    ],
    hat: [
      { val: "none", label: "hat: none" },
      { val: "crown", label: "hat: gold crown" },
      { val: "santa", label: "hat: cozy santa hat" },
      { val: "beret", label: "hat: lavender beret" }
    ],
    prop: [
      { val: "mini_shark", label: "holding: mini shark" },
      { val: "heart_pillow", label: "holding: plush heart" },
      { val: "cookie", label: "holding: cookie" },
      { val: "none", label: "holding: none" }
    ]
  };

  const idxMap = { fur: 0, outfit: 0, bow: 0, jewelry: 0, hat: 0, prop: 0 };

  surpriseBody.innerHTML = `
    <div class="teddy-stage-wrap">
      <canvas id="teddy-canvas" width="380" height="330"></canvas>
    </div>
    <div class="teddy-wardrobe" id="teddy-wardrobe"></div>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
      <button class="action-btn secondary" id="teddy-random">randomize outfit</button>
      <button class="action-btn" id="teddy-save">download teddy</button>
    </div>
  `;

  const canvas = document.getElementById("teddy-canvas");
  const ctx = canvas.getContext("2d");
  const wardrobeEl = document.getElementById("teddy-wardrobe");

  const miniSharkImg = new Image();
  miniSharkImg.src = "assets/sprites/shark.png";
  miniSharkImg.onload = drawTeddy;

  function drawBowShape(x, y, fillCol, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = "#4a2c2a";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -11); ctx.lineTo(-18, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, -11); ctx.lineTo(18, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawTeddy() {
    ctx.clearRect(0, 0, 380, 330);
    const bg = ctx.createLinearGradient(0, 0, 0, 330);
    bg.addColorStop(0, "#fff0f6");
    bg.addColorStop(1, "#f3e8ff");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 380, 330);

    ctx.fillStyle = "#ffd166";
    [[48, 55], [330, 65], [60, 250], [325, 240]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
    });

    const fur = state.fur;
    const outline = "#4a2c2a";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;

    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.arc(138, 66, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(242, 66, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffcad4";
    ctx.beginPath(); ctx.arc(138, 66, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(242, 66, 11, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(120, 205, 22, 42, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(260, 205, 22, 42, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.beginPath(); ctx.ellipse(154, 286, 26, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(226, 286, 26, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffcad4";
    ctx.beginPath(); ctx.ellipse(154, 288, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(226, 288, 13, 10, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(190, 218, 62, 68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff6eb";
    ctx.beginPath(); ctx.ellipse(190, 222, 36, 42, 0, 0, Math.PI * 2); ctx.fill();

    if (state.outfit === "sweater") {
      ctx.fillStyle = "#ff85b8";
      ctx.beginPath();
      ctx.ellipse(190, 206, 61, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fffaf3";
      ctx.font = "bold 24px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("♥", 190, 216);
    } else if (state.outfit === "overalls") {
      ctx.fillStyle = "#7bdff2";
      ctx.beginPath();
      ctx.roundRect(142, 195, 96, 68, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(154, 165, 14, 34);
      ctx.strokeRect(154, 165, 14, 34);
      ctx.fillRect(212, 165, 14, 34);
      ctx.strokeRect(212, 165, 14, 34);
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(161, 202, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(219, 202, 4.5, 0, Math.PI * 2); ctx.fill();
    } else if (state.outfit === "dress") {
      ctx.fillStyle = "#c77dff";
      ctx.beginPath();
      ctx.moveTo(148, 172);
      ctx.lineTo(232, 172);
      ctx.lineTo(256, 264);
      ctx.lineTo(124, 264);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(190, 114, 64, 56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff6eb";
    ctx.beginPath(); ctx.ellipse(190, 128, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = outline;
    ctx.beginPath(); ctx.ellipse(190, 121, 8, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(184, 130, 6, 0.1, Math.PI - 0.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(196, 130, 6, 0.1, Math.PI - 0.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(166, 105, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(214, 105, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff9ebb";
    ctx.beginPath(); ctx.ellipse(154, 118, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(226, 118, 9, 5, 0, 0, Math.PI * 2); ctx.fill();

    if (state.jewelry === "pearl_necklace") {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#b8326a";
      ctx.lineWidth = 1.5;
      for (let i = -4; i <= 4; i++) {
        const px = 190 + i * 9;
        const py = 172 - Math.abs(i) * 2.2;
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (state.jewelry === "gold_heart") {
      ctx.strokeStyle = "#f4a261";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(190, 152, 26, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(190, 180, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e6619a";
      ctx.font = "bold 12px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("♥", 190, 184);
    } else if (state.jewelry === "earrings") {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#4a2c2a";
      ctx.lineWidth = 2;
      [122, 258].forEach(ex => {
        ctx.beginPath(); ctx.arc(ex, 82, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }

    if (state.bow === "head_pink" || state.bow === "both") {
      drawBowShape(234, 52, "#ff5c9d", 0.95);
    }
    if (state.bow === "bowtie_mint" || state.bow === "both") {
      drawBowShape(190, 168, "#52b788", 0.9);
    }

    if (state.hat === "crown") {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#4a2c2a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(164, 62);
      ctx.lineTo(168, 34);
      ctx.lineTo(180, 50);
      ctx.lineTo(190, 28);
      ctx.lineTo(200, 50);
      ctx.lineTo(212, 34);
      ctx.lineTo(216, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (state.hat === "santa") {
      ctx.fillStyle = "#e63946";
      ctx.strokeStyle = "#4a2c2a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(156, 64);
      ctx.lineTo(224, 64);
      ctx.lineTo(194, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.roundRect(152, 56, 76, 14, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(194, 16, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (state.hat === "beret") {
      ctx.fillStyle = "#b388eb";
      ctx.strokeStyle = "#4a2c2a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(194, 56, 36, 15, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (state.prop === "mini_shark" && miniSharkImg.complete) {
      ctx.drawImage(miniSharkImg, 232, 186, 68, 68);
    } else if (state.prop === "heart_pillow") {
      ctx.fillStyle = "#ff5c9d";
      ctx.strokeStyle = "#4a2c2a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(262, 218, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("♥", 262, 226);
    } else if (state.prop === "cookie") {
      ctx.fillStyle = "#deb083";
      ctx.strokeStyle = "#4a2c2a";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(262, 218, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4a2c2a";
      [[256,212],[268,214],[260,224]].forEach(([cx,cy]) => {
        ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  function renderButtons() {
    wardrobeEl.innerHTML = "";
    Object.keys(cycles).forEach(cat => {
      const list = cycles[cat];
      const cur = list[idxMap[cat]];
      const btn = document.createElement("button");
      btn.className = "wardrobe-btn";
      btn.textContent = cur.label;
      btn.addEventListener("click", () => {
        idxMap[cat] = (idxMap[cat] + 1) % list.length;
        state[cat] = list[idxMap[cat]].val;
        playChime("open");
        renderButtons();
        drawTeddy();
      });
      wardrobeEl.appendChild(btn);
    });
  }

  document.getElementById("teddy-random").addEventListener("click", () => {
    Object.keys(cycles).forEach(cat => {
      const list = cycles[cat];
      idxMap[cat] = Math.floor(Math.random() * list.length);
      state[cat] = list[idxMap[cat]].val;
    });
    playChime("win");
    renderButtons();
    drawTeddy();
  });

  document.getElementById("teddy-save").addEventListener("click", () => {
    downloadCanvasAsPng(canvas, data.downloadName || "my-teddy-bear.png");
  });

  renderButtons();
  drawTeddy();
}

function renderDecorateMiniRoom(data) {
  const walls = [
    { name: "blush cream",  top: "#f3c6d3", wall: "#fff6f9", floor: "#e8d2be", plank: "rgba(166, 128, 96, 0.16)", trim: "#f7e3ea" },
    { name: "sage & oak",   top: "#bfd8bd", wall: "#f4faf3", floor: "#dec4a4", plank: "rgba(148, 112, 78, 0.17)", trim: "#e7f3e6" },
    { name: "lavender",     top: "#d5c6f0", wall: "#f8f4ff", floor: "#e3d4c4", plank: "rgba(140, 115, 98, 0.16)", trim: "#ede5fb" },
    { name: "warm vanilla", top: "#ecd3b8", wall: "#fdf9f2", floor: "#d9bc9b", plank: "rgba(145, 106, 72, 0.18)", trim: "#f5ebe0" },
    { name: "sky pastel",   top: "#bfd9ee", wall: "#f3f9fe", floor: "#e4cfb8", plank: "rgba(150, 115, 84, 0.16)", trim: "#e4f1fb" }
  ];

  const spriteCache = {};
  function loadRoomImg(src) {
    if (!spriteCache[src]) {
      const im = new Image();
      im.src = src;
      im.onload = () => drawRoom();
      spriteCache[src] = im;
    }
    return spriteCache[src];
  }

  const beds = [
    { name: "pink hearts",     src: "assets/room/bed_pink.png",     cx: 112, bottomY: 277, w: 186, h: 114 },
    { name: "mint stars",      src: "assets/room/bed_mint.png",     cx: 112, bottomY: 277, w: 186, h: 114 },
    { name: "lavender clouds", src: "assets/room/bed_lavender.png", cx: 112, bottomY: 277, w: 186, h: 114 },
    { name: "sage stripes",    src: "assets/room/bed_sage.png",     cx: 112, bottomY: 277, w: 186, h: 114 }
  ];

  const windows = [
    { name: "plaid curtains",    src: "assets/room/win_plaid.png",    cx: 266, topY: 34, w: 112, h: 117 },
    { name: "lavender clouds",   src: "assets/room/win_lavender.png", cx: 266, topY: 38, w: 122, h: 95  },
    { name: "plant windowsill",  src: "assets/room/win_plants.png",   cx: 266, topY: 36, w: 118, h: 112 },
    { name: "rainy day window",  src: "assets/room/win_rainy.png",    cx: 266, topY: 40, w: 122, h: 94  }
  ];

  const tables = [
    { name: "lamp nightstand",   src: "assets/room/table_brown_lamp.png",   cx: 230, bottomY: 264, w: 62, h: 91 },
    { name: "wood vase stand",   src: "assets/room/table_wood_vase.png",    cx: 230, bottomY: 264, w: 48, h: 90 },
    { name: "round bud table",   src: "assets/room/table_round_vase.png",   cx: 232, bottomY: 264, w: 62, h: 64 },
    { name: "tulip side table",  src: "assets/room/table_tulips_round.png", cx: 234, bottomY: 266, w: 76, h: 66 }
  ];

  const wallDecors = [
    { name: "pastel photo gallery", src: "assets/room/wall_gallery.png",    cx: 118, topY: 30, w: 150, h: 75 },
    { name: "floating shelves",     src: "assets/room/wall_shelves.png",    cx: 118, topY: 32, w: 132, h: 77 },
    { name: "polaroid garland",     src: "assets/room/wall_polaroids.png",  cx: 118, topY: 26, w: 152, h: 61 },
    { name: "cloud shelves",        src: "assets/room/wall_cloudshelf.png", cx: 118, topY: 36, w: 140, h: 64 },
    { name: "heart photo frame",    src: "assets/room/wall_heartframe.png", cx: 118, topY: 24, w: 84,  h: 80 }
  ];

  const rugs = [
    { name: "pink heart rug",    src: "assets/room/rug_heart.png",    cx: 280, cy: 294, w: 170, h: 85 },
    { name: "fluffy cloud rug",  src: "assets/room/rug_cloud.png",    cx: 280, cy: 294, w: 176, h: 78 },
    { name: "mint scallop rug",  src: "assets/room/rug_scallop.png",  cx: 280, cy: 294, w: 180, h: 85 },
    { name: "lavender ring rug", src: "assets/room/rug_stripe.png",   cx: 280, cy: 294, w: 176, h: 73 },
    { name: "happy daisy rug",   src: "assets/room/rug_daisy.png",    cx: 280, cy: 294, w: 154, h: 86 },
    { name: "woven jute rug",    src: "assets/room/rug_jute.png",     cx: 280, cy: 294, w: 186, h: 86 },
    { name: "cozy oval rug",     src: "assets/room/rug_oval.png",     cx: 280, cy: 296, w: 168, h: 64 },
    { name: "bare wood floor",   src: null }
  ];

  const corners = [
    { name: "pink heart closet",     src: "assets/room/closet_pink.png",     cx: 418, bottomY: 276, w: 90, h: 144 },
    { name: "mint star closet",      src: "assets/room/closet_mint.png",     cx: 418, bottomY: 276, w: 90, h: 144 },
    { name: "lavender bubble closet",src: "assets/room/closet_lavender.png", cx: 418, bottomY: 276, w: 90, h: 144 },
    { name: "cream heart closet",    src: "assets/room/closet_cream.png",    cx: 418, bottomY: 276, w: 90, h: 144 }
  ];

  const extras = [
    { name: "sleepy kitty",   src: "assets/room/cat_sleeping.png", cx: 376, bottomY: 306, w: 100, h: 40 },
    { name: "floor cushions", src: "assets/room/cushions.png",     cx: 178, bottomY: 310, w: 112, h: 47 },
    { name: "nothing here",   src: null }
  ];

  [beds, windows, tables, wallDecors, rugs, corners, extras].forEach(group => {
    group.forEach(item => { if (item.src) loadRoomImg(item.src); });
  });

  const idx = { wall: 0, bed: 0, win: 0, wallDecor: 0, table: 0, rug: 0, corner: 0, extra: 0 };

  surpriseBody.innerHTML = `
    <div class="game-stage-shell">
      <div class="game-intro-overlay" id="room-intro">
        <div class="game-intro-card">
          <button class="game-intro-close" id="room-intro-close" aria-label="close">✕</button>
          <h3>cozy room decorator</h3>
          <p>
            tap the icons below the room to mix &amp; match wallpapers, beds, windows, photo frames &amp; shelves, side tables, rugs, closets &amp; a sleepy kitty.<br><br>
            drag the <strong>shark</strong> &amp; <strong>bear</strong> anywhere in your room!
          </p>
          <button class="action-btn" id="room-intro-ok">start decorating</button>
        </div>
      </div>

      <div class="studio-canvas-wrap" style="margin: 0 auto;">
        <canvas id="miniroom-canvas" width="490" height="335"></canvas>
      </div>

      <div class="studio-icon-dock" id="room-cycle-bar">
        <button class="icon-dock-btn" data-cycle="wall" title="cycle wall & floor">🎨</button>
        <button class="icon-dock-btn" data-cycle="bed" title="cycle bed">🛏️</button>
        <button class="icon-dock-btn" data-cycle="win" title="cycle window">🪟</button>
        <button class="icon-dock-btn" data-cycle="wallDecor" title="cycle photo frames & shelves">🖼️</button>
        <button class="icon-dock-btn" data-cycle="table" title="cycle nightstand / table">🪴</button>
        <button class="icon-dock-btn" data-cycle="rug" title="cycle rug">🧶</button>
        <button class="icon-dock-btn" data-cycle="corner" title="cycle closet">🚪</button>
        <button class="icon-dock-btn" data-cycle="extra" title="cycle cozy extras (kitty, cushions)">🐈</button>
        <button class="icon-dock-btn" id="rm-randomize" title="randomize room">🎲</button>
        <button class="icon-dock-btn" id="rm-save" title="download room">💾</button>
      </div>
    </div>
  `;

  const introOverlay = document.getElementById("room-intro");
  function closeIntro() { introOverlay.classList.add("hidden"); playChime("open"); }
  document.getElementById("room-intro-close").addEventListener("click", closeIntro);
  document.getElementById("room-intro-ok").addEventListener("click", closeIntro);

  const canvas = document.getElementById("miniroom-canvas");
  const ctx = canvas.getContext("2d");

  const sharkImg = new Image(); sharkImg.src = "assets/sprites/room_shark.png"; sharkImg.onload = drawRoom;
  const bearImg  = new Image(); bearImg.src  = "assets/sprites/room_bear.png";  bearImg.onload  = drawRoom;

  const pets = [
    { img: sharkImg, x: 262, y: 280, size: 76 },
    { img: bearImg,  x: 324, y: 278, size: 72 }
  ];

  document.querySelectorAll("[data-cycle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.cycle;
      const lens = {
        wall: walls.length,
        bed: beds.length,
        win: windows.length,
        wallDecor: wallDecors.length,
        table: tables.length,
        rug: rugs.length,
        corner: corners.length,
        extra: extras.length
      };
      idx[k] = (idx[k] + 1) % lens[k];
      playChime("open");
      drawRoom();
    });
  });

  document.getElementById("rm-randomize").addEventListener("click", () => {
    idx.wall = Math.floor(Math.random() * walls.length);
    idx.bed = Math.floor(Math.random() * beds.length);
    idx.win = Math.floor(Math.random() * windows.length);
    idx.wallDecor = Math.floor(Math.random() * wallDecors.length);
    idx.table = Math.floor(Math.random() * tables.length);
    idx.rug = Math.floor(Math.random() * rugs.length);
    idx.corner = Math.floor(Math.random() * corners.length);
    idx.extra = Math.floor(Math.random() * extras.length);
    playChime("win");
    drawRoom();
  });

  document.getElementById("rm-save").addEventListener("click", () => {
    downloadCanvasAsPng(canvas, data.downloadName || "cozy-mini-room.png");
  });

  function drawCenteredBottom(item) {
    if (!item || !item.src) return;
    const im = loadRoomImg(item.src);
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, Math.round(item.cx - item.w / 2), Math.round(item.bottomY - item.h), item.w, item.h);
    }
  }

  function drawCenteredTop(item) {
    if (!item || !item.src) return;
    const im = loadRoomImg(item.src);
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, Math.round(item.cx - item.w / 2), Math.round(item.topY), item.w, item.h);
    }
  }

  function drawCenteredMid(item) {
    if (!item || !item.src) return;
    const im = loadRoomImg(item.src);
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, Math.round(item.cx - item.w / 2), Math.round(item.cy - item.h / 2), item.w, item.h);
    }
  }

  function drawRoom() {
    const wTheme = walls[idx.wall];
    const bItem  = beds[idx.bed];
    const winItem = windows[idx.win];
    const wdItem = wallDecors[idx.wallDecor];
    const tItem  = tables[idx.table];
    const rItem  = rugs[idx.rug];
    const cItem  = corners[idx.corner];
    const xItem  = extras[idx.extra];

    ctx.clearRect(0, 0, 490, 335);

    ctx.fillStyle = wTheme.wall;
    ctx.fillRect(0, 0, 490, 224);

    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    for (let sx = 14; sx < 490; sx += 28) {
      ctx.fillRect(sx, 14, 9, 198);
    }

    ctx.fillStyle = wTheme.top;
    ctx.fillRect(0, 0, 490, 14);
    ctx.fillStyle = wTheme.trim;
    ctx.fillRect(0, 211, 490, 13);
    ctx.strokeStyle = "rgba(120, 92, 82, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 211); ctx.lineTo(490, 211);
    ctx.moveTo(0, 224); ctx.lineTo(490, 224);
    ctx.stroke();

    ctx.fillStyle = wTheme.floor;
    ctx.fillRect(0, 224, 490, 111);
    ctx.strokeStyle = wTheme.plank;
    ctx.lineWidth = 1.4;
    for (let fy = 246; fy < 335; fy += 22) {
      ctx.beginPath();
      ctx.moveTo(0, fy);
      ctx.lineTo(490, fy);
      ctx.stroke();
    }
    for (let row = 0; row < 5; row++) {
      const y0 = 224 + row * 22;
      const offset = (row % 2) * 44;
      for (let fx = offset; fx < 490; fx += 88) {
        ctx.beginPath();
        ctx.moveTo(fx, y0);
        ctx.lineTo(fx, y0 + 22);
        ctx.stroke();
      }
    }

    drawCenteredTop(winItem);
    drawCenteredTop(wdItem);

    drawCenteredMid(rItem);

    drawCenteredBottom(xItem);
    drawCenteredBottom(tItem);
    drawCenteredBottom(bItem);
    drawCenteredBottom(cItem);

    pets.forEach(p => {
      if (p.img && p.img.complete && p.img.naturalWidth > 0) {
        ctx.drawImage(p.img, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    });
  }

  let dragPet = null;
  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - r.left) / r.width) * 490, y: ((cy - r.top) / r.height) * 335 };
  }
  function onDown(e) {
    const p = getPt(e);
    for (let i = pets.length - 1; i >= 0; i--) {
      if (Math.hypot(p.x - pets[i].x, p.y - pets[i].y) < 42) {
        dragPet = pets[i];
        break;
      }
    }
  }
  function onMove(e) {
    if (!dragPet) return;
    e.preventDefault();
    const p = getPt(e);
    dragPet.x = Math.max(36, Math.min(454, p.x));
    dragPet.y = Math.max(40, Math.min(305, p.y));
    drawRoom();
  }
  function onUp() { dragPet = null; }

  canvas.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  canvas.addEventListener("touchstart", onDown, { passive: false });
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onUp);

  activeCleanup = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    window.removeEventListener("touchmove", onMove);
    window.removeEventListener("touchend", onUp);
  };
  drawRoom();
}

function renderBuildBouquet(data) {
  const wraps = [
    { name: "pastel pink", fill: "#ffb7d5", inner: "#ffe5f0", border: "#b85d82" },
    { name: "lavender",    fill: "#d8bbff", inner: "#f5eeff", border: "#7c659c" },
    { name: "kraft paper", fill: "#e6ccb2", inner: "#f5ebe0", border: "#9c6644" },
    { name: "mint cream",  fill: "#a8e6cf", inner: "#edfcf5", border: "#40916c" }
  ];
  const ribbons = ["#ff70a6", "#ffd166", "#9d4edd", "#52b788"];
  let wrapIdx = 0;
  let ribbonIdx = 0;
  let tagText = data.defaultTag || "for you ♥";
  let flowers = [];

  surpriseBody.innerHTML = `
    <div class="game-stage-shell">
      <div class="game-intro-overlay" id="bq-intro">
        <div class="game-intro-card">
          <button class="game-intro-close" id="bq-intro-close" aria-label="close">✕</button>
          <h3>how to play?</h3>
          <p>
            use the icons below the bouquet to pick wrapping paper, ribbon colors &amp; flowers.<br><br>
            drag any flower around to arrange your bouquet and write a note!
          </p>
          <button class="action-btn" id="bq-intro-ok">arrange flowers</button>
        </div>
      </div>

      <div class="studio-canvas-wrap" style="margin: 0 auto;">
        <canvas id="bouquet-canvas" width="440" height="320"></canvas>
      </div>

      <div class="studio-icon-dock">
        <button class="icon-dock-btn" id="bq-wrap-btn" title="cycle wrapping paper">📄</button>
        <button class="icon-dock-btn" id="bq-ribbon-btn" title="cycle ribbon color">🎀</button>
        <button class="icon-dock-btn" data-add-fl="tulip" title="add pink tulip">🌷</button>
        <button class="icon-dock-btn" data-add-fl="daisy" title="add daisy">🌼</button>
        <button class="icon-dock-btn" data-add-fl="rose" title="add rose">🌹</button>
        <button class="icon-dock-btn" data-add-fl="lavender" title="add lavender">🪻</button>
        <button class="icon-dock-btn" data-add-fl="babysbreath" title="add baby's breath">🤍</button>
        <button class="icon-dock-btn" id="bq-clear" title="clear flowers">🗑️</button>
        <button class="icon-dock-btn" id="bq-save" title="download bouquet">💾</button>
      </div>

      <div class="wordle-input-bar" style="margin-top:8px;">
        <input type="text" id="bq-tag-input" maxlength="22" value="${escapeHtml(tagText)}" placeholder="gift tag..." style="max-width:190px;padding:6px 12px;font-size:0.85rem;" />
      </div>
    </div>
  `;

  const introOverlay = document.getElementById("bq-intro");
  function closeIntro() { introOverlay.classList.add("hidden"); playChime("open"); }
  document.getElementById("bq-intro-close").addEventListener("click", closeIntro);
  document.getElementById("bq-intro-ok").addEventListener("click", closeIntro);

  const canvas = document.getElementById("bouquet-canvas");
  const ctx = canvas.getContext("2d");
  const STROKE = "#8c5e66";

  function seedDefaultBouquet() {
    flowers = [
      { kind: "tulip", x: 185, y: 118 },
      { kind: "rose",  x: 222, y: 102 },
      { kind: "tulip", x: 258, y: 120 },
      { kind: "daisy", x: 172, y: 150 },
      { kind: "daisy", x: 268, y: 148 },
      { kind: "rose",  x: 220, y: 144 },
      { kind: "babysbreath", x: 196, y: 162 },
      { kind: "babysbreath", x: 246, y: 162 }
    ];
  }
  seedDefaultBouquet();

  document.querySelectorAll("[data-add-fl]").forEach(btn => {
    btn.addEventListener("click", () => {
      flowers.push({
        kind: btn.dataset.addFl,
        x: 162 + Math.random() * 116,
        y: 92 + Math.random() * 78
      });
      playChime("open");
      drawBouquet();
    });
  });

  document.getElementById("bq-wrap-btn").addEventListener("click", () => {
    wrapIdx = (wrapIdx + 1) % wraps.length;
    playChime("open");
    drawBouquet();
  });

  document.getElementById("bq-ribbon-btn").addEventListener("click", () => {
    ribbonIdx = (ribbonIdx + 1) % ribbons.length;
    playChime("open");
    drawBouquet();
  });

  document.getElementById("bq-tag-input").addEventListener("input", (e) => {
    tagText = e.target.value || "for you ♥";
    drawBouquet();
  });

  document.getElementById("bq-clear").addEventListener("click", () => { flowers = []; drawBouquet(); });
  document.getElementById("bq-save").addEventListener("click", () => downloadCanvasAsPng(canvas, data.downloadName || "custom-bouquet.png"));

  function drawSingleFlower(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.strokeStyle = STROKE;
    ctx.lineWidth = 1.8;

    if (f.kind === "tulip") {
      ctx.fillStyle = "#ff85b8";
      ctx.beginPath();
      ctx.arc(0, 4, 15, 0, Math.PI, false);
      ctx.lineTo(-15, -10);
      ctx.lineTo(-7, -2);
      ctx.lineTo(0, -13);
      ctx.lineTo(7, -2);
      ctx.lineTo(15, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (f.kind === "daisy") {
      ctx.fillStyle = "#ffffff";
      for (let a = 0; a < 8; a++) {
        ctx.save();
        ctx.rotate((a * Math.PI) / 4);
        ctx.beginPath(); ctx.ellipse(0, -11, 5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#ffe082";
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (f.kind === "rose") {
      ctx.fillStyle = "#ff758f";
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#c9184a";
      ctx.beginPath(); ctx.arc(0, 0, 9, 0.3, Math.PI * 1.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 1.5); ctx.stroke();
    } else if (f.kind === "lavender") {
      ctx.strokeStyle = "#52b788";
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -18); ctx.stroke();
      ctx.fillStyle = "#b583e7";
      [[-5, -12], [5, -10], [-5, -3], [5, -1], [0, -18]].forEach(([bx, by]) => {
        ctx.beginPath(); ctx.ellipse(bx, by, 4.5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      });
    } else if (f.kind === "babysbreath") {
      ctx.fillStyle = "#ffffff";
      [[-8, -6], [8, -4], [0, -10], [-4, 5], [7, 6]].forEach(([bx, by]) => {
        ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawBouquet() {
    const w = wraps[wrapIdx];
    const rib = ribbons[ribbonIdx];
    ctx.clearRect(0, 0, 440, 320);

    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, "#fff8fc");
    bg.addColorStop(1, "#ffe3ef");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 440, 320);

    ctx.fillStyle = w.inner;
    ctx.strokeStyle = w.border;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(125, 126);
    ctx.lineTo(220, 44);
    ctx.lineTo(315, 126);
    ctx.lineTo(220, 298);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#52b788";
    ctx.lineWidth = 3.5;
    flowers.forEach(f => {
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(220, 258);
      ctx.stroke();
    });

    flowers.forEach(drawSingleFlower);

    ctx.fillStyle = w.fill;
    ctx.strokeStyle = w.border;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(132, 160);
    ctx.lineTo(220, 192);
    ctx.lineTo(308, 160);
    ctx.lineTo(220, 298);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(220, 238);
    ctx.fillStyle = rib;
    ctx.strokeStyle = STROKE;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-26, -15); ctx.lineTo(-24, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -15); ctx.lineTo(24, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(274, 250);
    ctx.rotate(0.14);
    ctx.fillStyle = "#fffaf5";
    ctx.strokeStyle = "#ff85b8";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(0, 0, 118, 34, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b8326a";
    ctx.font = "bold 13px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(tagText.toLowerCase(), 59, 21);
    ctx.restore();
  }

  let dragFl = null;
  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - r.left) / r.width) * 440, y: ((cy - r.top) / r.height) * 320 };
  }
  function onDown(e) {
    const p = getPt(e);
    for (let i = flowers.length - 1; i >= 0; i--) {
      if (Math.hypot(p.x - flowers[i].x, p.y - flowers[i].y) < 22) {
        dragFl = flowers[i];
        break;
      }
    }
  }
  function onMove(e) {
    if (!dragFl) return;
    e.preventDefault();
    const p = getPt(e);
    dragFl.x = Math.max(145, Math.min(295, p.x));
    dragFl.y = Math.max(70, Math.min(176, p.y));
    drawBouquet();
  }
  function onUp() { dragFl = null; }

  canvas.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  canvas.addEventListener("touchstart", onDown, { passive: false });
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onUp);

  activeCleanup = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    window.removeEventListener("touchmove", onMove);
    window.removeEventListener("touchend", onUp);
  };
  drawBouquet();
}

function renderSugarCookieDecorator(data) {
  const shapes = [
    { id: "bear",  label: "teddy bear" },
    { id: "shark", label: "cute shark" },
    { id: "heart", label: "big heart" },
    { id: "star",  label: "cozy star" }
  ];
  const icings = [
    { id: "pink",     col: "#ffc2dc" },
    { id: "vanilla",  col: "#fffaf5" },
    { id: "caramel",  col: "#f2cfa5" },
    { id: "blue",     col: "#bde0fe" },
    { id: "lavender", col: "#e2ccff" },
    { id: "none",     col: null }
  ];
  const pipingColors = [
    { name: "white", col: "#ffffff" },
    { name: "pink",  col: "#ff85b8" },
    { name: "choco", col: "#8c584c" }
  ];

  let shapeIdx = 0;
  let icingIdx = 0;
  let pipeColorIdx = 0;
  let activeTool = "sprinkles";
  let toppings = [];
  let pipingStrokes = [];

  surpriseBody.innerHTML = `
    <div class="game-stage-shell">
      <div class="game-intro-overlay" id="ck-intro">
        <div class="game-intro-card">
          <button class="game-intro-close" id="ck-intro-close" aria-label="close">✕</button>
          <h3>sugar cookie bakery</h3>
          <p>
            tap the icons underneath the plate to switch cookie shapes, pastel icing glazes, sprinkles, candy hearts &amp; icing pens.<br><br>
            click or drag across the cookie to decorate!
          </p>
          <button class="action-btn" id="ck-intro-ok">start baking</button>
        </div>
      </div>

      <div class="studio-canvas-wrap" style="margin: 0 auto;">
        <canvas id="cookie-canvas" width="420" height="325"></canvas>
      </div>

      <div class="studio-icon-dock">
        <button class="icon-dock-btn" id="ck-shape-btn" title="switch cookie shape">🐻</button>
        <button class="icon-dock-btn" id="ck-icing-btn" title="switch pastel glaze"><span class="icon-dock-swatch" id="ck-glaze-swatch" style="background:#ffc2dc;"></span></button>
        <button class="icon-dock-btn active" data-ck-tool="sprinkles" title="rainbow sprinkles">✨</button>
        <button class="icon-dock-btn" data-ck-tool="hearts" title="candy hearts">💖</button>
        <button class="icon-dock-btn" data-ck-tool="pearls" title="sugar pearls">🫧</button>
        <button class="icon-dock-btn" data-ck-tool="piping" id="ck-pipe-btn" title="icing piping pen (tap again for colors)">🖊️</button>
        <button class="icon-dock-btn" id="ck-undo" title="undo">↩️</button>
        <button class="icon-dock-btn" id="ck-clear" title="clear toppings">🗑️</button>
        <button class="icon-dock-btn" id="ck-save" title="download cookie">💾</button>
      </div>
    </div>
  `;

  const introOverlay = document.getElementById("ck-intro");
  function closeIntro() { introOverlay.classList.add("hidden"); playChime("open"); }
  document.getElementById("ck-intro-close").addEventListener("click", closeIntro);
  document.getElementById("ck-intro-ok").addEventListener("click", closeIntro);

  const canvas = document.getElementById("cookie-canvas");
  const ctx = canvas.getContext("2d");
  const shapeIcons = ["🐻", "🦈", "💗", "⭐"];

  document.getElementById("ck-shape-btn").addEventListener("click", (e) => {
    shapeIdx = (shapeIdx + 1) % shapes.length;
    e.currentTarget.textContent = shapeIcons[shapeIdx];
    playChime("open");
    drawCookie();
  });

  document.getElementById("ck-icing-btn").addEventListener("click", () => {
    icingIdx = (icingIdx + 1) % icings.length;
    const sw = document.getElementById("ck-glaze-swatch");
    sw.style.background = icings[icingIdx].col || "#e9be8f";
    playChime("open");
    drawCookie();
  });

  document.querySelectorAll("[data-ck-tool]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.ckTool === "piping" && activeTool === "piping") {
        pipeColorIdx = (pipeColorIdx + 1) % pipingColors.length;
      }
      activeTool = btn.dataset.ckTool;
      document.querySelectorAll("[data-ck-tool]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      playChime("open");
    });
  });

  document.getElementById("ck-undo").addEventListener("click", () => {
    if (activeTool === "piping" && pipingStrokes.length > 0) pipingStrokes.pop();
    else if (toppings.length > 0) toppings.splice(-4);
    else if (pipingStrokes.length > 0) pipingStrokes.pop();
    drawCookie();
  });

  document.getElementById("ck-clear").addEventListener("click", () => {
    toppings = [];
    pipingStrokes = [];
    drawCookie();
  });

  document.getElementById("ck-save").addEventListener("click", () => {
    downloadCanvasAsPng(canvas, data.downloadName || "decorated-sugar-cookie.png");
  });

  function traceCookieSilhouette(shapeId, s = 1.0) {
    ctx.beginPath();
    if (shapeId === "heart") {
      ctx.moveTo(0, 82 * s);
      ctx.bezierCurveTo(-118 * s, 12 * s, -96 * s, -96 * s, 0, -34 * s);
      ctx.bezierCurveTo(96 * s, -96 * s, 118 * s, 12 * s, 0, 82 * s);
      ctx.closePath();
    } else if (shapeId === "star") {
      for (let i = 0; i < 10; i++) {
        const r = (i % 2 === 0 ? 100 : 48) * s;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (shapeId === "bear") {
      ctx.arc(-62 * s, -50 * s, 34 * s, 2.202, 5.490, false);
      ctx.bezierCurveTo(-24 * s, -81 * s, 24 * s, -81 * s, 38.14 * s, -74.04 * s);
      ctx.arc(62 * s, -50 * s, 34 * s, -2.349, 0.940, false);
      ctx.bezierCurveTo(98 * s, -6 * s, 100 * s, 8 * s, 99 * s, 20 * s);
      ctx.bezierCurveTo(96 * s, 66 * s, 54 * s, 88 * s, 0, 88 * s);
      ctx.bezierCurveTo(-54 * s, 88 * s, -96 * s, 66 * s, -99 * s, 20 * s);
      ctx.bezierCurveTo(-100 * s, 8 * s, -98 * s, -6 * s, -82.06 * s, -22.51 * s);
      ctx.closePath();
    } else {
      ctx.ellipse(-8 * s, 4 * s, 98 * s, 60 * s, 0, 0, Math.PI * 2);
      ctx.moveTo(-24 * s, -48 * s);
      ctx.lineTo(4 * s, -96 * s);
      ctx.lineTo(26 * s, -48 * s);
      ctx.moveTo(84 * s, 4 * s);
      ctx.lineTo(128 * s, -36 * s);
      ctx.lineTo(114 * s, 4 * s);
      ctx.lineTo(128 * s, 44 * s);
      ctx.closePath();
    }
  }

  function drawCookieDetails(shapeId, hasIcing) {
    ctx.save();
    ctx.translate(210, 165);
    if (shapeId === "bear") {
      ctx.fillStyle = hasIcing ? "#ff9ebb" : "#d49a6a";
      ctx.beginPath(); ctx.arc(-63, -52, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(63, -52, 16, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = "#fff1df";
      ctx.strokeStyle = "#d9a98c";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 32, 40, 31, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#4a2c2a";
      ctx.beginPath(); ctx.ellipse(-36, -5, 6.5, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(36, -5, 6.5, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-38, -8, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(34, -8, 2.4, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = "#5a352b";
      ctx.beginPath();
      ctx.moveTo(-14, 19);
      ctx.bezierCurveTo(-14, 10, 14, 10, 14, 19);
      ctx.bezierCurveTo(14, 25, 5, 32, 0, 32);
      ctx.bezierCurveTo(-5, 32, -14, 25, -14, 19);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath(); ctx.ellipse(-5, 17, 4, 2.2, -0.3, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "#5a352b";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 32); ctx.lineTo(0, 41); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 41); ctx.quadraticCurveTo(-7, 51, -16, 43); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 41); ctx.quadraticCurveTo(7, 51, 16, 43); ctx.stroke();

      ctx.fillStyle = "rgba(255, 112, 150, 0.4)";
      ctx.beginPath(); ctx.ellipse(-62, 17, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(62, 17, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else if (shapeId === "shark") {
      ctx.fillStyle = "#3d405b";
      ctx.beginPath(); ctx.arc(-62, -6, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-64, -8, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255, 133, 184, 0.5)";
      ctx.beginPath(); ctx.ellipse(-46, 8, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCookie() {
    ctx.clearRect(0, 0, 420, 325);

    const bg = ctx.createLinearGradient(0, 0, 0, 325);
    bg.addColorStop(0, "#fff8fc");
    bg.addColorStop(1, "#ffe3ef");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 420, 325);

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#ffc2dc";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(210, 165, 174, 134, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#ffe3ef";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(210, 165, 158, 120, 0, 0, Math.PI * 2); ctx.stroke();

    const shapeId = shapes[shapeIdx].id;
    const icingCol = icings[icingIdx].col;

    ctx.save();
    ctx.translate(210, 165);

    traceCookieSilhouette(shapeId, 1.0);
    ctx.fillStyle = "#e9be8f";
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = "#b5835a";
    ctx.stroke();

    if (icingCol) {
      ctx.save();
      traceCookieSilhouette(shapeId, 1.0);
      ctx.clip();

      ctx.fillStyle = icingCol;
      ctx.fillRect(-160, -140, 320, 280);

      traceCookieSilhouette(shapeId, 1.0);
      ctx.lineWidth = 15;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = "#e9be8f";
      ctx.stroke();

      traceCookieSilhouette(shapeId, 1.0);
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = "#b5835a";
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();

    drawCookieDetails(shapeId, Boolean(icingCol));

    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    pipingStrokes.forEach(stroke => {
      if (stroke.pts.length < 2) return;
      ctx.strokeStyle = stroke.col;
      ctx.beginPath();
      ctx.moveTo(stroke.pts[0].x, stroke.pts[0].y);
      for (let i = 1; i < stroke.pts.length; i++) ctx.lineTo(stroke.pts[i].x, stroke.pts[i].y);
      ctx.stroke();
    });

    toppings.forEach(t => {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.angle);
      if (t.kind === "sprinkles") {
        ctx.fillStyle = t.col;
        ctx.beginPath(); ctx.roundRect(-5.5, -2.2, 11, 4.4, 2.2); ctx.fill();
      } else if (t.kind === "hearts") {
        ctx.fillStyle = t.col;
        ctx.font = "bold 14px Fredoka, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("♥", 0, 5);
      } else if (t.kind === "pearls") {
        ctx.fillStyle = "#fffaf5";
        ctx.strokeStyle = "#e0a9bd";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });
  }

  let isDrawing = false;
  let lastStamp = 0;
  const sprinkleCols = ["#ff70a6", "#ffd166", "#8ecae6", "#95d5b2", "#cbb2fe", "#ff9ebb"];

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - r.left) / r.width) * 420, y: ((cy - r.top) / r.height) * 325 };
  }

  function applyToolAt(p, force = false) {
    if (activeTool === "piping") {
      if (pipingStrokes.length > 0) {
        pipingStrokes[pipingStrokes.length - 1].pts.push(p);
        drawCookie();
      }
      return;
    }
    const now = Date.now();
    if (!force && now - lastStamp < 60) return;
    lastStamp = now;
    toppings.push({
      kind: activeTool,
      x: p.x + (Math.random() - 0.5) * 8,
      y: p.y + (Math.random() - 0.5) * 8,
      col: sprinkleCols[Math.floor(Math.random() * sprinkleCols.length)],
      angle: (Math.random() - 0.5) * Math.PI
    });
    drawCookie();
  }

  canvas.addEventListener("mousedown", (e) => {
    isDrawing = true;
    const p = getPt(e);
    if (activeTool === "piping") pipingStrokes.push({ col: pipingColors[pipeColorIdx].col, pts: [p] });
    applyToolAt(p, true);
  });
  window.addEventListener("mousemove", (e) => {
    if (!isDrawing) return;
    applyToolAt(getPt(e), false);
  });
  window.addEventListener("mouseup", () => { isDrawing = false; });

  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    isDrawing = true;
    const p = getPt(e);
    if (activeTool === "piping") pipingStrokes.push({ col: pipingColors[pipeColorIdx].col, pts: [p] });
    applyToolAt(p, true);
  }, { passive: false });
  window.addEventListener("touchmove", (e) => {
    if (!isDrawing) return;
    applyToolAt(getPt(e), false);
  }, { passive: false });
  window.addEventListener("touchend", () => { isDrawing = false; });

  drawCookie();
}

(function initPhoneScroll() {
  const vp = document.getElementById("stage-viewport");
  const hint = document.getElementById("swipe-hint");
  const thumb = document.getElementById("scroll-progress-thumb");
  if (!vp) return;
  function update() {
    const max = vp.scrollWidth - vp.clientWidth;
    if (max > 4 && thumb) {
      const pct = Math.min(100, (vp.clientWidth / vp.scrollWidth) * 100);
      thumb.style.width = pct + "%";
      thumb.style.left = (vp.scrollLeft / max) * (100 - pct) + "%";
    }
  }
  vp.addEventListener("scroll", () => { update(); if (hint) hint.classList.add("gone"); }, { passive: true });
  window.addEventListener("resize", update);
  setTimeout(() => hint && hint.classList.add("gone"), 9000);
  window.addEventListener("load", () => {
    update();
    const t = document.querySelector(".door-hotspot.today");
    if (t && isScrollLayout()) {
      const r = t.getBoundingClientRect(), v = vp.getBoundingClientRect();
      vp.scrollLeft += (r.left + r.width / 2) - (v.left + v.width / 2);
    }
    setTimeout(() => hint && hint.classList.remove("gone"), 120);
  });
})();
