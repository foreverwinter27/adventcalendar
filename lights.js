function renderLightsGame(data) {
  const W = 390, H = 300;
  const levels = [7, 9, 12];
  let level = 0, nodes = [], edges = [], moves = 0, solved = false, drag = null, tick = 0, raf;

  surpriseBody.innerHTML = `
    <div class="lt-shell">
      <div class="lt-bar"><span id="lt-level">level 1 of 3</span><span id="lt-tangles" class="lt-count">tangles: 0</span></div>
      <canvas id="lt-canvas" width="${W}" height="${H}"></canvas>
      <p class="game-status" id="lt-status"></p>
      <div style="text-align:center;"><button class="action-btn secondary" id="lt-shuffle">new tangle</button> <button class="action-btn" id="lt-next" style="display:none;">next level</button></div>
    </div>`;
  const cv = document.getElementById("lt-canvas"), ctx = cv.getContext("2d");
  const statusEl = document.getElementById("lt-status");
  const nextBtn = document.getElementById("lt-next");
  const cols = ["#ff8fb4", "#ffe08a", "#8fe3c4", "#c4a8ff", "#ffa66a", "#8fd0ff"];

  function cross(a, b, c, d) {
    const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  }
  function crossingEdges() {
    const bad = new Set();
    for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
      const [a, b] = edges[i], [c, d] = edges[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (cross(nodes[a], nodes[b], nodes[c], nodes[d])) { bad.add(i); bad.add(j); }
    }
    return bad;
  }
  function build() {
    const n = levels[level];
    for (let tries = 0; tries < 200; tries++) {
      const pts = [];
      while (pts.length < n) {
        const p = { x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 80) };
        if (pts.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 62)) pts.push(p);
        if (Math.random() < 0.002) pts.length = 0;
      }
      const pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) * (0.8 + Math.random() * 0.5)]);
      pairs.sort((a, b) => a[2] - b[2]);
      const es = [];
      const want = Math.round(n * 1.45);
      for (const [i, j] of pairs) {
        if (es.length >= want) break;
        if (es.every(([a, b]) => a === i || a === j || b === i || b === j || !cross(pts[i], pts[j], pts[a], pts[b]))) es.push([i, j]);
      }
      const order = [...Array(n).keys()].sort(() => Math.random() - 0.5);
      nodes = order.map((_, k) => {
        const ang = (k / n) * Math.PI * 2 - Math.PI / 2;
        return { x: W / 2 + Math.cos(ang) * 118, y: H / 2 + Math.sin(ang) * 100, c: cols[k % cols.length] };
      });
      edges = es;
      if (crossingEdges().size >= 4) break;
    }
    solved = false; moves = 0;
    nextBtn.style.display = "none";
    document.getElementById("lt-level").textContent = `level ${level + 1} of ${levels.length}`;
    statusEl.textContent = "";
  }
  build();

  function pt(e) {
    const r = cv.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: ((t.clientX - r.left) / r.width) * W, y: ((t.clientY - r.top) / r.height) * H };
  }
  function down(e) {
    if (solved) return;
    const p = pt(e);
    let best = -1, bd = 26;
    nodes.forEach((n, i) => { const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) { drag = best; e.preventDefault(); }
  }
  function move(e) {
    if (drag === null) return;
    e.preventDefault();
    const p = pt(e);
    nodes[drag].x = Math.max(18, Math.min(W - 18, p.x));
    nodes[drag].y = Math.max(18, Math.min(H - 18, p.y));
  }
  function up() {
    if (drag === null) return;
    drag = null; moves++;
    if (crossingEdges().size === 0) win();
  }
  function win() {
    solved = true;
    playChime("win");
    if (level < levels.length - 1) {
      statusEl.textContent = "untangled! the lights are on :)";
      nextBtn.style.display = "inline-block";
    } else {
      statusEl.textContent = data.winMessage;
      celebrate();
    }
  }
  cv.addEventListener("mousedown", down); window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
  cv.addEventListener("touchstart", down, { passive: false }); window.addEventListener("touchmove", move, { passive: false }); window.addEventListener("touchend", up);
  document.getElementById("lt-shuffle").addEventListener("click", () => { if (solved && level === levels.length - 1) level = 0; build(); playChime("open"); });
  nextBtn.addEventListener("click", () => { level++; build(); playChime("open"); });

  const flakes = Array.from({ length: 34 }, (_, i) => ({ x: (i * 71) % W, y: (i * 43) % H, r: 1 + (i % 3) * 0.6, v: 0.2 + (i % 4) * 0.1, p: i }));
  function bulb(n, lit, pulse, held, i) {
    const x = n.x, y = n.y, sc = held ? 1.14 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    if (lit) {
      const h = ctx.createRadialGradient(0, 2, 3, 0, 2, 38);
      h.addColorStop(0, n.c + "e6"); h.addColorStop(0.45, n.c + "55"); h.addColorStop(1, n.c + "00");
      ctx.globalAlpha = pulse; ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 2, 38, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#e8d49c"; ctx.beginPath(); ctx.roundRect(-6.5, -19, 13, 9, 3); ctx.fill();
    ctx.fillStyle = "#cdb676"; ctx.fillRect(-6.5, -16.5, 13, 1.6); ctx.fillRect(-6.5, -13.5, 13, 1.6);
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.bezierCurveTo(-17, -8, -16, 9, 0, 16);
    ctx.bezierCurveTo(16, 9, 17, -8, 6, -10);
    ctx.closePath();
    const bg = ctx.createLinearGradient(-12, -10, 12, 16);
    if (lit) { bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.25, n.c); bg.addColorStop(1, n.c); }
    else { bg.addColorStop(0, n.c + "99"); bg.addColorStop(1, n.c + "66"); }
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = lit ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.45)"; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath(); ctx.ellipse(-6, -2, 2.6, 5.2, 0.35, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function loop() {
    tick++;
    const bad = crossingEdges();
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#2f2860"); g.addColorStop(0.6, "#5a4384"); g.addColorStop(1, "#8a5f95");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const mg = ctx.createRadialGradient(334, 46, 4, 334, 46, 70);
    mg.addColorStop(0, "rgba(255,246,214,.55)"); mg.addColorStop(1, "rgba(255,246,214,0)");
    ctx.fillStyle = mg; ctx.fillRect(250, 0, 140, 130);
    ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(334, 46, 13, 0, 6.3); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 262); ctx.quadraticCurveTo(110, 236, 220, 262); ctx.quadraticCurveTo(310, 282, W, 250); ctx.lineTo(W, H); ctx.fill();
    for (let i = 0; i < 26; i++) {
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(tick * 0.03 + i));
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc((i * 97) % W, (i * 53) % 190, 1.1 + (i % 3) * 0.4, 0, 6.3); ctx.fill();
    }
    ctx.globalAlpha = 0.85; ctx.fillStyle = "#fff";
    flakes.forEach(f => { f.y += f.v; if (f.y > H + 3) f.y = -3; ctx.beginPath(); ctx.arc(f.x + Math.sin(tick * 0.02 + f.p) * 4, f.y, f.r, 0, 6.3); ctx.fill(); });
    ctx.globalAlpha = 1;

    const badNodes = new Set();
    edges.forEach(([a, b], i) => { if (bad.has(i)) { badNodes.add(a); badNodes.add(b); } });
    edges.forEach(([a, b], i) => {
      const A = nodes[a], B = nodes[b], isBad = bad.has(i);
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(20,10,40,.28)"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(A.x + 1, A.y + 3); ctx.lineTo(B.x + 1, B.y + 3); ctx.stroke();
      ctx.strokeStyle = isBad ? "#ff6f95" : "#8fd6b0"; ctx.lineWidth = 3.6;
      if (isBad) { ctx.shadowColor = "#ff6f95"; ctx.shadowBlur = 10; }
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = isBad ? "rgba(255,214,226,.7)" : "rgba(235,255,245,.65)"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(A.x, A.y - 1); ctx.lineTo(B.x, B.y - 1); ctx.stroke();
    });
    document.getElementById("lt-tangles").textContent = solved ? "all clear!" : `tangles: ${bad.size ? Math.ceil(bad.size / 2) : 0}`;
    nodes.forEach((n, i) => {
      const lit = solved || !badNodes.has(i);
      const pulse = solved ? 0.75 + 0.25 * Math.sin(tick * 0.15 + i) : 0.9;
      bulb(n, lit, pulse, drag === i, i);
    });
    raf = requestAnimationFrame(loop);
  }
  loop();
  activeCleanup = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up);
    window.removeEventListener("touchmove", move); window.removeEventListener("touchend", up);
  };
}
