const AN_SEEDS = ["winter","sleigh","carols","mitten","tinsel","cookie","wreath","candle","ribbon","season","garden","planet","spirit","finger","pillow","kitten","button","dinner","orange","monkey","butter","pickle","rocket","marble","castle","forest","flower","silver","bridge","summer","pencil","guitar","sunset","magnet"];

function anCounts(w) { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; return m; }
function anSolve(letters) {
  const have = anCounts(letters.join(""));
  const out = new Set();
  _whWords.forEach(w => {
    if (w.length < 3 || w.length > 6) return;
    const need = anCounts(w);
    for (const k in need) if ((have[k] || 0) < need[k]) return;
    out.add(w);
  });
  return out;
}
function anPick() {
  whLoadDict();
  const seeds = AN_SEEDS.filter(w => _whWords.has(w)).sort(() => Math.random() - 0.5);
  for (const s of seeds) {
    const sol = anSolve(s.split(""));
    if (sol.size >= 14) return { seed: s, solutions: sol };
  }
  const s = "winter"; return { seed: s, solutions: anSolve(s.split("")) };
}
const AN_POINTS = { 3: 100, 4: 400, 5: 800, 6: 1500 };

function renderAnagrams(data) {
  whLoadDict();
  const total = data.seconds || 80;
  let seed = "", solutions = new Set(), tiles = [], cur = [], found = [], score = 0;
  let timeLeft = total, timerId = null, playing = false;

  surpriseBody.innerHTML = `
    <div class="wh-shell an-shell">
      <div class="wh-topbar">
        <div class="wh-pill"><span class="wh-label">time</span><b id="an-time">1:20</b></div>
        <div class="wh-pill"><span class="wh-label">score</span><b id="an-score">0</b></div>
      </div>
      <div class="an-stage" id="an-stage">
        <div class="wh-lights"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="an-slots" id="an-slots"></div>
        <div class="an-word" id="an-word"></div>
        <div class="an-tiles" id="an-tiles"></div>
        <div class="an-actions">
          <button class="an-btn" id="an-shuffle" title="shuffle">⟳</button>
          <button class="an-btn an-enter" id="an-enter">enter</button>
          <button class="an-btn" id="an-del" title="delete">⌫</button>
        </div>
        <div class="wh-overlay" id="an-overlay">
          <div class="wh-card">
            <div class="wh-card-title">anagrams</div>
            <p>use the six letters to make as many words as you can. tap letters, then press enter. you can also use your keyboard. find the six-letter word for extra points!</p>
            <button class="action-btn" id="an-start">play</button>
          </div>
        </div>
      </div>
      <div class="an-toast" id="an-toast">&nbsp;</div>
    </div>`;

  const $ = id => document.getElementById(id);
  const fmt = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

  function setup() {
    const pick = anPick();
    seed = pick.seed; solutions = pick.solutions;
    let ch = seed.toUpperCase().split("");
    do { ch.sort(() => Math.random() - 0.5); } while (ch.join("").toLowerCase() === seed);
    tiles = ch.map(c => ({ c }));
    cur = []; found = []; score = 0;
    $("an-score").textContent = 0;
    renderAll();
  }
  function renderSlots() {
    const byLen = { 3: [0, 0], 4: [0, 0], 5: [0, 0], 6: [0, 0] };
    solutions.forEach(w => byLen[w.length][1]++);
    found.forEach(f => byLen[f.word.length][0]++);
    $("an-slots").innerHTML = [3, 4, 5, 6].filter(l => byLen[l][1]).map(l =>
      `<span class="an-slot ${byLen[l][0] === byLen[l][1] ? "done" : ""}"><b>${l}</b> letters <em>${byLen[l][0]}/${byLen[l][1]}</em></span>`).join("");
  }
  function renderTiles() {
    $("an-tiles").innerHTML = tiles.map((t, i) =>
      `<button class="an-tile ${cur.includes(i) ? "used" : ""}" data-i="${i}">${t.c}</button>`).join("");
    $("an-tiles").querySelectorAll(".an-tile").forEach(b => b.addEventListener("click", () => pickTile(+b.dataset.i)));
    $("an-word").innerHTML = Array.from({ length: 6 }, (_, k) =>
      `<span class="an-wtile ${cur[k] !== undefined ? "on" : ""}">${cur[k] !== undefined ? tiles[cur[k]].c : ""}</span>`).join("");
    $("an-word").querySelectorAll(".an-wtile.on").forEach((el, k) => el.addEventListener("click", () => { cur = cur.slice(0, k); renderTiles(); }));
  }
  function renderAll() { renderSlots(); renderTiles(); }
  function toast(msg, cls) {
    const t = $("an-toast"); t.className = "an-toast " + (cls || ""); t.innerHTML = msg;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = "an-toast"; t.innerHTML = "&nbsp;"; }, 1100);
  }
  function pickTile(i) { if (!playing || cur.includes(i)) return; cur.push(i); renderTiles(); }
  function del() { if (!playing) return; cur.pop(); renderTiles(); }
  function shuffle() {
    if (!playing) return;
    const ids = tiles.map((_, i) => i).sort(() => Math.random() - 0.5);
    const map = {}; ids.forEach((old, n) => { map[old] = n; });
    tiles = ids.map(i => tiles[i]);
    cur = cur.map(i => map[i]);
    renderTiles();
  }
  function enter() {
    if (!playing || !cur.length) return;
    const w = cur.map(i => tiles[i].c).join("").toLowerCase();
    if (w.length < 3) { toast("too short", "bad"); shake(); return; }
    if (found.some(f => f.word === w)) { toast("already found", "dupe"); cur = []; renderTiles(); return; }
    if (solutions.has(w)) {
      let pts = AN_POINTS[w.length] || 0;
      found.push({ word: w, pts });
      score += pts; $("an-score").textContent = score;
      playChime("open");
      toast(`${w.toUpperCase()} <em>+${pts}</em>${w.length === 6 ? " 🎉" : ""}`, "good");
      cur = []; renderAll();
    } else { playChime("locked"); toast("not a word", "bad"); shake(); }
  }
  function shake() { const el = $("an-word"); el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
  function keyHandler(e) {
    if (!playing) return;
    if (e.key === "Enter") { e.preventDefault(); enter(); }
    else if (e.key === "Backspace") { e.preventDefault(); del(); }
    else if (e.key === " ") { e.preventDefault(); shuffle(); }
    else if (/^[a-z]$/i.test(e.key)) {
      const i = tiles.findIndex((t, k) => t.c === e.key.toUpperCase() && !cur.includes(k));
      if (i >= 0) pickTile(i);
    }
  }
  window.addEventListener("keydown", keyHandler);
  $("an-shuffle").addEventListener("click", shuffle);
  $("an-enter").addEventListener("click", enter);
  $("an-del").addEventListener("click", del);

  function endGame() {
    playing = false; clearInterval(timerId);
    playChime("win"); celebrate();
    const sorted = [...found].sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
    const gotSix = found.some(f => f.word.length === 6);
    const ov = $("an-overlay");
    ov.classList.remove("hidden");
    ov.innerHTML = `
      <div class="wh-card wh-results">
        <div class="wh-card-title">time's up!</div>
        <div class="wh-big-score">${score}</div>
        <div class="wh-stats"><span><b>${found.length}</b> of ${solutions.size} words</span></div>
        <div class="wh-result-list">${sorted.length ? sorted.map(f => `<span class="wh-chip">${f.word} <em>+${f.pts}</em></span>`).join("") : "<i>no words this time</i>"}</div>
        ${gotSix ? "" : `<div class="wh-missed">the six-letter word was <b>${seed}</b></div>`}
        <button class="action-btn" id="an-again">play again</button>
      </div>`;
    $("an-again").addEventListener("click", () => { setup(); countdown(); });
  }
  function countdown() {
    const ov = $("an-overlay");
    ov.classList.remove("hidden");
    ov.innerHTML = `<div class="wh-count" id="an-count">3</div>`;
    let n = 3; playChime("open");
    const iv = setInterval(() => {
      n--;
      const el = $("an-count");
      if (!el) { clearInterval(iv); return; }
      if (n > 0) { el.textContent = n; el.classList.remove("beat"); void el.offsetWidth; el.classList.add("beat"); playChime("open"); }
      else { clearInterval(iv); ov.classList.add("hidden"); begin(); }
    }, 800);
  }
  function begin() {
    playing = true; timeLeft = total;
    $("an-time").textContent = fmt(timeLeft);
    timerId = setInterval(() => {
      timeLeft--; $("an-time").textContent = fmt(Math.max(0, timeLeft));
      $("an-stage").classList.toggle("urgent", timeLeft <= 10);
      if (timeLeft <= 0) endGame();
    }, 1000);
  }
  setup();
  $("an-start").addEventListener("click", countdown);
  activeCleanup = () => { clearInterval(timerId); playing = false; window.removeEventListener("keydown", keyHandler); };
}
