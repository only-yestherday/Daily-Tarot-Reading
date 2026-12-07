(() => {
  "use strict";

  const $ = sel => document.querySelector(sel);
  const body = document.body;
  const table = $("#table");
  const hint = $("#hint");
  const panel = $("#reading");
  const startBtn = $("#start-btn");
  const exitBtn = $("#exit-btn");

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rad = deg => deg * Math.PI / 180;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // On a portrait phone the arch is shown turned sideways (landscape), then turned back.
  let rotated = false;
  const vw = () => rotated ? window.innerHeight : window.innerWidth;
  const vh = () => rotated ? window.innerWidth : window.innerHeight;
  const wantsRotation = () => window.innerWidth < window.innerHeight && window.innerWidth <= 600 &&
    window.matchMedia("(pointer: coarse)").matches;
  function setRotated(on) {
    table.classList.add("notrans");
    rotated = on;
    table.classList.toggle("rotated", on);
    void table.offsetWidth;
    table.classList.remove("notrans");
  }

  // Switch between the upright and sideways frames without any visible jump:
  // the stacked deck is re-placed so it looks identical, then the arch animates out of it.
  function swapFrame(on) {
    const w0 = bigW();
    table.classList.add("notrans");
    rotated = on;
    table.classList.toggle("rotated", on);
    order.forEach((c, i) => {
      const o = i * .22;
      place(c, on ? vw() / 2 - o : vw() / 2, on ? vh() / 2 : vh() / 2 - o, w0, on ? -90 : 0);
    });
    void table.offsetWidth;
    table.classList.remove("notrans");
  }
  // Going back upright: put each card at the exact screen spot it occupies now, then let it glide.
  function unrotateInPlace() {
    const g = archGeometry(), W = window.innerWidth;
    const pos = order.map((c, i) => {
      const t = -g.spread + 2 * g.spread * i / (g.N - 1), th = rad(t);
      const lift = c === selected ? g.h * .45 : c === hovered ? g.h * .1 : 0;
      return { c, x: g.cx + g.R * Math.sin(th), y: g.cy - g.R * Math.cos(th), t, lift };
    });
    table.classList.add("notrans");
    rotated = false;
    table.classList.remove("rotated");
    pos.forEach(p => place(p.c, W - p.y, p.x, g.w, p.t + 90, p.lift));
    void table.offsetWidth;
    table.classList.remove("notrans");
  }

  /* ------------------------------------------------------------------
   * True randomness for the cards: the browser's cryptographic random
   * generator, with rejection sampling so every card is equally likely.
   * ------------------------------------------------------------------ */
  function randInt(n) {
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % n;
  }
  function shuffleInPlace(arr) { // Fisher–Yates
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ------------------------------------------------------------------
   * Sky: stars and realistic clouds
   * ------------------------------------------------------------------ */
  function buildStars() {
    const box = $("#stars");
    const count = clamp(Math.round(vw() * vh() / 5500), 90, 280);
    for (let i = 0; i < count; i++) {
      const s = document.createElement("i");
      const big = Math.random() < .08;
      const size = big ? 2.6 + Math.random() * 1.6 : .8 + Math.random() * 1.6;
      if (big) s.className = "big";
      s.style.cssText =
        `left:${Math.random() * 100}%;top:${Math.random() * 100}%;` +
        `width:${size}px;height:${size}px;` +
        `animation-duration:${1.6 + Math.random() * 3.5}s;animation-delay:${-Math.random() * 5}s`;
      box.appendChild(s);
    }
  }

  // Clouds are painted once onto canvases. Each has its own type and a random
  // shape: cumulus (domes ringed by smaller puffs, flat base), stratus (long
  // flat lumpy layers), puffballs (small rounded heaps) and cirrus (thin
  // streaks). Puffs are drawn three times, each smaller and higher than the
  // last (shadow, body, sunlit top), so every bulge shades itself.
  function buildClouds() {
    const box = $("#clouds");
    const specs = [
      { x: -8, y: 5, w: 34, type: "cumulus" }, { x: 56, y: 3, w: 28, type: "cirrus" },
      { x: 24, y: 20, w: 20, type: "puff" }, { x: 70, y: 28, w: 30, type: "stratus" },
      { x: -4, y: 56, w: 32, type: "stratus" }, { x: 58, y: 60, w: 30, type: "cumulus" },
      { x: 30, y: 70, w: 16, type: "puff" }
    ];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rnd = (a, b) => a + Math.random() * (b - a);

    specs.forEach(s => {
      const wpx = Math.max(170, s.w / 100 * vw());
      const hpx = wpx * (s.type === "cirrus" ? .25 : s.type === "stratus" ? .3 : .55);
      const low = s.y / 75; // 0 = high in the blue, 1 = low near the orange horizon
      const mix = (a, b) => Math.round(a + (b - a) * low);
      const shade = [mix(135, 225), mix(125, 125), mix(180, 150)].join(",");
      const body  = [mix(222, 255), mix(214, 170), mix(240, 165)].join(",");
      const light = [255, mix(250, 222), mix(255, 190)].join(",");

      const cv = document.createElement("canvas");
      cv.width = Math.round(wpx * dpr);
      cv.height = Math.round(hpx * dpr);
      cv.className = "cloud";
      cv.style.cssText =
        `left:${s.x}vw;top:${s.y}vh;width:${wpx / vw() * 100}vw;height:${hpx}px;` +
        `animation-duration:${70 + Math.random() * 60}s;animation-delay:${-Math.random() * 60}s`;
      const g = cv.getContext("2d");
      g.scale(dpr, dpr);

      // puff = {x, y, rx, ry}; ellipses let stratus be wide and flat
      const puffs = [];
      const base = hpx * .8;
      // a dome plus smaller puffs around its upper rim, recursively
      const grow = (x, y, r, squash, depth) => {
        puffs.push({ x, y, rx: r, ry: r * squash });
        if (depth === 0) return;
        const kids = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < kids; i++) {
          const a = Math.PI * (1.08 + .84 * (i + rnd(.1, .9)) / kids); // upper arc
          const kr = r * rnd(.38, .66);
          const d = r * rnd(.62, .9);
          const kx = x + Math.cos(a) * d * 1.05, ky = y + Math.sin(a) * d * squash;
          if (kx > kr * .5 && kx < wpx - kr * .5) grow(kx, ky, kr, squash, depth - 1);
        }
      };

      if (s.type === "cumulus") {
        const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const r = wpx * rnd(.1, .2) * (i === 0 ? 1.15 : 1);
          const x = wpx * (.2 + .6 * (i + rnd(.2, .8)) / n);
          grow(x, base - r * rnd(.55, .9), r, rnd(.8, 1), 2);
        }
      } else if (s.type === "puff") {
        const n = 1 + Math.floor(Math.random() * 2);
        for (let i = 0; i < n; i++) {
          const r = wpx * rnd(.14, .22);
          grow(wpx * (.3 + .4 * (i + rnd(.2, .8)) / n), base - r * .8, r, rnd(.75, .95), 2);
        }
      } else if (s.type === "stratus") {
        const n = 7 + Math.floor(Math.random() * 5);
        for (let i = 0; i < n; i++) {
          const t = (i + rnd(.1, .9)) / n;
          const r = wpx * rnd(.07, .15) * (.5 + .5 * Math.sin(t * Math.PI));
          const lump = Math.random() < .35 ? 1 : 0;
          puffs.push({ x: wpx * (.08 + .84 * t), y: base - hpx * rnd(.1, .4), rx: r * 1.5, ry: r * .38 });
          if (lump) grow(wpx * (.08 + .84 * t), base - hpx * rnd(.2, .45), r * .55, .7, 1);
        }
      } else {
        // cirrus: a few thin curved streaks, no shading passes needed
        for (let k = 0; k < 4; k++) {
          const len = wpx * rnd(.4, .85), x0 = rnd(0, wpx - len);
          const y0 = hpx * rnd(.25, .75), bend = hpx * rnd(-.3, .3);
          const steps = 26;
          for (let i = 0; i < steps; i++) {
            const t = i / (steps - 1);
            const fade = Math.sin(t * Math.PI);
            puffs.push({ x: x0 + len * t, y: y0 + bend * Math.sin(t * Math.PI) + t * hpx * .1,
              rx: len * .07 * (.4 + fade), ry: hpx * .035 * (.4 + fade), a: .22 * fade });
          }
        }
      }

      const paint = (col, a, dx, dy, k, soft) => puffs.forEach(p => {
        const rx = p.rx * k, ry = p.ry * k;
        g.save();
        g.translate(p.x + dx, p.y + dy);
        g.scale(1, ry / rx);
        const grad = g.createRadialGradient(0, 0, rx * soft, 0, 0, rx);
        const al = p.a !== undefined ? p.a : a;
        grad.addColorStop(0, `rgba(${col},${al})`);
        grad.addColorStop(.7, `rgba(${col},${al * .75})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = grad;
        g.fillRect(-rx, -rx, rx * 2, rx * 2);
        g.restore();
      });

      if (s.type === "cirrus") {
        paint(body, .3, 0, 0, 1, .1);
      } else {
        const u = wpx * .01;
        // biggest first so small top puffs sit in front
        puffs.sort((p, q) => q.rx - p.rx);
        paint(shade, .8, 0, u * .5, 1.04, .25);
        paint(body, .85, -u * .4, -u * 1.2, .86, .3);
        paint(light, .8, -u * .8, -u * 2.4, .58, .25);

        // cut a flat, soft base so it reads as a floating cloud
        g.globalCompositeOperation = "destination-out";
        const cut = g.createLinearGradient(0, base - hpx * .06, 0, base + hpx * .08);
        cut.addColorStop(0, "rgba(0,0,0,0)");
        cut.addColorStop(1, "rgba(0,0,0,1)");
        g.fillStyle = cut;
        g.fillRect(0, base - hpx * .06, wpx, hpx);
        g.globalCompositeOperation = "source-over";
      }
      box.appendChild(cv);
    });
  }

  /* ------------------------------------------------------------------
   * Cards
   * ------------------------------------------------------------------ */
  const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI",
    "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

  // every card back is a cute witchy magic circle: peach paper, copper linework
  function backArt() {
    const C = "#a4562f", L = "#c8825a", cx = 50, cy = 85;
    const f = v => (+v).toFixed(2);
    const pt = (r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
    const poly = (r, n, off = 0, skip = 1, extra = "") => {
      const pts = [];
      for (let i = 0; i < n; i++) pts.push(pt(r, off + (i * skip * 360) / n).map(f).join(","));
      return `<polygon points="${pts.join(" ")}" fill="none" ${extra}/>`;
    };
    const spark = (x, y, r) =>
      `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${C}" stroke="none"/>`;
    let g = "";
    // frame
    g += `<rect x="3.5" y="3.5" width="93" height="163" rx="6" fill="none" stroke-width="1.2"/>`;
    g += `<rect x="6.5" y="6.5" width="87" height="157" rx="4" fill="none" stroke="${L}" stroke-width=".6"/>`;
    [[13, 13], [87, 13], [13, 157], [87, 157]].forEach(([x, y]) => { g += spark(x, y, 4.5); });
    // rings
    g += `<circle cx="${cx}" cy="${cy}" r="40" fill="none" stroke-width="1.1"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="37" fill="none" stroke="${L}" stroke-width=".5"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="25" fill="none" stroke-width=".9"/>`;
    for (let i = 0; i < 24; i++) {
      const [x1, y1] = pt(37, i * 15), [x2, y2] = pt(40, i * 15);
      g += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width=".5"/>`;
    }
    // star points
    g += poly(37, 8, 0, 3) + poly(37, 12, 0, 5, `stroke="${L}" stroke-width=".5"`);
    g += poly(25, 6, 0, 1) + poly(25, 6, 30, 1);
    for (let i = 0; i < 8; i++) { const [x, y] = pt(32, i * 45 + 22.5); g += spark(f(x), f(y), 2.2); }
    // sun: rays + soft face
    for (let i = 0; i < 12; i++) {
      const [ax, ay] = pt(10.5, i * 30 - 7), [bx, by] = pt(18, i * 30), [dx, dy] = pt(10.5, i * 30 + 7);
      g += `<path d="M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}L${f(dx)} ${f(dy)}z" fill="${L}" stroke-width=".6"/>`;
    }
    g += `<circle cx="${cx}" cy="${cy}" r="10" fill="#efc4a2" stroke-width="1"/>`;
    // crescent moon on the outer ring, with a star
    g += `<circle cx="74" cy="54" r="9.5" fill="#e3ad88" stroke-width=".9"/>`;
    g += `<path d="M77 46.5a8 8 0 1 0 0 15a6.4 6.4 0 1 1 0 -15z" fill="${L}" stroke-width=".9"/>`;
    g += spark(79, 51, 2.6);
    // stars along the top, moon phases along the bottom
    g += spark(36, 16, 2.6) + spark(50, 16, 3.6) + spark(64, 16, 2.6);
    g += `<path d="M37 150.8a3.2 3.2 0 1 1 0 6.4a2.4 2.4 0 1 0 0 -6.4z" fill="${C}" stroke="none"/>`;
    g += `<circle cx="50" cy="154" r="3.2" fill="${C}" stroke="none"/>`;
    g += `<path d="M63 150.8a3.2 3.2 0 1 0 0 6.4a2.4 2.4 0 1 1 0 -6.4z" fill="${C}" stroke="none"/>`;
    // scattered sparkles and a heart
    [[20, 28, 2.4], [80, 128, 2.4], [22, 126, 1.8], [79, 24, 1.6], [18, 60, 1.6], [83, 82, 1.6]]
      .forEach(([x, y, r]) => { g += spark(x, y, r); });
    g += `<path d="M24 38c-2-2.4 -4.6 .4 -2.4 2.6l2.4 2.2l2.4-2.2c2.2-2.2 -.4-5 -2.4-2.6z" fill="${L}" stroke="none"/>`;
    return `<svg viewBox="0 0 100 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
      `stroke="${C}" stroke-linecap="round" stroke-linejoin="round">` +
      `<defs><radialGradient id="bk" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#ebbc98"/><stop offset="1" stop-color="#d9a07a"/></radialGradient></defs>` +
      `<rect width="100" height="170" fill="url(#bk)" stroke="none"/>${g}</svg>`;
  }
  const BACK_ART = backArt();

  // the coffee link is lifted out of the page and re-added below "Start over" with each reading
  const coffeeLink = document.getElementById("coffee");
  // the original stays fixed at the bottom right of the first page; a copy goes in the reading
  const COFFEE_HTML = coffeeLink.outerHTML.replace(' id="coffee"', "");
  const introTitle = document.getElementById("intro-title");

  const cards = DECK.map(c => ({ ...c, reversed: false, el: null }));
  const byId = {};

  // Rider-Waite-Smith scans (steve-p.org/cards/RWSa.html), saved in /images
  const SUIT_CODE = { pentacles: "P", wands: "W", cups: "C", swords: "S" };
  const RANK_CODE = ["0A", "02", "03", "04", "05", "06", "07", "08", "09", "10", "J1", "J2", "QU", "KI"];
  function imageFile(c) {
    const code = c.arcana === "major"
      ? "T-" + String(c.number).padStart(2, "0")
      : SUIT_CODE[c.suit] + "-" + RANK_CODE[c.rank - 1];
    return `images/sm_RWSa-${code}.webp`;
  }

  function frontHTML(c) {
    return `<img class="rws${c.reversed ? " rev" : ""}" src="${imageFile(c)}" alt="${c.name}" draggable="false">`;
  }

  cards.forEach(c => {
    const el = document.createElement("div");
    el.className = "card";
    el.dataset.id = c.id;
    el.innerHTML =
      `<div class="card-inner"><div class="face back">${BACK_ART}</div><div class="face front"></div></div>` +
      `<div class="card-label"></div>`;
    c.el = el;
    byId[c.id] = c;
    table.appendChild(el);
  });

  function place(c, x, y, w, rot = 0, lift = 0) {
    const h = w * 1.7;
    const s = c.el.style;
    s.width = w + "px";
    s.height = h + "px";
    s.fontSize = (w / 10) + "px";
    s.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${rot}deg) translateY(${-lift}px)`;
  }
  const setZ = (c, z) => { c.el.style.zIndex = z; };

  function reveal(c) {
    c.el.querySelector(".front").innerHTML = frontHTML(c);
    c.el.classList.add("flipped");
  }

  function setHint(text) {
    if (!text) { hint.classList.remove("show"); return; }
    hint.textContent = text;
    hint.classList.add("show");
  }

  /* ---------- State ---------- */
  let phase = "intro";      // intro → stack → arch → reading
  let order = [...cards];   // the truly shuffled deck
  let selected = null;
  let hovered = null;
  let drawn = [];           // cards dealt into the reading
  let deckRest = [];        // cards left in the corner deck

  // Every animated flow gets a "generation". Going back to the beginning bumps
  // it, which stops anything that was still mid-animation.
  let gen = 0;
  const ABORT = Symbol("abort");
  const guard = () => { const g = gen; return ms => sleep(ms).then(() => { if (g !== gen) throw ABORT; }); };
  const run = fn => fn().catch(e => { if (e !== ABORT) console.error(e); });

  /* ---------- Stack in the center ---------- */
  const bigW = () => Math.min(vw() * .38, vh() * .34, 230);

  function layoutStack(list) {
    list.forEach(c => c.el.classList.add("in-deck"));
    const w = bigW();
    list.forEach((c, i) => { place(c, vw() / 2, vh() / 2 - i * .22, w, 0); setZ(c, i); });
  }

  // The visible shuffle (cuts and riffles). The real randomness happens
  // afterwards with shuffleInPlace, so this is pure theatre.
  async function shuffleShow(ms, w) {
    table.classList.add("fast");
    try {
      let vis = [...cards];
      const cw = bigW(), cx = vw() / 2, cy = vh() / 2;
      const restack = () => vis.forEach((c, i) => { place(c, cx, cy - i * .22, cw, 0); setZ(c, i); });
      const end = performance.now() + ms;
      let k = 0;
      while (performance.now() < end) {
        if (k % 3 === 2) {
          // riffle: split in two halves, then interleave
          const half = vis.length >> 1;
          const L = vis.slice(0, half), R = vis.slice(half);
          L.forEach((c, i) => place(c, cx - cw * .62, cy - i * .22, cw, -7));
          R.forEach((c, i) => place(c, cx + cw * .62, cy - i * .22, cw, 7));
          await w(240);
          const merged = [];
          while (L.length || R.length) {
            const from = (!R.length || (L.length && Math.random() < .5)) ? L : R;
            merged.push(...from.splice(0, 1 + (Math.random() * 3 | 0)));
          }
          vis = merged;
          restack();
          await w(240);
        } else {
          // overhand cut: pull a packet out and drop it on top
          const n = 10 + (Math.random() * 16 | 0);
          const start = Math.random() * (vis.length - n) | 0;
          const packet = vis.splice(start, n);
          const dir = Math.random() < .5 ? -1 : 1;
          packet.forEach((c, i) => { place(c, cx + dir * cw * .8, cy - cw * .15 - i * .22, cw, dir * 10); setZ(c, 200 + i); });
          await w(190);
          vis = vis.concat(packet);
          restack();
          await w(190);
        }
        k++;
      }
    } finally {
      table.classList.remove("fast");
    }
  }

  /* ---------- The arch ---------- */
  const archW = () => clamp(Math.min(vw() * .07, vh() * .1), 40, 92);

  function archGeometry() {
    const N = order.length, w = archW(), h = w * 1.7;
    const portrait = vw() < vh();
    const spread = portrait ? 100 : 62; // half-angle in degrees
    const topY = Math.max(vh() * (portrait ? .34 : .27), h / 2 + 90);
    let R = (vw() * .46 - w / 2) / Math.sin(rad(Math.min(spread, 90)));
    R = Math.min(R, (vh() - h * .7 - 24 - topY) / (1 - Math.cos(rad(spread))));
    return { N, w, h, spread, R, cx: vw() / 2, cy: topY + R };
  }

  function placeInArch(c, i, g) {
    const t = -g.spread + 2 * g.spread * i / (g.N - 1);
    const th = rad(t);
    const lift = c === selected ? g.h * .45 : c === hovered ? g.h * .1 : 0;
    place(c, g.cx + g.R * Math.sin(th), g.cy - g.R * Math.cos(th), g.w, t, lift);
    setZ(c, i);
  }

  function layoutArch() {
    const g = archGeometry();
    order.forEach((c, i) => placeInArch(c, i, g));
  }
  function refreshArchCard(c) {
    if (!c) return;
    placeInArch(c, order.indexOf(c), archGeometry());
  }

  async function shuffleAndSpread(w) {
    phase = "stack";
    setHint("Shuffling the deck…");
    await shuffleShow(1000, w);

    // Real, unbiased shuffle — and roughly one card in three lands upside down.
    order = shuffleInPlace([...cards]);
    order.forEach(c => { c.reversed = randInt(3) === 0; });

    setHint("");
    await w(200);
    phase = "arch";
    if (wantsRotation() !== rotated) swapFrame(wantsRotation());
    order.forEach((c, i) => { c.el.style.transitionDelay = (i * 12) + "ms"; c.el.classList.remove("in-deck"); });
    layoutArch();
    await w(800 + order.length * 12);
    order.forEach(c => { c.el.style.transitionDelay = ""; });
    table.classList.add("interactive");
    exitBtn.classList.add("show");
    setHint("Choose the card that calls to you");
    run(() => arrivalCountdown(w));
  }

  /* ---------- Countdown: if no card is chosen, the deck chooses ---------- */
  const countdownEl = document.getElementById("countdown");
  const COUNTDOWN_SECS = 10;
  let countdownToken = 0;
  function stopCountdown() {
    countdownToken++;
    countdownEl.classList.remove("show", "tick");
  }
  async function arrivalCountdown(w) {
    const token = ++countdownToken;
    const alive = () => token === countdownToken && phase === "arch";
    for (let n = COUNTDOWN_SECS; n > 0; n--) {
      countdownEl.textContent = n;
      countdownEl.classList.remove("tick"); void countdownEl.offsetWidth;
      countdownEl.classList.add("show", "tick");
      await w(1000);
      if (!alive()) return;
    }
    countdownEl.classList.remove("show", "tick");
    // keep the user's own pick if one is highlighted; otherwise choose at random
    const c = selected || order[randInt(order.length)];
    phase = "autopick";
    table.classList.remove("interactive");
    exitBtn.classList.remove("show");
    if (selected !== c) {
      const prev = selected;
      if (prev) prev.el.classList.remove("selected");
      selected = c;
      c.el.classList.add("selected");
      refreshArchCard(prev);
      refreshArchCard(c);
    }
    const hv = hovered; hovered = null; refreshArchCard(hv);
    c.el.classList.add("auto-pick");
    setHint("Time is up. The cards have chosen for you…");
    await w(1800);
    c.el.classList.remove("auto-pick");
    await chooseCard(c);
  }

  table.addEventListener("click", e => {
    if (phase !== "arch") return;
    const el = e.target.closest(".card");
    if (!el) return;
    const c = byId[el.dataset.id];
    if (c === selected) { run(() => chooseCard(c)); return; }
    const prev = selected;
    if (prev) prev.el.classList.remove("selected");
    selected = c;
    c.el.classList.add("selected");
    refreshArchCard(prev);
    refreshArchCard(c);
    setHint("Tap it again to choose this card, or pick another");
  });

  if (window.matchMedia("(hover: hover)").matches) {
    table.addEventListener("mouseover", e => {
      if (phase !== "arch") return;
      const el = e.target.closest(".card");
      const c = el ? byId[el.dataset.id] : null;
      if (c === hovered) return;
      const prev = hovered;
      hovered = c;
      refreshArchCard(prev);
      refreshArchCard(c);
    });
    table.addEventListener("mouseleave", () => {
      if (phase !== "arch" || !hovered) return;
      const prev = hovered;
      hovered = null;
      refreshArchCard(prev);
    });
  }

  /* ---------- The corner deck ---------- */
  // phones and tablets: the deck sits at the left of one row, the four cards follow beside it
  function narrowRow() {
    const m = vh() * .015, avail = vh() / 3 - 2 * m, gapF = .14;
    const w = Math.min((vw() * .94) / (5 + 4 * gapF), avail / (1.7 * 1.24), 100) * .9;
    const h = w * 1.7, pitch = w * (1 + gapF), s = h * .12;
    const x0 = vw() / 2 - 2 * pitch;
    const top = m + (avail - h - 2 * s) / 2 + h / 2;
    return {
      w,
      deck: { x: x0, y: top },
      spots: [
        { x: x0 + pitch, y: top },
        { x: x0 + 2 * pitch, y: top + s },
        { x: x0 + 3 * pitch, y: top + 2 * s },
        { x: x0 + 4 * pitch, y: top }
      ]
    };
  }
  function cornerGeometry() {
    if (isNarrow()) { const r = narrowRow(); return { w: r.w, x: r.deck.x, y: r.deck.y }; }
    const w = clamp(vw() * .09, 44, 78);
    return { w, x: 22 + w / 2, y: 22 + w * .85 + 14 };
  }
  function layoutCorner() {
    const g = cornerGeometry();
    deckRest.forEach((d, i) => { d.el.classList.add("in-deck"); place(d, g.x, g.y - i * .08, g.w, 0); setZ(d, i); });
  }

  /* ---------- The reading layout (cascade) ---------- */
  const isNarrow = () => vw() < 820 || vw() < vh() * .9;

  function readingGeometry() {
    let w, region;
    if (isNarrow()) {
      return narrowRow();
    } else {
      w = Math.min(vw() * .11, vh() * .19, 170);
      region = { x0: vw() * .07, x1: vw() * .55, y0: vh() * .08, y1: vh() * .84 };
    }
    // three cards cascade top-left → bottom-right; the clarifier sits in the open top-right corner
    const spots = [[.22, .22], [.5, .5], [.78, .78], [.84, .19]];
    return {
      w,
      spots: spots.map(([fx, fy]) => ({
        x: region.x0 + (region.x1 - region.x0) * fx,
        y: region.y0 + (region.y1 - region.y0) * fy
      }))
    };
  }
  function layoutReading() {
    const g = readingGeometry();
    drawn.forEach((c, i) => { place(c, g.spots[i].x, g.spots[i].y, g.w, 0); setZ(c, 500 + i); });
  }

  const POSITIONS = ["What Has Shaped This", "Where You Stand", "What Is Unfolding"];

  function label(c, title) {
    c.el.querySelector(".card-label").innerHTML =
      `<b>${title}</b>${c.name}${c.reversed ? " <em>(reversed)</em>" : ""}`;
    c.el.classList.add("labeled");
  }

  function drawFromDeck() {
    // a card already in the reading can never be drawn again (same card, same name)
    deckRest = deckRest.filter(x => !drawn.includes(x) && !drawn.some(y => y.id === x.id));
    const d = deckRest.splice(randInt(deckRest.length), 1)[0];
    d.el.classList.remove("in-deck");
    drawn.push(d);
    setZ(d, 500 + drawn.length);
    layoutCorner();
    layoutReading();
    return d;
  }

  async function chooseCard(c) {
    stopCountdown();
    const w = guard();
    phase = "dealing";
    if (rotated) unrotateInPlace();
    exitBtn.classList.remove("show");
    table.classList.remove("interactive");
    c.el.classList.remove("selected");
    selected = hovered = null;
    setHint("");

    drawn = [c];
    deckRest = order.filter(x => x !== c);

    // the rest of the deck gathers into the top-left corner
    deckRest.forEach((d, i) => { d.el.style.transitionDelay = (i * 7) + "ms"; });
    layoutCorner();
    setZ(c, 500);
    place(c, vw() / 2, vh() / 2, bigW(), 0);
    await w(1000);
    deckRest.forEach(d => { d.el.style.transitionDelay = ""; });

    reveal(c);
    await w(2200);

    // cascade: the chosen card moves to the top-left spot…
    phase = "reading";
    layoutReading();
    await w(1100);
    label(c, "I · " + POSITIONS[0]);

    // …and two more come out of the deck at random
    for (let k = 1; k <= 2; k++) {
      const d = drawFromDeck();
      await w(900);
      reveal(d);
      await w(900);
      label(d, ["I", "II", "III"][k] + " · " + POSITIONS[k]);
      await w(400);
    }

    await w(500);
    showReading();
  }

  /* ------------------------------------------------------------------
   * Interpretation
   * ------------------------------------------------------------------ */
  const ELEMENT = { wands: "fire", cups: "water", swords: "air", pentacles: "earth" };
  const SUIT_THEME = {
    wands: "The fire of Wands burns strongly here: passion, ambition, and the drive to create sit at the heart of this reading.",
    cups: "The waters of Cups run deep here: this reading is about feelings, love, and what the heart truly wants.",
    swords: "Swords cut through this spread: thoughts, truth, and conflict lie at its center.",
    pentacles: "The earth of Pentacles grounds this reading: work, money, home, and the body are where it all plays out."
  };
  const ELEMENT_PAIRS = {
    "fire+water": "Fire meets water between where you stand and where you are headed. Passion and emotion may clash or make steam, so let each temper the other.",
    "air+fire": "Air feeds fire between where you stand and where you are headed. Your ideas can fan passion into real action.",
    "earth+fire": "Fire meets earth between where you stand and where you are headed. Inspiration needs grounding in practical steps if it is to last.",
    "air+water": "Water meets air between where you stand and where you are headed. Heart and mind must learn to speak to one another.",
    "earth+water": "Water nourishes earth between where you stand and where you are headed. Feelings, given time, can grow into something you can hold.",
    "air+earth": "Air meets earth between where you stand and where you are headed. Good ideas must be given a body in the real world."
  };

  const keys = c => (c.reversed ? c.rev : c.up);
  const meaning = c => (c.reversed ? c.revText : c.upText);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // A. E. Waite's 1910 meaning for this card, in its upright or reversed form (when he gives one)
  const classic = c => {
    const t = c.reversed ? c.classicRev : c.classicUp;
    return t ? `<p class="classic"><b>Classic (Waite, 1910):</b> ${t}</p>` : "";
  };

  function buildReading(three) {
    const out = [];
    const majors = three.filter(c => c.arcana === "major").length;
    const revs = three.filter(c => c.reversed).length;

    let opening = [
      "No Major Arcana appear. This matter rests in your own hands, shaped by everyday choices rather than fate.",
      "One Major Arcana card anchors the spread, marking the place where fate touches daily life.",
      "Two Major Arcana appear, a sign that larger forces are at work behind everyday events.",
      "Three Major Arcana! This is no passing moment. Destiny itself is speaking, and the lesson is a soul-deep one."
    ][majors];

    const suitCount = {};
    three.forEach(c => { if (c.suit) suitCount[c.suit] = (suitCount[c.suit] || 0) + 1; });
    const dominant = Object.keys(suitCount).find(s => suitCount[s] >= 2);
    if (dominant) opening += " " + SUIT_THEME[dominant];

    opening += " " + [
      "Every card stands upright, so energy flows freely and the path is open.",
      "One card is reversed, pointing to a single place where energy is blocked or turned inward.",
      "Two cards are reversed. Much of this story is unfolding inside you, waiting to be released.",
      "All three cards are reversed. The forces here are hidden, delayed, or turned inward, so the work begins within."
    ][revs];
    out.push(`<p>${opening}</p>`);

    three.forEach((c, i) => {
      out.push(
        `<h3 class="pos">${["I", "II", "III"][i]} · ${POSITIONS[i]}</h3>` +
        `<h4>${c.name}${c.reversed ? ", reversed" : ""}</h4>` +
        `<p>${meaning(c)}</p>` +
        `<p class="keys">${cap(keys(c).join(" · "))}</p>` + classic(c)
      );
    });

    const [a, b, c] = three;
    let together =
      `Read together, the cards tell a story that moves from <em>${keys(a)[0]}</em>, ` +
      `through <em>${keys(b)[0]}</em>, toward <em>${keys(c)[0]}</em>. `;
    if (!a.reversed && !c.reversed) together += "The current flows cleanly from beginning to end; trust its direction.";
    else if (a.reversed && !c.reversed) together += "What was once blocked is opening up. This reading curves toward release.";
    else if (!a.reversed && c.reversed) together += "Take care: the good momentum of the past could stall unless you tend to what the final card asks of you.";
    else together += "Old patterns are echoing forward, and breaking them is the key to changing this story.";

    if (b.suit && c.suit && ELEMENT[b.suit] !== ELEMENT[c.suit]) {
      const pair = [ELEMENT[b.suit], ELEMENT[c.suit]].sort().join("+");
      together += " " + ELEMENT_PAIRS[pair];
    }
    together += c.reversed
      ? ` The final word belongs to ${c.name}: be watchful of ${keys(c)[0]}, and meet it with honesty.`
      : ` The final word belongs to ${c.name}: lean into ${keys(c)[0]}, and let it carry you.`;

    out.push(`<div class="divider">✦ ☽ ✦</div><h3>The Cards Together</h3><p>${together}</p>`);
    return out;
  }

  function buildClarifier(cl, three) {
    const last = three[2];
    const out = [];
    out.push(
      `<div class="divider">✦ ☽ ✦</div><h3>✧ The Clarifying Card</h3>` +
      `<h4>${cl.name}${cl.reversed ? ", reversed" : ""}</h4>` +
      `<p>${meaning(cl)}</p>` +
      `<p class="keys">${cap(keys(cl).join(" · "))}</p>` + classic(cl)
    );
    let text =
      `This card sheds light on ${last.name}. Where that card speaks of <em>${keys(last)[0]}</em>, ` +
      `this one ${cl.reversed ? "warns of" : "adds"} <em>${keys(cl)[0]}</em> and <em>${keys(cl)[1]}</em>.`;
    if (cl.arcana === "major") {
      text += " A Major Arcana card as the clarifier says this matter is bigger than it looks. Trust the turning.";
    } else if (three.some(t => t.suit === cl.suit)) {
      text += ` It shares the suit of ${SUIT_NAMES[cl.suit]} with your spread, strengthening that thread.`;
    }
    text += cl.reversed
      ? ` Its counsel: before going further, face ${keys(cl)[0]} honestly.`
      : ` Its counsel is clear: move forward with ${keys(cl)[0]}.`;
    out.push(`<p>${text}</p>`);
    return out;
  }

  /* ---------- The deeper analysis (closes every reading) ---------- */
  const SUIT_MIND = {
    wands: "drive and restlessness: you are fueled by what you want to build or become",
    cups: "feeling: your heart is doing most of the talking right now",
    swords: "thinking: your mind is busy weighing, doubting, and replaying",
    pentacles: "practical concern: security, effort, and what is real and tangible weigh on you"
  };
  const SUIT_AREA = {
    wands: "work, ambition, and creative projects",
    cups: "love, family, and close friendships",
    swords: "communication, conflict, and hard truths",
    pentacles: "money, home, health, and daily routines"
  };
  const list = arr => arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1];

  function buildAnalysis(three, cl) {
    const all = cl ? [...three, cl] : [...three];
    const [a, b, c] = three;
    const revs = all.filter(x => x.reversed);
    const majors = all.filter(x => x.arcana === "major");
    const courts = all.filter(x => x.arcana !== "major" && x.rank > 10);
    const tally = {};
    all.forEach(x => { if (x.suit) tally[x.suit] = (tally[x.suit] || 0) + 1; });
    const ranked = Object.keys(tally).sort((p, q) => tally[q] - tally[p]);

    // 1. Subconscious patterns and blind spots
    let pattern = `The first card, <em>${a.name}${a.reversed ? " reversed" : ""}</em>, names the habit that set this story in motion: <em>${keys(a)[0]}</em>. `;
    if (revs.length) {
      pattern += `${list(revs.map(x => x.name))} ${revs.length > 1 ? "appear" : "appears"} reversed, which often marks what you are not looking at directly. The blind spot may be <em>${list(revs.map(x => keys(x)[0]))}</em>. `;
    } else {
      pattern += "Every card is upright, so little is hidden. The pattern is in plain sight; the work is to admit what you already know. ";
    }
    if (a.name === c.name) pattern += "The same card at both ends is a loop: you are being shown a dynamic you keep repeating.";
    else if (a.suit && a.suit === c.suit) pattern += `The first and last cards share the suit of ${SUIT_NAMES[a.suit]}, so the same theme keeps returning until it is faced.`;
    else pattern += "Ask yourself where you have felt this before. The cards suggest it is older than this moment.";

    // 2. Emotional and mental state
    let state = `${b.name}${b.reversed ? " reversed" : ""} sits where you stand now, and it speaks of <em>${list(keys(b).slice(0, 2))}</em>. `;
    if (ranked.length) {
      state += `The ${SUIT_NAMES[ranked[0]]} in your spread point to ${SUIT_MIND[ranked[0]]}. `;
      if (tally.cups && tally.swords) state += "With both Cups and Swords present, head and heart are pulling in different directions. ";
      else if (!tally.cups && !tally.swords) state += "Neither Cups nor Swords appear, so the feelings and thoughts underneath may be getting less attention than the action on the surface. ";
    } else {
      state += "With only Major Arcana in view, this is less about daily moods and more about a deep shift in who you are becoming. ";
    }
    state += revs.length > 1 ? "Much of this is felt inward and may not be showing on the outside." : "What you feel and what you show are fairly close to one another.";

    // 3. Relationship and life dynamics
    let dyn = b.suit
      ? `The pressure lands in the area of <em>${SUIT_AREA[b.suit]}</em>. `
      : "The present card is a Major Arcana, so this touches your whole life and sense of self, not one corner of it. ";
    if (courts.length) dyn += `${list(courts.map(x => x.name))} may stand for real people, or for roles you are playing, in this story. `;
    else dyn += "No court cards appear, so this is more about your own choices than about another person. ";
    if (ranked.length > 1) dyn += `Beyond that, the spread touches ${list(ranked.filter(x => x !== b.suit).map(x => SUIT_AREA[x]))}, so expect those areas to be affected too.`;
    else if (ranked.length === 1) dyn += `Everything runs through one suit, so the story is tightly focused on ${SUIT_AREA[ranked[0]]}.`;

    // 4. Trajectory and choices
    let path = `If nothing changes, the road leads toward <em>${c.name}${c.reversed ? " reversed" : ""}</em>: <em>${list(keys(c).slice(0, 2))}</em>. `;
    path += c.reversed
      ? "The reversal says this is not fixed. It is a warning, and one that can still be answered. "
      : "Upright, it is a favorable current, though currents still need steering. ";
    path += `Your choice is between ${a.reversed ? "staying with" : "repeating"} <em>${keys(a)[0]}</em> and moving toward <em>${keys(c)[0]}</em>. `;
    if (cl) path += `The clarifier, <em>${cl.name}${cl.reversed ? " reversed" : ""}</em>, advises ${cl.reversed ? "caution about" : "leaning into"} <em>${keys(cl)[0]}</em>. `;
    path += majors.length
      ? "The Major Arcana here suggest this is a moment to choose deliberately, not drift."
      : "With no Major Arcana, the outcome is shaped by small, everyday decisions that are fully yours to make.";

    const q = c.reversed
      ? `What would change if you faced ${keys(c)[0]} instead of letting it run this story?`
      : `What is one small step you could take this week toward ${keys(c)[0]}?`;

    const block = (title, text) => `<h4>${title}</h4><p>${text}</p>`;
    return [
      `<div class="analysis"><div class="divider">✦ ☽ ✦</div><h3>Deeper Analysis</h3>` +
      block("Patterns and blind spots", pattern) +
      block("Your emotional and mental state", state) +
      block("Relationships and life dynamics", dyn) +
      block("Where this is heading, and your choices", path) +
      `<p class="question"><b>Sit with this:</b> ${q}</p></div>`
    ];
  }

  let actions = null; // the button area at the bottom of the reading

  // New paragraphs always slot in above the buttons.
  function appendRising(htmlParts, startDelay = 0) {
    htmlParts.forEach((html, i) => {
      const div = document.createElement("div");
      div.className = "rise";
      div.style.animationDelay = (startDelay + i * 0.7) + "s";
      div.innerHTML = html;
      panel.insertBefore(div, actions);
    });
    return startDelay + htmlParts.length * 0.7;
  }

  function addButton(text, delay, onClick, extraClass = "") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = ("magic-btn rise " + extraClass).trim();
    btn.style.animationDelay = delay + "s";
    btn.textContent = text;
    btn.addEventListener("click", () => onClick(btn), { once: true });
    actions.appendChild(btn);
    return btn;
  }

  // Measure the real "o" glyph so the star sits at its exact centre in whatever font is loaded.
  function calibrateStars() {
    const ctx = document.createElement("canvas").getContext("2d");
    document.querySelectorAll(".ostar").forEach(el => {
      const cs = getComputedStyle(el);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText("o"), px = parseFloat(cs.fontSize);
      el.style.setProperty("--ox", ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 / px) + "em");
      el.style.setProperty("--oy", ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 / px) + "em");
    });
  }
  calibrateStars();
  if (document.fonts) document.fonts.ready.then(calibrateStars);

  /* ---------- Share your results: poster, text, save to photos ---------- */
  let readingTime = new Date();
  let posterBlob = null;

  const stamp = d => d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) +
    " · " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  function loadImg(src) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im); im.onerror = rej; im.src = src;
    });
  }

  function wrapText(ctx, text, x, y, maxW, lh, maxLines = 99) {
    const words = text.split(" "); let line = "", n = 0;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        if (++n >= maxLines) { ctx.fillText(line + "…", x, y); return y + lh; }
        ctx.fillText(line, x, y); y += lh; line = w;
      } else line = t;
    }
    ctx.fillText(line, x, y);
    return y + lh;
  }

  // Opened by double-click (file://), browsers refuse to export a canvas holding normal image files,
  // so the poster uses an embedded copy of the card art (loaded only when sharing).
  function loadPosterArt() {
    if (window.POSTER_IMGS) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "posterimgs.js"; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  async function makePoster() {
    const list = drawn.slice(0, 4);
    await loadPosterArt();
    const imgs = await Promise.all(list.map(c => loadImg(window.POSTER_IMGS[imageFile(c).split("/").pop()])));
    const W = 1080, H = 1640;
    const cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const ctx = cv.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1a0830"); g.addColorStop(.55, "#3a1760"); g.addColorStop(1, "#150626");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) {
      const x = (i * 9301 + 49297) % W, y = (i * 7919 + 1301) % H;
      ctx.fillStyle = `rgba(255,240,200,${.25 + (i % 5) * .12})`;
      ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * .7, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "#e8c170"; ctx.lineWidth = 4; ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.lineWidth = 1.5; ctx.strokeRect(52, 52, W - 104, H - 104);

    ctx.textAlign = "center"; ctx.fillStyle = "#f3dd9e";
    ctx.font = "700 60px 'Cinzel Decorative', serif";
    ctx.fillText("Daily Tarot Reading", W / 2, 150);
    ctx.fillStyle = "#c9b3e6"; ctx.font = "italic 28px Lora, serif";
    ctx.fillText("by Only Yestherday", W / 2, 195);

    const n = list.length, gap = 28, cw = Math.min(300, (W - 160 - gap * (n - 1)) / n);
    const chh = cw * (imgs[0].naturalHeight / imgs[0].naturalWidth);
    const x0 = (W - (cw * n + gap * (n - 1))) / 2, y0 = 250;
    list.forEach((c, i) => {
      const x = x0 + i * (cw + gap);
      ctx.save(); ctx.shadowColor = "rgba(232,193,112,.5)"; ctx.shadowBlur = 24;
      ctx.translate(x + cw / 2, y0 + chh / 2);
      if (c.reversed) ctx.rotate(Math.PI);
      ctx.drawImage(imgs[i], -cw / 2, -chh / 2, cw, chh); ctx.restore();
      ctx.strokeStyle = "#e8c170"; ctx.lineWidth = 3; ctx.strokeRect(x, y0, cw, chh);
      ctx.textAlign = "center";
      ctx.fillStyle = "#e8c170"; ctx.font = "600 22px Lora, serif";
      ctx.fillText(i < 3 ? POSITIONS[i].toUpperCase() : "CLARIFIER", x + cw / 2, y0 + chh + 40, cw + gap);
      ctx.fillStyle = "#fff"; ctx.font = "700 26px Lora, serif";
      wrapText(ctx, c.name + (c.reversed ? " (reversed)" : ""), x + cw / 2, y0 + chh + 76, cw + gap - 6, 32, 2);
    });

    let y = y0 + chh + 190;
    ctx.fillStyle = "#e8c170"; ctx.font = "30px 'Cinzel Decorative', serif";
    ctx.fillText("✧ ✧ ✧", W / 2, y); y += 56;
    const t3 = list.slice(0, 3);
    ctx.fillStyle = "#f1e6ff"; ctx.font = "32px Lora, serif";
    y = wrapText(ctx, `A story that moves from ${keys(t3[0])[0]}, through ${keys(t3[1])[0]}, toward ${keys(t3[2])[0]}.`, W / 2, y, W - 220, 46);
    if (list[3]) y = wrapText(ctx, `The clarifier, ${list[3].name}${list[3].reversed ? " reversed" : ""}, advises ${list[3].reversed ? "caution about" : "leaning into"} ${keys(list[3])[0]}.`, W / 2, y + 10, W - 220, 46);
    y += 20;
    ctx.fillStyle = "#c9b3e6"; ctx.font = "italic 26px Lora, serif";
    t3.forEach((c, i) => { ctx.fillText(`${["I", "II", "III"][i]} · ${cap(keys(c).slice(0, 3).join(" · "))}`, W / 2, y, W - 160); y += 40; });

    ctx.fillStyle = "#e8c170"; ctx.font = "600 30px Lora, serif";
    ctx.fillText(stamp(readingTime), W / 2, H - 120);
    ctx.fillStyle = "#a995c4"; ctx.font = "italic 22px Lora, serif";
    ctx.fillText("For reflection and entertainment", W / 2, H - 80);
    return new Promise(res => cv.toBlob(res, "image/png"));
  }

  function shareText() {
    const t = drawn.slice(0, 4);
    return "✨ My Daily Tarot Reading (" + stamp(readingTime) + ")\n" +
      t.map((c, i) => `${i < 3 ? POSITIONS[i] : "Clarifier"}: ${c.name}${c.reversed ? " (reversed)" : ""}`).join("\n");
  }

  async function openShare() {
    document.getElementById("share-modal")?.remove();
    const m = document.createElement("div");
    m.id = "share-modal";
    m.innerHTML = `<div class="share-box" role="dialog" aria-label="Share your results">
      <button type="button" class="share-x" aria-label="Close">&times;</button>
      <h3>Share your results</h3>
      <div class="share-preview"><span class="share-load">Painting your poster…</span></div>
      <div class="share-actions">
        <a class="magic-btn share-sms">Send via text</a>
        <button type="button" class="magic-btn share-dl">Save to Photos</button>
      </div></div>`;
    document.body.appendChild(m);
    m.querySelector(".share-x").onclick = () => m.remove();
    m.addEventListener("click", e => { if (e.target === m) m.remove(); });
    const body = encodeURIComponent(shareText());
    const sms = m.querySelector(".share-sms");
    sms.href = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "sms:&body=" + body : "sms:?body=" + body;
    const prev = m.querySelector(".share-preview");
    try {
      posterBlob = await makePoster();
      const img = new Image(); img.alt = "Reading poster"; img.src = URL.createObjectURL(posterBlob);
      prev.innerHTML = ""; prev.appendChild(img);
    } catch (e) {
      posterBlob = null;
      prev.innerHTML = "<span class='share-load'>Couldn't build the poster. Please try again.</span>";
    }
    const mkFile = () => new File([posterBlob], "tarot-reading.png", { type: "image/png" });
    m.querySelector(".share-dl").onclick = async () => {
      if (!posterBlob) return;
      // On phones the share sheet offers "Save Image" / "Save to Photos"
      if (navigator.canShare && navigator.canShare({ files: [mkFile()] })) {
        try { await navigator.share({ files: [mkFile()], title: "My Daily Tarot Reading" }); return; }
        catch (e) { if (e.name === "AbortError") return; }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(posterBlob); a.download = "tarot-reading.png"; a.click();
    };
    // On phones, send the poster along with the text when the device allows it
    sms.addEventListener("click", async e => {
      if (!posterBlob || !/Android|iPhone|iPad|iPod/.test(navigator.userAgent)) return;
      if (navigator.canShare && navigator.canShare({ files: [mkFile()] })) {
        e.preventDefault();
        try { await navigator.share({ files: [mkFile()], text: shareText() }); } catch (_) {}
      }
    });
  }

  function showReading() {
    panel.innerHTML = "";
    panel.scrollTop = 0;
    actions = document.createElement("div");
    actions.id = "actions";
    panel.appendChild(actions);
    const end = appendRising(["<h2>Y<span class=\"ostar\"><i></i>o</span>ur Reading</h2>", ...buildReading(drawn.slice(0, 3)), ...buildAnalysis(drawn.slice(0, 3))]);
    // "One more card to clarify" disappears once it has been used; "Start over" stays.
    readingTime = new Date();
    addButton("Share your results", end + .3, () => {}, "share");
    actions.querySelector(".share").replaceWith(actions.querySelector(".share").cloneNode(true));
    actions.querySelector(".share").addEventListener("click", () => openShare());
    addButton("One more card to clarify", end + .3, btn => { btn.remove(); run(drawClarifier); });
    addButton("Start over", end + .6, () => run(resetToIntro), "ghost");
    // the coffee button lives inside the reading, so it comes and goes with the cards
    const coffee = document.createElement("div");
    coffee.className = "rise";
    coffee.style.animationDelay = (end + .9) + "s";
    coffee.innerHTML = COFFEE_HTML;
    actions.appendChild(coffee);
    panel.classList.add("open");
    calibrateStars();
  }

  async function drawClarifier() {
    const w = guard();
    const cl = drawFromDeck();
    await w(900);
    reveal(cl);
    await w(900);
    label(cl, "✧ Clarifier");
    // the analysis is rewritten so that it takes the clarifier into account
    panel.querySelectorAll(".analysis").forEach(n => n.parentElement.remove());
    const end = appendRising([...buildClarifier(cl, drawn.slice(0, 3)), ...buildAnalysis(drawn.slice(0, 3), cl)]);
    const note = document.createElement("p");
    note.className = "note rise";
    note.style.animationDelay = end + "s";
    note.textContent = "For reflection and entertainment. You hold the pen that writes your story.";
    panel.insertBefore(note, actions);
    setTimeout(() => panel.scrollTo({ top: panel.scrollHeight, behavior: "smooth" }), 400);
  }

  /* ------------------------------------------------------------------
   * Intro: sunset → eclipse → night
   * ------------------------------------------------------------------ */
  async function runIntro() {
    const w = guard();
    startBtn.classList.add("gone");
    coffeeLink.classList.add("gone");
    introTitle.classList.add("gone");
    startBtn.disabled = true;
    await w(200);
    body.classList.add("eclipsing");   // the sun and moon glide together
    await w(1400);
    body.classList.add("night");       // the moon covers the sun: purple night and stars
    await w(1800);
    body.classList.add("faded");       // the eclipse fades into the background

    // the deck appears in the center
    table.classList.add("notrans");
    layoutStack(cards);
    void table.offsetWidth;
    table.classList.remove("notrans");
    await w(150);
    table.classList.add("show");
    await w(400);
    await shuffleAndSpread(w);
  }
  startBtn.addEventListener("click", () => run(runIntro));

  // Back to the very first page: the sun and moon drift apart and the sunset returns.
  async function resetToIntro() {
    gen++;                              // stops anything still animating
    stopCountdown();
    const w = guard();
    phase = "resetting";
    if (rotated) setRotated(false);
    exitBtn.classList.remove("show");
    setHint("");
    panel.classList.remove("open");
    table.classList.remove("interactive", "show");
    selected = hovered = null;
    body.classList.remove("faded");
    await w(600);
    body.classList.remove("night", "eclipsing");
    await w(2200);

    // put every card back the way it started, while nothing is visible
    table.classList.add("notrans");
    cards.forEach(c => {
      c.el.classList.remove("flipped", "labeled", "selected", "auto-pick", "fast", "in-deck");
      c.el.querySelector(".front").innerHTML = "";
      c.el.querySelector(".card-label").innerHTML = "";
      c.el.style.transitionDelay = "";
      c.reversed = false;
    });
    drawn = [];
    deckRest = [];
    order = [...cards];
    void table.offsetWidth;
    table.classList.remove("notrans");
    panel.innerHTML = "";
    startBtn.classList.remove("gone");
    coffeeLink.classList.remove("gone");
    introTitle.classList.remove("gone");
    startBtn.disabled = false;
    phase = "intro";
  }
  exitBtn.addEventListener("click", () => run(resetToIntro));

  /* ---------- Keep everything in place when the window changes size ---------- */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (phase === "arch") {
        if (rotated !== wantsRotation()) setRotated(wantsRotation());
        layoutArch();
      }
      else if (phase === "reading") { layoutCorner(); layoutReading(); }
    }, 150);
  });

  buildStars();
  buildClouds();
})();
