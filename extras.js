
function calendarNow() {
  const override = new URLSearchParams(location.search).get("date");
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) {
    const [y, m, d] = override.split("-").map(Number);
    return { y, m: m - 1, d };
  }
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CALENDAR_CONFIG.timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const get = t => parseInt(parts.find(p => p.type === t).value, 10);
  return { y: get("year"), m: get("month") - 1, d: get("day") };
}

function isDecemberOfCalendar(now) {
  return now.y === CALENDAR_CONFIG.year && now.m === 11;
}

function getTodayDay(openedSet, previewOn) {
  const forced = parseInt(new URLSearchParams(location.search).get("today"), 10);
  if (forced >= 1 && forced <= 24) return forced;
  const now = calendarNow();
  if (isDecemberOfCalendar(now)) return now.d <= 24 ? now.d : 0;
  if (previewOn) {
    for (let d = 1; d <= 24; d++) if (!openedSet.has(d)) return d;
  }
  return 0;
}

function isScrollLayout() {
  return window.matchMedia("(max-width: 820px), (max-height: 520px)").matches;
}

const SVGBITS = {
  heart: (c = "#ff8fb4") => `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 21 C4 14 1 10 1 6.5 C1 3.5 3.4 1.5 6 1.5 C8.6 1.5 10.8 3 12 5 C13.2 3 15.4 1.5 18 1.5 C20.6 1.5 23 3.5 23 6.5 C23 10 20 14 12 21Z" fill="${c}"/><path d="M5 6 Q6 3.8 8.2 4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></svg>`,
  flake: () => `<svg viewBox="0 0 24 24" width="100%" height="100%"><g stroke="#a9d3f3" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M12 2V22M3.3 7L20.7 17M3.3 17L20.7 7"/><path d="M9 3.5L12 6.5L15 3.5M9 20.5L12 17.5L15 20.5"/></g><circle cx="12" cy="12" r="2.6" fill="#fff" stroke="#a9d3f3" stroke-width="1.4"/></svg>`,
  star: (c = "#ffd86b") => `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1.5 L14.6 9 L22.5 9.2 L16.2 14 L18.5 21.8 L12 17.2 L5.5 21.8 L7.8 14 L1.5 9.2 L9.4 9Z" fill="${c}" stroke-linejoin="round"/></svg>`,
  sparkle: (c = "#fff") => `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1 Q12.8 11.2 23 12 Q12.8 12.8 12 23 Q11.2 12.8 1 12 Q11.2 11.2 12 1Z" fill="${c}"/></svg>`,
  holly: () => `<svg viewBox="0 0 80 64" width="100%" height="100%"><path d="M38 34 C22 36 6 28 4 14 C18 8 34 14 40 30Z" fill="#a8c46a"/><path d="M42 34 C58 36 74 28 76 14 C62 8 46 14 40 30Z" fill="#8fb04f"/><path d="M8 16 Q24 20 38 31 M72 16 Q56 20 42 31" fill="none" stroke="#d6e8a6" stroke-width="2" stroke-linecap="round"/><circle cx="34" cy="42" r="8" fill="#f0527f"/><circle cx="48" cy="44" r="8" fill="#e6407a"/><circle cx="41" cy="52" r="8" fill="#ff6b98"/><circle cx="31" cy="39" r="2.4" fill="#fff" opacity=".8"/><circle cx="45" cy="41" r="2.4" fill="#fff" opacity=".8"/><circle cx="38" cy="49" r="2.4" fill="#fff" opacity=".8"/></svg>`,
  cane: () => `<svg viewBox="0 0 48 80" width="100%" height="100%"><path d="M14 76 L14 28 C14 6 42 6 42 28" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M14 76 L14 28 C14 6 42 6 42 28" fill="none" stroke="#ff7fa8" stroke-width="11" stroke-linecap="round" stroke-dasharray="7 9"/><path d="M14 76 L14 28 C14 6 42 6 42 28" fill="none" stroke="#e8e0e6" stroke-width="11" stroke-linecap="round" opacity=".0"/></svg>`,
  bow: (c = "#ff9fc2") => `<svg viewBox="0 0 80 56" width="100%" height="100%"><path d="M40 26 C28 4 4 4 6 22 C8 40 28 36 40 28Z" fill="${c}"/><path d="M40 26 C52 4 76 4 74 22 C72 40 52 36 40 28Z" fill="${c}"/><path d="M38 30 L26 54 L36 50 L40 38Z M42 30 L54 54 L44 50 L40 38Z" fill="${c}" opacity=".85"/><circle cx="40" cy="27" r="7" fill="#ff7aa8"/><path d="M14 14 Q20 10 28 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></svg>`,
  bell: () => `<svg viewBox="0 0 40 48" width="100%" height="100%"><path d="M20 4 C10 4 8 14 8 24 C8 32 4 34 4 38 L36 38 C36 34 32 32 32 24 C32 14 30 4 20 4Z" fill="#ffd86b"/><circle cx="20" cy="42" r="5" fill="#f0b94a"/><path d="M13 12 Q11 20 12 28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`
};

let _lastCelebrate = 0;
function celebrate(kind = "mix") {
  const now = Date.now();
  if (now - _lastCelebrate < 1800) return;
  _lastCelebrate = now;
  const layer = document.createElement("div");
  layer.className = "celebrate-layer";
  const heartCols = ["#ff8fb4", "#ffb3cf", "#f0527f", "#ffc9dc", "#d9b8ff"];
  const count = 52;
  for (let i = 0; i < count; i++) {
    const isHeart = kind === "hearts" || (kind === "mix" && Math.random() < 0.55);
    const el = document.createElement("span");
    el.className = "fall-bit";
    const size = isHeart ? 16 + Math.random() * 20 : 12 + Math.random() * 18;
    el.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
      `animation-duration:${3.4 + Math.random() * 2.8}s;animation-delay:${Math.random() * 1.6}s;` +
      `--dx:${(Math.random() - 0.5) * 140}px;--spin:${(Math.random() - 0.5) * 540}deg;`;
    el.innerHTML = isHeart ? SVGBITS.heart(heartCols[Math.floor(Math.random() * heartCols.length)]) : SVGBITS.flake();
    layer.appendChild(el);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 9000);
}

function cardDecorHTML(day) {
  const put = (svg, css, cls = "") => `<span class="decor-bit ${cls}" style="${css}">${svg}</span>`;
  if (day === 12) {
    return [
      put(SVGBITS.bow(), "top:-6px;left:-8px;width:78px;height:54px;transform:rotate(-14deg);"),
      put(SVGBITS.heart("#ff9fc2"), "top:70px;left:8px;width:22px;height:22px;", "float-a"),
      put(SVGBITS.heart("#ffc9dc"), "top:150px;left:-2px;width:16px;height:16px;", "float-b"),
      put(SVGBITS.heart("#f0527f"), "top:96px;right:12px;width:20px;height:20px;", "float-b"),
      put(SVGBITS.heart("#ffb3cf"), "top:200px;right:6px;width:26px;height:26px;", "float-a"),
      put(SVGBITS.sparkle("#fff"), "top:46px;right:62px;width:20px;height:20px;", "twinkle"),
      put(SVGBITS.sparkle("#ffe08a"), "bottom:92px;left:14px;width:18px;height:18px;", "twinkle t2"),
      put(SVGBITS.heart("#ff8fb4"), "bottom:22px;left:22px;width:24px;height:24px;", "float-b"),
      put(SVGBITS.heart("#ffc9dc"), "bottom:14px;right:60px;width:18px;height:18px;", "float-a"),
      put(SVGBITS.holly(), "bottom:-8px;right:-6px;width:92px;height:74px;transform:rotate(-8deg);"),
      put(SVGBITS.star("#ffe08a"), "bottom:120px;right:16px;width:16px;height:16px;", "twinkle")
    ].join("");
  }
  if (day === 15) {
    return [
      put(SVGBITS.holly(), "top:-10px;left:-8px;width:96px;height:76px;transform:rotate(8deg) scaleX(-1);"),
      put(SVGBITS.cane(), "top:-8px;right:58px;width:30px;height:50px;transform:rotate(10deg);"),
      put(SVGBITS.bow("#a8e2d0"), "top:-4px;right:-8px;width:70px;height:48px;transform:rotate(12deg);"),
      put(SVGBITS.flake(), "top:86px;left:10px;width:22px;height:22px;", "float-a"),
      put(SVGBITS.flake(), "top:170px;right:8px;width:26px;height:26px;", "float-b"),
      put(SVGBITS.heart("#ff9fc2"), "top:128px;left:4px;width:18px;height:18px;", "float-b"),
      put(SVGBITS.heart("#ffc9dc"), "top:110px;right:10px;width:16px;height:16px;", "float-a"),
      put(SVGBITS.sparkle("#fff"), "top:60px;right:96px;width:18px;height:18px;", "twinkle"),
      put(SVGBITS.star("#ffe08a"), "bottom:130px;left:14px;width:16px;height:16px;", "twinkle t2"),
      put(SVGBITS.holly(), "bottom:-10px;right:-8px;width:96px;height:76px;transform:rotate(-10deg);"),
      put(SVGBITS.bell(), "bottom:6px;left:12px;width:28px;height:34px;transform:rotate(-12deg);", "float-b"),
      put(SVGBITS.flake(), "bottom:70px;right:84px;width:20px;height:20px;", "float-a"),
      put(SVGBITS.heart("#ff8fb4"), "bottom:26px;left:60px;width:20px;height:20px;", "float-a")
    ].join("");
  }
  return "";
}

const _catcherStars = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 97 + 23) % 390, y: (i * 53 + 11) % 150, r: 0.8 + (i % 3) * 0.55, p: i * 0.9
}));
const _catcherFlakes = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 61) % 390, y: (i * 37) % 275, r: 1 + (i % 4) * 0.55, v: 0.25 + (i % 5) * 0.12, p: i
}));

function drawCatcherScene(ctx, tick) {
  const sky = ctx.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, "#3a3470");
  sky.addColorStop(0.5, "#7d6aa8");
  sky.addColorStop(0.85, "#f0a9c4");
  sky.addColorStop(1, "#ffd9e6");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 390, 275);

  _catcherStars.forEach(s => {
    ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(tick * 0.03 + s.p));
    ctx.fillStyle = "#fffbe8";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;

  const halo = ctx.createRadialGradient(326, 46, 6, 326, 46, 46);
  halo.addColorStop(0, "rgba(255,250,225,0.8)");
  halo.addColorStop(1, "rgba(255,250,225,0)");
  ctx.fillStyle = halo; ctx.fillRect(270, 0, 120, 100);
  ctx.fillStyle = "#fffbe6";
  ctx.beginPath(); ctx.arc(326, 46, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f3e9c8";
  ctx.beginPath(); ctx.arc(320, 42, 3.2, 0, Math.PI * 2); ctx.arc(332, 52, 2.4, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#b9a9de";
  ctx.beginPath(); ctx.moveTo(0, 190); ctx.quadraticCurveTo(70, 140, 150, 178); ctx.quadraticCurveTo(230, 206, 300, 160); ctx.quadraticCurveTo(350, 138, 390, 170); ctx.lineTo(390, 275); ctx.lineTo(0, 275); ctx.fill();
  ctx.fillStyle = "#e6dcf6";
  ctx.beginPath(); ctx.moveTo(0, 204); ctx.quadraticCurveTo(90, 168, 190, 200); ctx.quadraticCurveTo(290, 226, 390, 188); ctx.lineTo(390, 275); ctx.lineTo(0, 275); ctx.fill();

  ctx.fillStyle = "#ffb3cf"; ctx.fillRect(40, 168, 34, 26);
  ctx.fillStyle = "#ff8fb4"; ctx.beginPath(); ctx.moveTo(35, 169); ctx.lineTo(57, 148); ctx.lineTo(79, 169); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(40, 169); ctx.lineTo(57, 153); ctx.lineTo(74, 169); ctx.quadraticCurveTo(66, 164, 57, 168); ctx.quadraticCurveTo(48, 164, 40, 169); ctx.fill();
  ctx.fillStyle = "rgba(255,226,140,0.35)"; ctx.beginPath(); ctx.arc(57, 183, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe48a"; ctx.fillRect(51, 177, 12, 11);
  ctx.fillStyle = "#c79a5c"; ctx.fillRect(56.5, 177, 1.6, 11); ctx.fillRect(51, 182, 12, 1.6);

  function pine(x, base, h) {
    ctx.fillStyle = "#8fb08a";
    for (let i = 0; i < 3; i++) {
      const w = h * (0.34 - i * 0.07), y = base - h * (0.22 + i * 0.26);
      ctx.beginPath(); ctx.moveTo(x - w, y + h * 0.3); ctx.lineTo(x, y - h * 0.08); ctx.lineTo(x + w, y + h * 0.3); ctx.fill();
    }
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.moveTo(x - h * 0.08, base - h * 0.84); ctx.lineTo(x, base - h * 0.98); ctx.lineTo(x + h * 0.08, base - h * 0.84); ctx.fill();
    ctx.fillStyle = "#a9805e"; ctx.fillRect(x - 2, base - 4, 4, 8);
  }
  pine(104, 204, 42); pine(132, 210, 30); pine(348, 200, 46); pine(372, 208, 32); pine(262, 214, 26);

  const gr = ctx.createLinearGradient(0, 226, 0, 275);
  gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#e9e5fa");
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(0, 236); ctx.quadraticCurveTo(100, 222, 200, 234); ctx.quadraticCurveTo(300, 246, 390, 228); ctx.lineTo(390, 275); ctx.lineTo(0, 275); ctx.fill();
  ctx.fillStyle = "rgba(180,170,225,0.28)";
  [[56, 256, 22], [170, 262, 28], [292, 258, 20], [350, 266, 18]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.ellipse(x, y, r, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  });

  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(98, 34, 195, 10); ctx.quadraticCurveTo(292, 34, 390, 8); ctx.stroke();
  const bulbCols = ["#ff8fb4", "#ffe48a", "#a8e2d0", "#d9b8ff"];
  for (let i = 0; i < 12; i++) {
    const seg = i < 6 ? [0, 8, 98, 34, 195, 10] : [195, 10, 292, 34, 390, 8];
    const u = ((i % 6) + 0.5) / 6, v = 1 - u;
    const x = v * v * seg[0] + 2 * v * u * seg[2] + u * u * seg[4];
    const y = v * v * seg[1] + 2 * v * u * seg[3] + u * u * seg[5];
    const c = bulbCols[i % 4];
    const glow = 0.55 + 0.45 * Math.sin(tick * 0.06 + i);
    ctx.fillStyle = c; ctx.globalAlpha = 0.25 * glow; ctx.beginPath(); ctx.arc(x, y + 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(x, y + 5, 3.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  _catcherFlakes.forEach(f => {
    f.y += f.v; if (f.y > 278) { f.y = -4; }
    const x = f.x + Math.sin(tick * 0.02 + f.p) * 5;
    ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  });
}

function drawCatcherStartBanner(ctx) {
  const w = 300, h = 54, x = 45, y = 92, r = 20;
  ctx.save();
  ctx.shadowColor = "rgba(60,30,70,0.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = "rgba(255,250,253,0.96)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#ffb3cf"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
  ctx.fillStyle = "#b8326a"; ctx.textAlign = "center";
  ctx.font = "700 17px Fredoka, sans-serif";
  ctx.fillText("pick shark or bear", 195, y + 23);
  ctx.fillStyle = "#6b4b5e";
  ctx.font = "600 13px Quicksand, sans-serif";
  ctx.fillText("then press start ♥", 195, y + 42);
}

function drawAquariumExtras(ctx, tick) {
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  const sway = Math.sin(tick * 0.012) * 10;
  ctx.beginPath(); ctx.moveTo(150 + sway, 0); ctx.lineTo(196 + sway, 0); ctx.lineTo(250 + sway * 0.4, 242); ctx.lineTo(176 + sway * 0.4, 242); ctx.fill();
  ctx.beginPath(); ctx.moveTo(380 - sway, 0); ctx.lineTo(414 - sway, 0); ctx.lineTo(452 - sway * 0.4, 242); ctx.lineTo(398 - sway * 0.4, 242); ctx.fill();
  [[60, 40, 0], [430, 70, 2], [250, 30, 4], [380, 150, 1], [96, 140, 3]].forEach(([x, y, p]) => {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(tick * 0.04 + p));
    ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(0, 0, 6, 0); ctx.quadraticCurveTo(0, 0, 0, 6); ctx.quadraticCurveTo(0, 0, -6, 0); ctx.quadraticCurveTo(0, 0, 0, -6); ctx.fill();
    ctx.restore();
  });
}
function drawHeartBubble(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 8, r / 8);
  ctx.fillStyle = "rgba(255, 190, 215, 0.55)"; ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-10, -2, -5, -9, 0, -4); ctx.bezierCurveTo(5, -9, 10, -2, 0, 6); ctx.fill(); ctx.stroke();
  ctx.restore();
}
