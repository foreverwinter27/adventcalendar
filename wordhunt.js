let _whWords = null, _whPrefixes = null;
const WH_FESTIVE = ["snow","tree","gift","star","bell","elf","joy","cozy","cocoa","candy","santa","holly","jolly","merry","angel","frost","cane","carol","cheer","ribbon","mitten","sleigh","wreath","tinsel","snowy","glow","nice","sled","hug","love","toys","xmas","noel","fire","warm","pie","mint","deer"];
const WH_BLOCK = ["ass","damn","hell","sex","sexy","porn","piss","crap","slut","tit","tits","fag","nazi","rape","hoe","dick","cock","boob","butt","anal","fart","poop","pee","damns","asses","bitch","shit","fuck"];
function whLoadDict() {
  if (_whWords) return;
  _whWords = new Set((window.WORDLIST_STR || "").split(" "));
  WH_FESTIVE.forEach(w => _whWords.add(w));
  WH_BLOCK.forEach(w => _whWords.delete(w));
  _whPrefixes = new Set();
  _whWords.forEach(w => { for (let i = 1; i <= w.length; i++) _whPrefixes.add(w.slice(0, i)); });
}
const WH_POINTS = { 3: 100, 4: 400, 5: 800, 6: 1400, 7: 1800 };
function whScore(len) { return len >= 8 ? 2200 : (WH_POINTS[len] || 0); }

function whPlant(g, word) {
  const letters = word.toUpperCase().split("");
  function dfs(i, k, used) {
    if (g[i] && g[i] !== letters[k]) return null;
    const here = [...used, i];
    if (k === letters.length - 1) return here;
    const r = Math.floor(i / 5), c = i % 5;
    const dirs = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) dirs.push([dr, dc]);
    dirs.sort(() => Math.random() - 0.5);
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr > 4 || nc > 4) continue;
      const ni = nr * 5 + nc;
      if (here.includes(ni)) continue;
      const out = dfs(ni, k + 1, here);
      if (out) return out;
    }
    return null;
  }
  const starts = [...Array(25).keys()].sort(() => Math.random() - 0.5);
  for (const st of starts) {
    const path = dfs(st, 0, []);
    if (path && path.every((idx, k) => !g[idx] || g[idx] === letters[k])) { path.forEach((idx, k) => { g[idx] = letters[k]; }); return true; }
  }
  return false;
}
let _whPlanted = [];
function whMakeBoard() {
  const pool = "EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSSUUUUDDDDGGGBBCCMMPPFFHHVWYKJ";
  const bank = WH_FESTIVE.filter(w => w.length >= 4 && w.length <= 7);
  for (let attempt = 0; attempt < 80; attempt++) {
    const g = new Array(25).fill("");
    const picks = [...bank].sort(() => Math.random() - 0.5).slice(0, 3);
    const planted = picks.filter(w => whPlant(g, w));
    for (let i = 0; i < 25; i++) if (!g[i]) g[i] = pool[Math.floor(Math.random() * pool.length)];
    const vowels = g.filter(c => "AEIOU".includes(c)).length;
    if (vowels < 6 || vowels > 11) continue;
    const found = whSolve(g);
    if (found.size >= 70) { _whPlanted = planted; return g; }
  }
  _whPlanted = [];
  return "SNOWTREEGIFTBELLCOCOAHOLLY".slice(0, 25).split("");
}
function whSolve(g) {
  const found = new Set();
  const used = new Array(25).fill(false);
  function dfs(i, str) {
    str += g[i].toLowerCase();
    if (!_whPrefixes.has(str)) return;
    if (str.length >= 3 && _whWords.has(str)) found.add(str);
    used[i] = true;
    const r = Math.floor(i / 5), c = i % 5;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr > 4 || nc > 4) continue;
      const ni = nr * 5 + nc;
      if (!used[ni]) dfs(ni, str);
    }
    used[i] = false;
  }
  for (let i = 0; i < 25; i++) dfs(i, "");
  return found;
}

function renderWordHunt(data) {
  whLoadDict();
  const total = data.seconds || 80;
  let board = [], possible = new Set();
  let timeLeft = total, timerId = null, playing = false;
  let found = [];
  let score = 0;
  let path = [];
  let dragging = false;

  surpriseBody.innerHTML = `
    <div class="wh-shell">
      <div class="wh-topbar">
        <div class="wh-pill"><span class="wh-label">time</span><b id="wh-time">1:20</b></div>
        <div class="wh-pill wh-pill-score"><span class="wh-label">score</span><b id="wh-score">0</b></div>
      </div>
      <div class="wh-wordbar" id="wh-wordbar"><span id="wh-current">&nbsp;</span></div>
      <div class="wh-board-wrap" id="wh-board-wrap">
        <div class="wh-lights"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="wh-board" id="wh-board"></div>
        <svg class="wh-trail" id="wh-trail" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <div class="wh-overlay" id="wh-overlay">
          <div class="wh-card">
            <div class="wh-card-title">word hunt</div>
            <p>you know how to play this let's be real</p>
            <button class="action-btn" id="wh-start">play</button>
          </div>
        </div>
      </div>
      <div class="wh-found" id="wh-found"></div>
    </div>`;

  const boardEl = document.getElementById("wh-board");
  const trailEl = document.getElementById("wh-trail");
  const wrapEl = document.getElementById("wh-board-wrap");
  const overlay = document.getElementById("wh-overlay");
  const timeEl = document.getElementById("wh-time");
  const scoreEl = document.getElementById("wh-score");
  const curEl = document.getElementById("wh-current");
  const wordbar = document.getElementById("wh-wordbar");
  const foundEl = document.getElementById("wh-found");

  function fmt(t) { return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; }

  function buildTiles(hidden) {
    boardEl.innerHTML = "";
    board.forEach((ch, i) => {
      const t = document.createElement("div");
      t.className = "wh-tile";
      t.dataset.i = i;
      t.innerHTML = `<span>${hidden ? "" : (ch === "Q" ? "Qu" : ch)}</span>`;
      boardEl.appendChild(t);
    });
  }
  board = whMakeBoard();
  buildTiles(true);

  function tileCenter(i) {
    return { x: (i % 5) * 20 + 10, y: Math.floor(i / 5) * 20 + 10 };
  }
  function drawTrail(state) {
    const col = state === "good" ? "#5ed17f" : state === "dupe" ? "#ffd23f" : "#ffffff";
    if (path.length < 1) { trailEl.innerHTML = ""; return; }
    const pts = path.map(i => { const c = tileCenter(i); return `${c.x},${c.y}`; }).join(" ");
    trailEl.innerHTML = `<polyline points="${pts}" fill="none" stroke="${col}" stroke-opacity=".62" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function currentWord() { return path.map(i => board[i]).join("").toLowerCase(); }
  function state() {
    const w = currentWord();
    if (w.length < 3) return "none";
    if (found.some(f => f.word === w)) return "dupe";
    return _whWords.has(w) ? "good" : "none";
  }
  function paint() {
    const st = state();
    boardEl.querySelectorAll(".wh-tile").forEach(t => {
      t.classList.remove("sel", "good", "dupe");
    });
    path.forEach(i => boardEl.children[i].classList.add("sel", st === "good" ? "good" : st === "dupe" ? "dupe" : "x"));
    drawTrail(st);
    const w = currentWord();
    curEl.innerHTML = w ? w.toUpperCase() : "&nbsp;";
    wordbar.className = "wh-wordbar " + (w ? (st === "good" ? "good" : st === "dupe" ? "dupe" : "on") : "");
  }
  function pointerToTile(e) {
    const r = boardEl.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || y < 0 || x > 1 || y > 1) return -1;
    const c = Math.floor(x * 5), rr = Math.floor(y * 5);
    const fx = x * 5 - c, fy = y * 5 - rr;
    if (Math.hypot(fx - 0.5, fy - 0.5) > 0.42) return -1;
    return rr * 5 + c;
  }
  function addTile(i) {
    if (i < 0) return;
    if (path.length === 0) { path.push(i); playBubblePopSound && 0; paint(); return; }
    const last = path[path.length - 1];
    if (i === last) return;
    if (path.length > 1 && i === path[path.length - 2]) { path.pop(); paint(); return; }
    if (path.includes(i)) return;
    const dr = Math.abs(Math.floor(i / 5) - Math.floor(last / 5)), dc = Math.abs((i % 5) - (last % 5));
    if (dr > 1 || dc > 1) return;
    path.push(i); paint();
  }
  function finishWord() {
    const st = state();
    const w = currentWord();
    if (st === "good") {
      const pts = whScore(w.length);
      found.push({ word: w, pts });
      score += pts;
      scoreEl.textContent = score;
      playChime("open");
      const chip = document.createElement("span");
      chip.className = "wh-chip pop";
      chip.innerHTML = `${w} <em>+${pts}</em>`;
      foundEl.appendChild(chip);
      setTimeout(() => chip.classList.add("fade"), 700);
      setTimeout(() => chip.remove(), 1200);
      wordbar.className = "wh-wordbar good";
      curEl.innerHTML = `${w.toUpperCase()} <em>+${pts}</em>`;
    } else if (w.length >= 3 && st !== "dupe") {
      playChime("locked");
    }
    path = [];
    boardEl.querySelectorAll(".wh-tile").forEach(t => t.classList.remove("sel", "good", "dupe", "x"));
    trailEl.innerHTML = "";
    setTimeout(() => { if (!path.length) { curEl.innerHTML = "&nbsp;"; wordbar.className = "wh-wordbar"; } }, 700);
  }

  function down(e) {
    if (!playing) return;
    e.preventDefault();
    dragging = true;
    try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
    addTile(pointerToTile(e));
  }
  function move(e) { if (dragging && playing) { e.preventDefault(); addTile(pointerToTile(e)); } }
  function up() { if (dragging) { dragging = false; finishWord(); } }
  boardEl.addEventListener("pointerdown", down);
  boardEl.addEventListener("pointermove", move);
  boardEl.addEventListener("pointerup", up);
  boardEl.addEventListener("pointercancel", up);

  function endGame() {
    playing = false; dragging = false; path = [];
    clearInterval(timerId);
    trailEl.innerHTML = "";
    playChime("win"); celebrate();
    const sorted = [...found].sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
    const longest = sorted[0] ? sorted[0].word : "-";
    const missed = _whPlanted.filter(w => !found.some(f => f.word === w));
    overlay.classList.remove("hidden");
    overlay.innerHTML = `
      <div class="wh-card wh-results">
        <div class="wh-card-title">time's up!</div>
        <div class="wh-big-score">${score}</div>
        <div class="wh-stats"><span><b>${found.length}</b> words</span><span>longest: <b>${longest}</b></span></div>
        <div class="wh-result-list">${sorted.length ? sorted.map(f => `<span class="wh-chip">${f.word} <em>+${f.pts}</em></span>`).join("") : "<i>no words this time</i>"}</div>
        ${missed.length ? `<div class="wh-missed">you might've missed: ${missed.join(", ")}</div>` : ""}
        <button class="action-btn" id="wh-again">play again</button>
      </div>`;
    document.getElementById("wh-again").addEventListener("click", () => newGame());
  }

  function startCountdown() {
    overlay.innerHTML = `<div class="wh-count" id="wh-count">3</div>`;
    let n = 3;
    const iv = setInterval(() => {
      n--;
      const el = document.getElementById("wh-count");
      if (!el) { clearInterval(iv); return; }
      if (n > 0) { el.textContent = n; el.classList.remove("beat"); void el.offsetWidth; el.classList.add("beat"); playChime("open"); }
      else { clearInterval(iv); overlay.classList.add("hidden"); beginPlay(); }
    }, 800);
    playChime("open");
  }
  function beginPlay() {
    buildTiles(false);
    playing = true;
    timeLeft = total;
    timeEl.textContent = fmt(timeLeft);
    timerId = setInterval(() => {
      timeLeft--;
      timeEl.textContent = fmt(Math.max(0, timeLeft));
      wrapEl.classList.toggle("urgent", timeLeft <= 10);
      if (timeLeft <= 0) endGame();
    }, 1000);
  }
  function newGame() {
    clearInterval(timerId);
    found = []; score = 0; path = [];
    scoreEl.textContent = 0; foundEl.innerHTML = "";
    wrapEl.classList.remove("urgent");
    board = whMakeBoard(); possible = whSolve(board);
    buildTiles(true);
    overlay.classList.remove("hidden");
    startCountdown();
  }
  possible = whSolve(board);
  document.getElementById("wh-start").addEventListener("click", () => { overlay.classList.remove("hidden"); startCountdown(); });

  activeCleanup = () => { clearInterval(timerId); playing = false; };
}
