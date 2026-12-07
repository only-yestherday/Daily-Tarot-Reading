/*
 * Hand-built storybook illustrations for all 78 cards, drawn as SVG:
 * classic medieval tarot scenes (pillars, towers, thrones, knights on horses)
 * with a whimsical twist: smiling suns, sleepy moons, rosy cheeks, sparkles.
 * Every scene lives in a 100 x 140 box.
 */
const drawArt = (() => {
  const O = "#2a1636", SKIN = "#f4cfa4", GOLD = "#e6b02e", RED = "#b8332f", BLUE = "#2f4a9a",
    GREEN = "#4f8a4b", DKG = "#2f6a3f", PURP = "#6a3a98", TEAL = "#2f8a90", BROWN = "#8a5530",
    WHITE = "#fff6e0", GREY = "#b9bcc9", PINK = "#f2a0b8", ORANGE = "#f08a2e", CREAM = "#f6e6bd",
    STONE = "#9a98a8", NIGHT = "#1c1840";
  const NS = 'stroke="none"';
  const f = n => Math.round(n * 10) / 10;

  const R = (x, y, w, h, fill, ex = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
  const C = (x, y, r, fill, ex = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ex}/>`;
  const E = (x, y, rx, ry, fill, ex = "") => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = "") => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const L = (x1, y1, x2, y2, col, w = 1, ex = "") =>
    `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
  const G = (inner, tf) => `<g transform="${tf}">${inner}</g>`;
  const at = (x, y, s, inner, rot = 0) => G(inner, `translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})`);
  const limb = (x1, y1, x2, y2, w, col) => L(x1, y1, x2, y2, O, w + 1.6) + L(x1, y1, x2, y2, col, w);
  const stroked = (col, w) => `stroke="${col}" stroke-width="${w}" stroke-linecap="round"`;

  /* ---------- little building blocks ---------- */
  const bg = (u, top, bot) =>
    `<defs><linearGradient id="g-${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/>` +
    `<stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="100" height="140" fill="url(#g-${u})" ${NS}/>`;
  const hill = (y, fill, amp = 8) => P(`M0 ${y}Q25 ${y - amp} 50 ${y}T100 ${y}V140H0Z`, fill);
  const star = (x, y, r, fill = GOLD, pts = 5) => {
    const d = [];
    for (let i = 0; i < pts * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / pts, rr = i % 2 ? r * .45 : r;
      d.push(f(x + rr * Math.cos(a)) + "," + f(y + rr * Math.sin(a)));
    }
    return `<polygon points="${d.join(" ")}" fill="${fill}"/>`;
  };
  const sparkle = (x, y, r) =>
    `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fffbe0" ${NS}/>`;
  const cloud = (x, y, s, fill = WHITE) => {
    const cs = [[0, 0, 9], [10, -4, 11], [22, 0, 9], [11, 3, 10]];
    const mk = st => cs.map(([dx, dy, r]) => C(x + dx * s, y + dy * s, r * s, fill, st)).join("");
    return mk("") + mk(NS);
  };
  const smile = (x, y, r) =>
    C(x - r * .35, y - r * .1, r * .09, O, NS) + C(x + r * .35, y - r * .1, r * .09, O, NS) +
    `<path d="M${f(x - r * .3)} ${f(y + r * .25)}Q${f(x)} ${f(y + r * .6)} ${f(x + r * .3)} ${f(y + r * .25)}" fill="none" stroke="${O}" stroke-width="${f(Math.max(.6, r * .07))}" stroke-linecap="round"/>` +
    C(x - r * .55, y + r * .25, r * .15, PINK, `${NS} opacity=".7"`) + C(x + r * .55, y + r * .25, r * .15, PINK, `${NS} opacity=".7"`);
  const sun = (x, y, r, face = true) => {
    let rays = "";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, a1 = a - .13, a2 = a + .13;
      rays += `<polygon points="${f(x + r * 1.05 * Math.cos(a1))},${f(y + r * 1.05 * Math.sin(a1))} ${f(x + r * 1.75 * Math.cos(a))},${f(y + r * 1.75 * Math.sin(a))} ${f(x + r * 1.05 * Math.cos(a2))},${f(y + r * 1.05 * Math.sin(a2))}" fill="${i % 2 ? ORANGE : GOLD}"/>`;
    }
    return rays + C(x, y, r, "#ffd54a") + (face ? smile(x, y, r) : "");
  };
  const crescent = (x, y, r, fill = CREAM) =>
    P(`M${f(x)} ${f(y - r)}A${f(r)} ${f(r)} 0 1 0 ${f(x)} ${f(y + r)}A${f(r * 1.3)} ${f(r * 1.3)} 0 0 1 ${f(x)} ${f(y - r)}Z`, fill);
  const wing = (x, y, s, col = WHITE, dir = 1) =>
    G(P("M0 0Q16 -30 40 -22Q34 -14 42 -8Q34 -4 38 4Q26 4 0 10Z", col) +
      P("M8 2Q20 -12 34 -13", "none", stroked(O, .6)) + P("M8 6Q22 -4 36 -2", "none", stroked(O, .6)),
      `translate(${f(x)} ${f(y)}) scale(${f(dir * s)} ${f(s)})`);
  const pillar = (x, w, col) => R(x, 20, w, 112, col) + R(x - 3, 16, w + 6, 6, col) + R(x - 3, 130, w + 6, 6, col);
  const tower = (x, w, y, col) => {
    let s = R(x, y, w, 140 - y, col);
    for (let i = 0; i < 3; i++) s += R(x + i * (w / 3) + 1, y - 5, w / 3 - 2, 6, col);
    return s;
  };

  /* ---------- people & horses ---------- */
  const person = (x, y, h, o = {}) => {
    const robe = o.robe || RED, skin = o.skin || SKIN;
    const sw = h * .15, hw = o.hw || h * .26, ty = y - h * .66, hy = y - h * .8, hr = h * .105;
    let s = "";
    if (o.cape) s += P(`M${f(x - sw - 2)} ${f(ty)}L${f(x + sw + 2)} ${f(ty)}L${f(x + hw + h * .08)} ${f(y)}L${f(x - hw - h * .08)} ${f(y)}Z`, o.cape);
    if (o.long) s += P(`M${f(x - hr - 1.2)} ${f(hy)}L${f(x - hr - 2.5)} ${f(hy + hr * 2.6)}L${f(x + hr + 2.5)} ${f(hy + hr * 2.6)}L${f(x + hr + 1.2)} ${f(hy)}Z`, o.hair || BROWN);
    if (o.hat === "hood") s += P(`M${f(x - hr * 1.5)} ${f(hy + hr * 2)}Q${f(x - hr * 1.7)} ${f(hy - hr * 1.8)} ${f(x)} ${f(hy - hr * 1.9)}Q${f(x + hr * 1.7)} ${f(hy - hr * 1.8)} ${f(x + hr * 1.5)} ${f(hy + hr * 2)}Z`, robe);
    s += P(`M${f(x - sw)} ${f(ty)}L${f(x + sw)} ${f(ty)}L${f(x + hw)} ${f(y)}L${f(x - hw)} ${f(y)}Z`, robe);
    if (o.trim) s += L(x - hw + .8, y - 1.5, x + hw - .8, y - 1.5, o.trim, 2);
    if (o.belt) s += L(x - sw, y - h * .36, x + sw, y - h * .36, o.belt, 2);
    const aL = o.armL || [-h * .2, h * .26], aR = o.armR || [h * .2, h * .26];
    const sl = [x - sw, ty + 2], sr = [x + sw, ty + 2], sc = o.sleeve || robe;
    s += limb(sl[0], sl[1], sl[0] + aL[0], sl[1] + aL[1], h * .08, sc) + limb(sr[0], sr[1], sr[0] + aR[0], sr[1] + aR[1], h * .08, sc);
    s += C(sl[0] + aL[0], sl[1] + aL[1], h * .045, skin) + C(sr[0] + aR[0], sr[1] + aR[1], h * .045, skin);
    s += C(x, hy, hr, skin);
    if (o.beard) s += P(`M${f(x - hr)} ${f(hy + hr * .2)}Q${f(x)} ${f(hy + hr * 2.8)} ${f(x + hr)} ${f(hy + hr * .2)}Q${f(x)} ${f(hy + hr * .9)} ${f(x - hr)} ${f(hy + hr * .2)}Z`, o.beard);
    if (o.hair !== false && o.hat !== "helm") s += P(`M${f(x - hr)} ${f(hy)}A${f(hr)} ${f(hr)} 0 0 1 ${f(x + hr)} ${f(hy)}Q${f(x)} ${f(hy - hr * .55)} ${f(x - hr)} ${f(hy)}Z`, o.hair || BROWN);
    switch (o.hat) {
      case "crown":
        s += P(`M${f(x - hr)} ${f(hy - hr * .4)}L${f(x - hr)} ${f(hy - hr * 1.6)}L${f(x - hr * .5)} ${f(hy - hr * 1.1)}L${f(x)} ${f(hy - hr * 1.8)}L${f(x + hr * .5)} ${f(hy - hr * 1.1)}L${f(x + hr)} ${f(hy - hr * 1.6)}L${f(x + hr)} ${f(hy - hr * .4)}Z`, GOLD) + C(x, hy - hr * .95, hr * .2, RED);
        break;
      case "tall":
        s += E(x, hy - hr * .9, hr * 1.05, hr * .55, GOLD) + E(x, hy - hr * 1.6, hr * .8, hr * .5, "#f5cf5a") + E(x, hy - hr * 2.2, hr * .55, hr * .45, GOLD) + C(x, hy - hr * 2.8, hr * .22, RED);
        break;
      case "wizard":
        s += P(`M${f(x - hr * 1.5)} ${f(hy - hr * .5)}L${f(x + hr * .4)} ${f(hy - hr * 3.4)}L${f(x + hr * 1.5)} ${f(hy - hr * .5)}Z`, o.hatc || RED) + E(x, hy - hr * .5, hr * 1.7, hr * .4, o.hatc || RED);
        break;
      case "cap":
        s += P(`M${f(x - hr * 1.05)} ${f(hy - hr * .2)}Q${f(x - hr * .4)} ${f(hy - hr * 2)} ${f(x + hr * 1.5)} ${f(hy - hr * 1.2)}Q${f(x + hr * .6)} ${f(hy - hr * .6)} ${f(x + hr * 1.05)} ${f(hy - hr * .2)}Z`, o.hatc || RED) +
          P(`M${f(x + hr * 1.3)} ${f(hy - hr * 1.2)}Q${f(x + hr * 2.2)} ${f(hy - hr * 2.6)} ${f(x + hr * 2.6)} ${f(hy - hr * 2.4)}Q${f(x + hr * 2.4)} ${f(hy - hr * 1.4)} ${f(x + hr * 1.3)} ${f(hy - hr * 1.2)}Z`, WHITE);
        break;
      case "helm":
        s += P(`M${f(x - hr * 1.2)} ${f(hy + hr * .3)}A${f(hr * 1.2)} ${f(hr * 1.3)} 0 0 1 ${f(x + hr * 1.2)} ${f(hy + hr * .3)}Z`, GREY) +
          L(x - hr * 1.1, hy + hr * .1, x + hr * 1.1, hy + hr * .1, O, .8) +
          P(`M${f(x)} ${f(hy - hr * 1.2)}Q${f(x - hr * 1.5)} ${f(hy - hr * 2.8)} ${f(x - hr * 2.6)} ${f(hy - hr * 1.2)}Q${f(x - hr * 1.4)} ${f(hy - hr * 1.9)} ${f(x)} ${f(hy - hr * .9)}Z`, o.plume || RED);
        break;
      case "halo":
        s += C(x, hy - hr * .1, hr * 1.7, "none", stroked(GOLD, 1.6));
        break;
      case "garland":
        for (let i = 0; i < 7; i++) {
          const a = Math.PI + i * Math.PI / 6;
          s += C(x + hr * 1.15 * Math.cos(a), hy - hr * .2 + hr * 1.1 * Math.sin(a), hr * .3, i % 2 ? PINK : WHITE);
        }
        break;
      case "horns":
        s += P(`M${f(x - hr * .9)} ${f(hy - hr * .5)}L${f(x - hr * 1.6)} ${f(hy - hr * 2.4)}L${f(x - hr * .2)} ${f(hy - hr * .9)}Z`, CREAM) +
          P(`M${f(x + hr * .9)} ${f(hy - hr * .5)}L${f(x + hr * 1.6)} ${f(hy - hr * 2.4)}L${f(x + hr * .2)} ${f(hy - hr * .9)}Z`, CREAM);
        break;
    }
    if (o.hat !== "helm") {
      if (o.skull) {
        s += C(x - hr * .38, hy, hr * .26, O, NS) + C(x + hr * .38, hy, hr * .26, O, NS) +
          L(x - hr * .4, hy + hr * .62, x + hr * .4, hy + hr * .62, O, .7) +
          L(x - hr * .2, hy + hr * .48, x - hr * .2, hy + hr * .76, O, .5) + L(x + hr * .2, hy + hr * .48, x + hr * .2, hy + hr * .76, O, .5);
      } else {
        s += smile(x, hy + hr * .15, hr * 1.1);
      }
    }
    return s;
  };

  const horse = (x, y, s, col = WHITE, flip = 1) => {
    const T = (dx, dy) => `${f(x + dx * s * flip)} ${f(y + dy * s)}`;
    const mane = "#8a5aa8";
    let o = P(`M${T(-17, -3)}Q${T(-31, 0)} ${T(-26, 18)}Q${T(-22, 6)} ${T(-16, 2)}Z`, mane);
    for (const dx of [-12, -7, 8, 13]) o += limb(x + dx * s * flip, y + 4 * s, x + (dx + (dx > 0 ? 1.5 : -1.5)) * s * flip, y + 22 * s, 3.4 * s, col);
    o += E(x, y, 18 * s, 9 * s, col);
    o += P(`M${T(10, -5)}L${T(18, -24)}L${T(26, -20)}L${T(20, 2)}Z`, col);
    o += P(`M${T(20, -27)}L${T(34, -18)}L${T(33, -12)}L${T(21, -16)}Z`, col);
    o += P(`M${T(10, -6)}Q${T(12, -25)} ${T(20, -28)}L${T(17, -23)}Q${T(14, -14)} ${T(15, -4)}Z`, mane);
    o += C(x + 26 * s * flip, y - 19 * s, .9 * s, O, NS) + C(x + 33 * s * flip, y - 15 * s, .8 * s, PINK, NS);
    return o;
  };

  /* ---------- suit emblems (drawn around 0,0, about 28 units tall) ---------- */
  const wandE =
    L(0, 14, 0, -12, O, 4.4) + L(0, 14, 0, -12, BROWN, 2.8) +
    P("M0 -4Q-10 -6 -11 -14Q-1 -12 0 -4Z", GREEN) + P("M0 -4Q10 -6 11 -14Q1 -12 0 -4Z", GREEN) +
    P("M0 5Q-9 4 -10 -2Q-1 -1 0 5Z", GREEN) + P("M0 5Q9 4 10 -2Q1 -1 0 5Z", GREEN) +
    P("M0 -12Q-4 -18 0 -25Q4 -18 0 -12Z", ORANGE);
  const cupE =
    P("M-6 14Q0 9 6 14Z", GOLD) + R(-1.6, 3, 3.2, 8, GOLD) + C(0, 6, 2.6, GOLD) +
    P("M-10 -10L10 -10Q10 4 0 5Q-10 4 -10 -10Z", GOLD) + E(0, -10, 10, 2.2, "#ffe48a") + C(0, -2, 2.4, RED) + sparkle(-5, -5, 2.4);
  const swordE =
    P("M0 -16L3.4 -12L3.4 4L-3.4 4L-3.4 -12Z", "#dfe3f2") + L(0, -13, 0, 3, "#ffffff", .8, 'opacity=".9"') +
    R(-9, 4, 18, 3.2, GOLD) + R(-1.5, 7, 3, 6, BROWN) + C(0, 14.5, 2.4, GOLD);
  const pentE = (() => {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 4 * Math.PI / 5;
      pts.push(f(7.5 * Math.cos(a)) + "," + f(7.5 * Math.sin(a)));
    }
    return C(0, 0, 13, GOLD) + C(0, 0, 10, "#f6d36a", `stroke="${BROWN}" stroke-width=".8"`) +
      `<polygon points="${pts.join(" ")}" fill="none" stroke="${O}" stroke-width=".9"/>`;
  })();
  const EMB = { wands: wandE, cups: cupE, swords: swordE, pentacles: pentE };

  /* ---------- the 22 Major Arcana ---------- */
  const lionHead = (x, y, s) => {
    let m = "";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      m += C(x + 11 * s * Math.cos(a), y + 11 * s * Math.sin(a), 5 * s, "#c0621e");
    }
    return m + C(x, y, 11 * s, "#c0621e", NS) + C(x, y, 8.5 * s, "#f4b24a") +
      P(`M${f(x - 7 * s)} ${f(y - 6 * s)}L${f(x - 8 * s)} ${f(y - 12 * s)}L${f(x - 3 * s)} ${f(y - 8 * s)}Z`, "#f4b24a") +
      P(`M${f(x + 7 * s)} ${f(y - 6 * s)}L${f(x + 8 * s)} ${f(y - 12 * s)}L${f(x + 3 * s)} ${f(y - 8 * s)}Z`, "#f4b24a") +
      C(x - 3 * s, y - 1.5 * s, 1 * s, O, NS) + C(x + 3 * s, y - 1.5 * s, 1 * s, O, NS) +
      P(`M${f(x - 1.5 * s)} ${f(y + 1 * s)}L${f(x + 1.5 * s)} ${f(y + 1 * s)}L${f(x)} ${f(y + 3 * s)}Z`, PINK) +
      `<path d="M${f(x - 3 * s)} ${f(y + 4.5 * s)}Q${f(x)} ${f(y + 7 * s)} ${f(x + 3 * s)} ${f(y + 4.5 * s)}" fill="none" stroke="${O}" stroke-width=".7" stroke-linecap="round"/>`;
  };
  const pup = (x, y, s, col, flip = 1) =>
    P(`M${f(x - 12 * s * flip)} ${f(y - 4 * s)}Q${f(x - 18 * s * flip)} ${f(y - 12 * s)} ${f(x - 14 * s * flip)} ${f(y - 14 * s)}`, "none", stroked(O, 1.2)) +
    E(x, y, 11 * s, 6 * s, col) + C(x + 10 * s * flip, y - 5 * s, 5 * s, col) +
    P(`M${f(x + 7 * s * flip)} ${f(y - 9 * s)}L${f(x + 6 * s * flip)} ${f(y - 15 * s)}L${f(x + 11 * s * flip)} ${f(y - 10 * s)}Z`, col) +
    limb(x - 6 * s, y + 4 * s, x - 6 * s, y + 12 * s, 2.6 * s, col) + limb(x + 6 * s, y + 4 * s, x + 6 * s, y + 12 * s, 2.6 * s, col) +
    C(x + 12 * s * flip, y - 6 * s, .8 * s, O, NS) + C(x + 15 * s * flip, y - 4 * s, 1 * s, O, NS);

  /* ---------- cats! (feet at 0,0, about 32 units tall before scaling) ---------- */
  const cat = (x, y, s, col, o = {}) => {
    const flip = o.flip || 1, dark = o.dark || "#2a1636", eye = o.eye || "#ffe36a", pad = o.pad || WHITE;
    const tail = `M7 -1Q19 -2 16 -15Q15 -20 11 -18`;
    let m = P(tail, "none", `stroke="${O}" stroke-width="4.4"`) + P(tail, "none", `stroke="${col}" stroke-width="2.8"`) +
      P("M-8 0Q-10 -14 0 -17Q10 -14 8 0Z", col);
    if (o.stripe) m += [-10, -7, -4].map(d => P(`M${-7 + (d + 10)} ${d}Q-1 ${d + 2} 5 ${d}`, "none", `stroke="${o.stripe}" stroke-width="1.1"`)).join("");
    m += E(-3, -.5, 2.8, 1.8, pad) + E(3, -.5, 2.8, 1.8, pad) +
      P("M-6.4 -23.5L-7 -32L-1.2 -26Z", col) + P("M6.4 -23.5L7 -32L1.2 -26Z", col) +
      P("M-5.6 -25L-6 -29.5L-2.8 -26Z", PINK, NS) + P("M5.6 -25L6 -29.5L2.8 -26Z", PINK, NS) +
      C(0, -20, 6.8, col) +
      E(-2.8, -20.5, 1.7, 1.9, eye, NS) + E(2.8, -20.5, 1.7, 1.9, eye, NS) +
      E(-2.8, -20.5, .5, 1.5, dark, NS) + E(2.8, -20.5, .5, 1.5, dark, NS) +
      P("M-1 -18L1 -18L0 -16.8Z", PINK, NS) +
      P("M-1.8 -15.6Q0 -14.2 1.8 -15.6", "none", `stroke="${dark}" stroke-width=".5"`) +
      L(-3, -17.2, -10, -18.2, dark, .35) + L(-3, -16.6, -10, -16, dark, .35) + L(3, -17.2, 10, -18.2, dark, .35) + L(3, -16.6, 10, -16, dark, .35);
    if (o.collar) m += P("M-5.4 -14.6Q0 -12 5.4 -14.6", "none", `stroke="${o.collar}" stroke-width="1.6"`) + C(0, -12.6, 1, GOLD, NS);
    return G(m, `translate(${f(x)} ${f(y)}) scale(${f(s * flip)} ${f(s)})`);
  };

  /* ---------- "The Artist": gold-foil cat's eye on black ---------- */
  const dandelion = (x, y, r) => {
    let m = "";
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      m += L(x, y, x + r * Math.cos(a), y + r * Math.sin(a), "#d9a528", .5) + C(x + r * Math.cos(a), y + r * Math.sin(a), .55, "#ffd96a", NS);
    }
    return m + C(x, y, r * .22, "#ffd96a", NS);
  };
  const artistArt = (u, title) => {
    const GL = "#e6b02e", GL2 = "#ffd96a", BK = "#0e0d0a", PAPER = "#efe8d2";
    const g = `stroke="${GL}" stroke-width=".9" fill="none" stroke-linecap="round"`;
    let m = R(0, 0, 100, 140, BK, NS) + `<rect x="3" y="3" width="94" height="134" rx="3" ${g}/><rect x="6" y="6" width="88" height="128" rx="2" stroke="${GL}" stroke-width=".35" fill="none"/>`;
    // rays
    for (let i = 0; i < 22; i++) {
      const a = Math.PI + (i + .5) * Math.PI * 2 / 22 - Math.PI, r1 = 27, r2 = i % 2 ? 34 : 40;
      m += L(50 + r1 * Math.cos(a), 58 + r1 * Math.sin(a) * .9, 50 + r2 * Math.cos(a), 58 + r2 * Math.sin(a) * .9, GL, i % 2 ? .45 : .8, 'opacity=".85"');
    }
    // arched vines + dandelions
    for (const k of [1, -1]) {
      const X = v => 50 + k * (v - 50);
      m += `<path d="M${X(15)} 124Q${X(5)} 70 ${X(28)} 22Q${X(34)} 14 ${X(42)} 12" ${g} stroke-width="1.5"/>` +
        `<path d="M${X(19)} 120Q${X(11)} 72 ${X(31)} 28" ${g} stroke-width=".5"/>` +
        [[26, 100, 3.2], [14, 84, 3.6], [13, 62, 3], [20, 42, 3.6], [30, 28, 3]].map(([a, b, r]) => dandelion(X(a), b, r)).join("") +
        [[22, 104], [12, 72], [16, 50], [25, 34]].map(([a, b]) => P(`M${X(a)} ${b}q${-k * 6} -3 ${-k * 8} 1q${k * 5} 4 ${k * 8} -1`, GL, NS)).join("");
    }
    // cats where the bird skulls were
    m += cat(21, 19, .62, GL, { eye: BK, dark: BK, pad: GL, flip: 1 }) + cat(79, 19, .62, GL, { eye: BK, dark: BK, pad: GL, flip: -1 });
    // the eye
    m += P("M25 58Q50 34 75 58Q50 82 25 58Z", PAPER, `stroke="${GL}" stroke-width="1.3"`) +
      C(50, 58, 12.5, "#8f8a78", `stroke="${GL}" stroke-width=".8"`) + C(50, 58, 9.5, GL, NS) +
      E(50, 58, 3, 10.5, BK, NS) + C(44, 53, 2.4, "#fff", NS + ' opacity=".9"') +
      P("M23 58Q50 30 77 58", "none", `stroke="${GL}" stroke-width="2"`);
    // the golden tear
    m += P("M46.5 70Q50 79 53.5 70L52 101Q50 106 48 101Z", GL2, `stroke="${GL}" stroke-width=".6"`) +
      P("M50 108Q46.5 112.5 50 116Q53.5 112.5 50 108Z", GL2, `stroke="${GL}" stroke-width=".6"`);
    // clouds + paw-wings
    const wing = k => {
      const X = v => 50 + k * (v - 50);
      let w = P(`M${X(8)} 128Q${X(14)} 108 ${X(44)} 114Q${X(38)} 128 ${X(8)} 128Z`, PAPER, `stroke="${GL}" stroke-width=".9"`);
      for (let i = 0; i < 5; i++) w += P(`M${X(14 + i * 6)} ${125 - i * 2}Q${X(22 + i * 6)} ${119 - i * 2} ${X(30 + i * 6)} ${118}`, "none", `stroke="${GL}" stroke-width=".5"`);
      // toe beans
      w += [[16, 124], [20, 119.5], [26, 117.5]].map(([a, b]) => C(X(a), b, 1.5, "#e8a0b8", NS)).join("");
      return w + P(`M${X(23)} 127.5q${k * 2} -5 ${k * 7} -4q${k * 3} 3 ${-k * 2} 5Z`, "#e8a0b8", NS);
    };
    m += wing(1) + wing(-1) +
      [[34, 108], [66, 108]].map(([a, b]) => P(`M${a - 14} ${b + 6}Q${a - 14} ${b - 4} ${a - 4} ${b - 3}Q${a} ${b - 10} ${a + 7} ${b - 4}Q${a + 16} ${b - 4} ${a + 14} ${b + 6}Z`, "#d8d4c8", `stroke="${GL}" stroke-width=".6"`)).join("") +
      cat(50, 124, .5, GL, { eye: BK, dark: BK, pad: GL });
    if (title) m += R(22, 126.5, 56, 8, "#1b1a14", `stroke="${GL}" stroke-width=".6"`) +
      `<text x="50" y="132.4" text-anchor="middle" font-family="Cinzel Decorative, Georgia, serif" font-size="5" font-weight="700" fill="${GL2}" stroke="none">THE ARTIST</text>`;
    return m;
  };

  const MAJ = [
    // 0 The Fool
    u => bg(u, "#8fd3f5", "#fdeab8") + sun(24, 22, 10) + cloud(58, 20, .7) +
      P("M0 96L22 66L38 88L58 56L82 90L100 74V140H0Z", "#c9d6ef") +
      P("M0 106Q30 100 54 104L60 108L58 118L62 140H0Z", GREEN) + P("M54 104L60 108L58 118L62 140L52 140Z", "#8a5a3a") +
      pup(22, 104, 1, WHITE) +
      person(42, 106, 64, { robe: ORANGE, hat: "cap", hatc: RED, armR: [16, -14], armL: [-8, 14], trim: GOLD }) +
      L(56, 58, 80, 44, O, 3.2) + L(56, 58, 80, 44, BROWN, 1.6) + C(80, 43, 6, RED) + C(80, 43, 2.4, GOLD) + C(24, 80, 2.6, WHITE) +
      C(8, 112, 2.2, PINK) + C(14, 117, 2, WHITE) + sparkle(14, 28, 4) + sparkle(90, 62, 3),
    // 1 The Magician (Rider-Waite style, with cats)
    u => bg(u, "#fbd84a", "#ffe98a") +
      // hanging roses, top corners
      [[8, 8], [16, 14], [6, 22], [92, 8], [84, 15], [94, 24]].map(([x, y]) => C(x, y, 3.6, RED) + C(x, y, 1.4, "#e8604c", NS) + P(`M${x - 5} ${y + 3}q4 3 8 0q-4 6 -8 0Z`, GREEN, NS)).join("") +
      `<path d="M34 24C34 14 46 14 50 24C54 34 66 34 66 24C66 14 54 14 50 24C46 34 34 34 34 24Z" fill="none" stroke="${O}" stroke-width="2"/>` +
      // robe, white tunic, serpent belt
      person(50, 106, 78, { robe: RED, cape: WHITE, armR: [16, -26], armL: [-6, 24], trim: GOLD, hair: "#3a2418" }) +
      L(72, 40, 85, 14, O, 4) + L(72, 40, 85, 14, WHITE, 2.4) + C(85, 14, 1.8, GOLD) +
      // the table with the four suits
      R(6, 92, 88, 6, "#c4532a") + R(12, 98, 5, 28, "#c4532a") + R(83, 98, 5, 28, "#c4532a") +
      at(16, 86, .5, cupE) + at(30, 86, .5, swordE) + at(44, 86, .5, pentE) + at(58, 86, .5, wandE) +
      // a black cat sits on the table among the suits
      cat(78, 92, .75, "#26232e", { eye: "#ffe36a", dark: "#000", pad: "#26232e", collar: RED }) +
      // lilies and roses in the garden, and a ginger tabby watching the Magician
      hill(124, GREEN, 3) +
      [[18, 116], [92, 118], [10, 125], [74, 124]].map(([x, y]) => C(x, y, 3.2, RED) + C(x, y, 1.2, "#e8604c", NS)).join("") +
      [[30, 126], [60, 125]].map(([x, y]) => P(`M${x} ${y}q-4 -6 0 -10q4 4 0 10Z`, WHITE)).join("") +
      cat(40, 134, .85, "#e8873a", { stripe: "#b9581c", eye: "#7ad06a", pad: WHITE, flip: -1 }) +
      sparkle(20, 40, 3.5) + sparkle(84, 56, 3),
    // 2 The High Priestess
    u => bg(u, "#1f2f78", "#6a7fd0") + star(14, 12, 2.6) + star(86, 14, 2.6) + sparkle(30, 12, 3) +
      pillar(4, 16, "#3a3a52") + pillar(80, 16, WHITE) +
      P("M20 28Q50 44 80 28V132H20Z", TEAL) + C(32, 66, 3.2, RED) + C(50, 58, 3.2, RED) + C(68, 66, 3.2, RED) + C(40, 98, 3.2, RED) + C(60, 98, 3.2, RED) +
      person(50, 128, 86, { robe: "#4a7fd0", hat: "crown", long: true, hair: "#3a2a5a", armL: [10, 16], armR: [-10, 16], trim: WHITE }) +
      R(43, 86, 14, 8, CREAM) + L(45, 89, 55, 89, BROWN, .7) + crescent(30, 122, 8, WHITE),
    // 3 The Empress
    u => bg(u, "#f9d3e4", "#fff1d0") + C(14, 40, 13, DKG) + R(12, 48, 4, 30, BROWN) + C(88, 34, 15, DKG) + R(86, 44, 4, 36, BROWN) +
      hill(102, "#e8c15a", 6) +
      [8, 18, 28, 72, 82, 92].map(x => L(x, 132, x, 108, "#c99a2a", 1.2) + E(x, 106, 1.8, 4, "#e8c15a")).join("") +
      E(50, 118, 30, 6, PURP) +
      person(50, 118, 82, { robe: "#f0709c", long: true, hair: "#e2a93a", armR: [18, -12], armL: [-14, 10], trim: GOLD }) +
      star(37, 48, 3.2) + star(41, 40, 3.2) + star(50, 36, 3.2) + star(59, 40, 3.2) + star(63, 48, 3.2) +
      P("M22 116L12 106Q8 98 15 96Q20 95 22 100Q24 95 29 96Q36 98 32 106Z", PINK) +
      L(80, 74, 80, 40, O, 3.4) + L(80, 74, 80, 40, GOLD, 1.8) + C(80, 37, 4, GOLD) + sparkle(88, 20, 3),
    // 4 The Emperor
    u => bg(u, "#f6a05a", "#f9d9a0") + P("M0 96L20 60L40 90L60 54L84 92L100 70V140H0Z", "#b8704a") +
      R(22, 36, 56, 100, STONE) + P("M22 36Q50 18 78 36Z", STONE) +
      C(19, 52, 7, GREY) + P("M13 50Q6 44 13 40", "none", stroked(O, 1.4)) + C(81, 52, 7, GREY) + P("M87 50Q94 44 87 40", "none", stroked(O, 1.4)) +
      person(50, 120, 80, { robe: RED, cape: "#7a1f2a", hat: "crown", beard: WHITE, hair: "#d8d8d8", armR: [16, -6], armL: [-16, 6], trim: GOLD }) +
      C(22, 72, 5.5, GOLD) + L(16.5, 72, 27.5, 72, RED, 1) + L(78, 54, 78, 90, O, 4) + L(78, 54, 78, 90, GOLD, 2) + E(78, 50, 4.2, 5.2, "none", stroked(GOLD, 2)),
    // 5 The Hierophant
    u => bg(u, "#e9d8ff", "#fff2d0") + pillar(4, 14, STONE) + pillar(82, 14, STONE) +
      person(50, 104, 78, { robe: RED, cape: WHITE, hat: "tall", beard: "#eee", hair: "#eee", armR: [14, -18], armL: [-14, 6], trim: GOLD }) +
      L(34, 118, 34, 56, O, 3.6) + L(34, 118, 34, 56, GOLD, 1.8) + L(28, 62, 40, 62, GOLD, 1.8) + L(29, 68, 39, 68, GOLD, 1.8) + L(30, 74, 38, 74, GOLD, 1.8) +
      person(22, 134, 34, { robe: "#5a6a9a", hair: false }) + person(78, 134, 34, { robe: "#8a5a3a", hair: false }) +
      L(44, 126, 56, 134, GOLD, 2) + L(56, 126, 44, 134, GOLD, 2) + sparkle(86, 30, 3),
    // 6 The Lovers
    u => bg(u, "#8fc8f7", "#fce9b8") + sun(82, 22, 8, true) + cloud(8, 56, .8) + cloud(64, 62, .8) +
      wing(50, 34, .8, "#ffffff", 1) + wing(50, 34, .8, "#ffffff", -1) +
      person(50, 66, 50, { robe: PURP, hair: "#e2a93a", hat: "halo", armL: [-12, 4], armR: [12, 4] }) +
      hill(112, GREEN, 6) +
      R(6, 80, 5, 32, BROWN) + C(8, 70, 12, DKG) + C(8, 78, 4, RED, NS) + R(88, 80, 5, 32, BROWN) + C(91, 70, 12, DKG) + C(95, 76, 3, RED, NS) +
      person(32, 128, 64, { robe: "#2f9a6a", long: true, hair: "#a8561e", armR: [8, -10], armL: [-8, 14] }) +
      person(68, 128, 64, { robe: BLUE, hair: "#4a2a1a", armL: [-8, -10], armR: [8, 14] }) +
      P("M50 104L45 99Q42 94 47 93Q50 93 50 96Q50 93 53 93Q58 94 55 99Z", PINK),
    // 7 The Chariot
    u => bg(u, "#1f2a66", "#6a7fd0") + star(12, 14, 2.4) + star(88, 18, 2.4) + star(30, 28, 2) + sparkle(70, 10, 3) +
      tower(0, 100, 106, "#c8a46a") + R(14, 30, 72, 7, BLUE) + [24, 40, 56, 72].map(x => star(x, 33.5, 2.4, GOLD)).join("") +
      L(18, 37, 18, 98, O, 3.4) + L(18, 37, 18, 98, GOLD, 1.8) + L(82, 37, 82, 98, O, 3.4) + L(82, 37, 82, 98, GOLD, 1.8) +
      person(50, 100, 62, { robe: "#8a94b8", hat: "crown", cape: RED, armL: [-12, 4], armR: [12, 4], belt: GOLD }) +
      R(18, 94, 64, 24, GOLD) + R(22, 98, 56, 4, RED, NS) + C(30, 122, 8, WHITE) + C(70, 122, 8, WHITE) + C(30, 122, 2, GOLD) + C(70, 122, 2, GOLD) +
      E(26, 134, 15, 7, "#2a2a3c") + C(40, 130, 5, "#2a2a3c") + E(74, 134, 15, 7, WHITE) + C(60, 130, 5, WHITE) +
      C(41, 129, .9, WHITE, NS) + C(59, 129, .9, O, NS),
    // 8 Strength
    u => bg(u, "#fdf0b0", "#fff8e6") + P("M0 84L24 60L44 82L66 56L100 86V140H0Z", "#b5cbe8") + hill(100, GREEN, 6) +
      `<path d="M34 28C34 20 44 20 48 28C52 36 62 36 62 28C62 20 52 20 48 28C44 36 34 36 34 28Z" fill="none" stroke="${PURP}" stroke-width="1.8"/>` +
      E(66, 120, 20, 10, "#f0a23a") +
      limb(52, 128, 52, 138, 5, "#f0a23a") + limb(60, 128, 60, 138, 5, "#f0a23a") + limb(78, 128, 78, 138, 5, "#f0a23a") +
      P("M84 116Q98 108 92 94", "none", stroked(O, 1.6)) + C(92, 93, 3, "#c0621e") +
      lionHead(64, 96, 1) +
      person(36, 122, 82, { robe: WHITE, hat: "garland", long: true, hair: "#e2a93a", armR: [20, -8], armL: [-8, 18], belt: PINK, trim: PINK }) +
      C(30, 104, 2.5, PINK) + C(36, 108, 2.5, WHITE) + C(42, 104, 2.5, PINK),
    // 9 The Hermit
    u => bg(u, "#2a3350", "#8f9cc8") + star(14, 14, 2) + star(80, 10, 2.4) + star(92, 34, 2) +
      P("M0 100L26 56L46 92L64 46L88 90L100 70V140H0Z", "#dfe6f6") + P("M26 56L19 70L26 66L31 72Z", WHITE, NS) + P("M64 46L56 62L64 58L70 64Z", WHITE, NS) +
      E(50, 130, 60, 14, WHITE) +
      L(30, 130, 30, 52, O, 3.4) + L(30, 130, 30, 52, BROWN, 1.8) +
      person(50, 124, 84, { robe: "#8a8fa8", hat: "hood", beard: "#eee", hair: false, armR: [14, -22], armL: [-18, 6] }) +
      C(79, 56, 10, "#ffe58a", 'opacity=".5" stroke="none"') + R(75, 52, 8, 10, GOLD) + R(77, 49, 4, 3, GOLD) + star(79, 57, 3.4, WHITE, 6),
    // 10 Wheel of Fortune
    u => bg(u, "#2f7f86", "#f2dc9a") + cloud(2, 34, .7) + cloud(66, 118, .8) +
      C(50, 70, 36, GOLD) + C(50, 70, 31, "#7a4aa0") + C(50, 70, 25, "#f6e6bd") +
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return L(50, 70, 50 + 31 * Math.cos(a), 70 + 31 * Math.sin(a), GOLD, 2); }).join("") +
      [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return C(50 + 28 * Math.cos(a), 70 + 28 * Math.sin(a), 3.4, [RED, BLUE, GREEN, ORANGE][i]); }).join("") +
      C(50, 70, 7, GOLD) + C(50, 70, 3, RED) +
      [[14, 18], [86, 18], [14, 122], [86, 122]].map(([x, y], i) => wing(x, y + 2, .4, WHITE, x < 50 ? -1 : 1) + wing(x, y + 2, .4, WHITE, x < 50 ? 1 : -1) + C(x, y, 7, [SKIN, "#c9a35a", "#f4b24a", "#b88a5a"][i]) + smile(x, y, 7)).join(""),
    // 11 Justice
    u => bg(u, "#d9b9f0", "#fff0d0") + pillar(4, 14, STONE) + pillar(82, 14, STONE) + R(18, 24, 64, 108, PURP, 'opacity=".55" stroke="none"') +
      person(50, 126, 84, { robe: RED, cape: GREEN, hat: "crown", armR: [14, -26], armL: [-22, -2], trim: GOLD }) +
      L(78, 60, 78, 12, O, 4.4) + L(78, 60, 78, 12, "#dfe3f2", 2.6) + R(72, 56, 12, 3, GOLD) +
      L(14, 66, 36, 66, GOLD, 1.8) + L(16, 66, 12, 80, GOLD, .8) + L(34, 66, 38, 80, GOLD, .8) +
      P("M8 80H20Q16 88 12 88Q8 88 8 80Z", GOLD) + P("M30 80H42Q38 88 34 88Q30 88 30 80Z", GOLD) + sparkle(88, 80, 3),
    // 12 The Hanged Man
    u => bg(u, "#9fd0e8", "#e4f2f6") + cloud(2, 100, .8) + cloud(60, 116, .7) +
      R(10, 14, 8, 118, BROWN) + R(82, 14, 8, 118, BROWN) + R(6, 18, 88, 9, BROWN) +
      [12, 28, 44, 62, 78, 90].map(x => C(x, 16, 6, GREEN)).join("") +
      L(50, 28, 50, 30, O, 2) +
      G(person(50, 92, 62, { robe: BLUE, hat: "halo", hair: "#e2a93a", armL: [-4, 12], armR: [4, 12], trim: RED }), "rotate(180 50 60)") +
      L(46, 24, 54, 24, RED, 2.4) + sparkle(24, 60, 3.4) + sparkle(76, 84, 3),
    // 13 Death
    u => bg(u, "#f4d6a0", "#fff0c8") + sun(50, 70, 14) + tower(4, 18, 52, STONE) + tower(78, 18, 52, STONE) + hill(116, "#d9b878", 5) +
      L(78, 24, 78, 70, O, 3.2) + L(78, 24, 78, 70, BROWN, 1.6) + P("M78 24L97 28L97 46L78 42Z", "#1c1c28") + C(87.5, 35, 3.4, WHITE) + C(87.5, 35, 1.3, RED) +
      horse(46, 112, 1.45, WHITE, 1) +
      person(46, 100, 62, { robe: "#33334d", skin: WHITE, skull: true, hair: false, armR: [18, -20], armL: [-10, 8], trim: GREY }) +
      L(37, 70, 55, 70, WHITE, 1.2) + L(38, 76, 54, 76, WHITE, 1.2),
    // 14 Temperance
    u => bg(u, "#bfe6f6", "#fff3d0") + P("M0 100L22 74L40 98L60 66L84 96L100 82V140H0Z", "#c6d6ee") +
      star(60, 56, 5, GOLD, 8) + hill(118, GREEN, 5) + E(34, 128, 30, 8, TEAL) + wing(50, 64, .9, "#ffffff", 1) + wing(50, 64, .9, "#ffffff", -1) +
      person(50, 120, 84, { robe: "#5a7fd8", hat: "halo", long: true, hair: "#e2a93a", armR: [20, -6], armL: [-20, -6], trim: GOLD }) +
      at(78, 62, .7, cupE, 20) + at(22, 62, .7, cupE, -20) +
      P("M26 70Q50 54 76 70", "none", stroked(TEAL, 2.4)) + C(86, 118, 3, PINK) + C(92, 112, 3, WHITE) + sparkle(14, 40, 3.4),
    // 15 The Devil
    u => bg(u, "#16081f", "#4a1e5a") + star(14, 14, 2) + star(86, 24, 2) +
      at(50, 24, .5, pentE, 180) +
      R(26, 94, 48, 38, STONE) + R(22, 90, 56, 7, STONE) +
      wing(46, 56, .85, "#3a2552", -1) + wing(54, 56, .85, "#3a2552", 1) +
      person(50, 92, 64, { robe: "#a83a36", skin: "#d8504a", hat: "horns", hair: false, armR: [16, -14], armL: [-14, 4] }) +
      P("M77 56L84 40L90 56Z", ORANGE) + L(77, 56, 90, 56, O, 1) +
      L(40, 100, 30, 118, GREY, 1.4, 'stroke-dasharray="2 1.5"') + L(60, 100, 70, 118, GREY, 1.4, 'stroke-dasharray="2 1.5"') +
      person(26, 136, 30, { robe: ORANGE, hat: "horns", hair: false }) + person(74, 136, 30, { robe: TEAL, hat: "horns", hair: false }),
    // 16 The Tower
    u => bg(u, NIGHT, "#6a4a8a") + hill(124, "#3a2a4a", 4) +
      R(32, 46, 36, 82, "#a89098") + [34, 42, 50, 58].map(x => R(x, 40, 6, 8, "#a89098")).join("") +
      R(44, 62, 12, 12, "#ffe58a") + R(44, 90, 12, 12, "#ffe58a") + R(40, 114, 20, 14, "#5a3a3a", 'stroke-width="1"') +
      P("M44 74Q36 66 42 56Q44 64 50 60Q50 68 56 74Z", ORANGE, NS) + P("M44 102Q38 94 43 86Q45 92 50 90Q52 96 56 102Z", ORANGE, NS) +
      `<polygon points="82,4 68,40 76,38 62,66 88,32 78,34" fill="#ffe14a"/>` +
      at(24, 24, 1, P("M-9 4L-9 -6L-4 -1L0 -8L4 -1L9 -6L9 4Z", GOLD), -30) +
      G(person(14, 70, 28, { robe: RED, hair: false, armL: [-6, -8], armR: [6, -8] }), "rotate(-35 14 56)") +
      G(person(86, 100, 28, { robe: BLUE, hair: false, armL: [-6, -8], armR: [6, -8] }), "rotate(40 86 86)") +
      [[10, 20], [24, 44], [88, 16], [92, 56], [18, 98], [78, 70]].map(([x, y]) => C(x, y, 1.6, GOLD, NS)).join(""),
    // 17 The Star
    u => bg(u, "#101a5a", "#4a5ab0") + star(50, 34, 17, "#ffe58a", 8) +
      [[18, 18], [82, 18], [10, 44], [90, 44], [26, 56], [74, 56], [50, 62]].map(([x, y]) => star(x, y, 4, GOLD, 8)).join("") +
      hill(106, "#3a8a5a", 5) + E(50, 126, 42, 9, TEAL) +
      person(38, 116, 58, { robe: "#f6c6d8", long: true, hair: "#2a3a8a", armR: [16, 8], armL: [-6, 12], trim: PINK }) +
      at(62, 106, .8, P("M-6 -8L6 -8Q8 4 0 7Q-8 4 -6 -8Z", "#d98a3a"), 60) +
      P("M60 112Q68 118 74 124", "none", stroked("#9fd8ff", 2.4)) + P("M54 104Q50 112 46 118", "none", stroked("#9fd8ff", 2.4)) + sparkle(88, 90, 3.4) + sparkle(12, 90, 3),
    // 18 The Moon
    u => bg(u, "#1a1850", "#6a4aa0") + star(14, 14, 2) + star(90, 20, 2) + sparkle(24, 62, 3) + sparkle(78, 66, 3) +
      C(50, 44, 28, "#f6e6bd", 'opacity=".25" stroke="none"') + C(50, 44, 22, CREAM) +
      L(41, 42, 46, 42, O, 1.2) + L(54, 42, 59, 42, O, 1.2) + P("M44 52Q50 56 56 52", "none", stroked(O, 1.2)) + C(38, 49, 3, PINK, 'stroke="none" opacity=".7"') + C(62, 49, 3, PINK, 'stroke="none" opacity=".7"') +
      tower(2, 22, 74, STONE) + tower(76, 22, 74, STONE) + R(8, 86, 6, 8, "#ffe58a") + R(84, 86, 6, 8, "#ffe58a") +
      P("M42 140L48 84L52 84L58 140Z", "#e8c15a") + E(50, 134, 38, 8, TEAL) +
      pup(26, 112, .9, "#a8a8b8", 1) + pup(74, 112, .9, "#6a6a82", -1) +
      E(50, 128, 4.5, 3.2, RED) + L(44, 126, 40, 122, RED, 1.4) + L(56, 126, 60, 122, RED, 1.4),
    // 19 The Sun
    u => bg(u, "#8fd3f5", "#fff3c4") + sun(50, 38, 22) + cloud(2, 28, .7) + cloud(72, 66, .7) +
      R(0, 86, 100, 54, "#d9a070") + [0, 1, 2].map(i => L(0, 100 + i * 14, 100, 100 + i * 14, "#a8703e", .8)).join("") +
      [14, 32, 68, 86].map(x => L(x, 90, x, 74, DKG, 2) + C(x, 70, 7, GOLD) + C(x, 70, 3, BROWN)).join("") +
      horse(50, 114, 1.2, WHITE, 1) +
      person(50, 104, 38, { robe: WHITE, hair: "#e2a93a", hat: "garland", armR: [14, -16], armL: [-10, 6] }) +
      L(68, 84, 68, 56, BROWN, 1.6) + P("M68 56L88 60L68 68Z", RED),
    // 20 Judgement
    u => bg(u, "#cfe4f8", "#fff3c8") + cloud(4, 20, .9) + cloud(66, 28, .8) + cloud(30, 66, .9) +
      P("M0 112L24 88L44 108L66 84L100 108V140H0Z", "#9ab0d8") +
      wing(50, 34, .9, "#ffffff", 1) + wing(50, 34, .9, "#ffffff", -1) +
      person(50, 66, 48, { robe: "#e0e8ff", hat: "halo", hair: "#e2a93a", armR: [16, -4], armL: [-8, 6] }) +
      P("M69 38L92 26L96 40Z", GOLD) + L(66, 38, 72, 38, GOLD, 3) +
      L(92, 28, 92, 14, O, 1.6) + R(78, 14, 14, 10, WHITE) + L(85, 15, 85, 23, RED, 2) + L(81, 19, 89, 19, RED, 2) +
      [[18, 126], [50, 130], [82, 126]].map(([x, y]) => R(x - 14, y - 4, 28, 16, "#b0b0c0") + person(x, y, 34, { robe: "#c8c8d8", hair: false, armL: [-6, -14], armR: [6, -14] })).join(""),
    // 21 The World
    u => bg(u, "#fce4f0", "#e0f0ff") + cloud(0, 18, .6) + cloud(72, 124, .6) +
      E(50, 70, 36, 52, "none", stroked(GREEN, 6)) +
      [...Array(14).keys()].map(i => { const a = i * Math.PI * 2 / 14; return E(50 + 36 * Math.cos(a), 70 + 52 * Math.sin(a), 5, 2.4, "#6aaa5a", `transform="rotate(${f(a * 180 / Math.PI + 90)} ${f(50 + 36 * Math.cos(a))} ${f(70 + 52 * Math.sin(a))})"`); }).join("") +
      P("M44 18L56 24L44 30L56 36", "none", stroked(RED, 3)) + P("M44 104L56 110L44 116L56 122", "none", stroked(RED, 3)) +
      person(50, 104, 64, { robe: "#c46ad0", hat: null, long: true, hair: "#a8561e", armR: [14, -12], armL: [-14, -6], trim: "#f6a0e0" }) +
      L(74, 74, 82, 56, O, 3.2) + L(74, 74, 82, 56, WHITE, 1.6) + L(26, 70, 18, 52, O, 3.2) + L(26, 70, 18, 52, WHITE, 1.6) +
      [[10, 14], [90, 14], [10, 126], [90, 126]].map(([x, y], i) => wing(x, y + 3, .36, WHITE, -1) + wing(x, y + 3, .36, WHITE, 1) + C(x, y, 7, [SKIN, "#c9a35a", "#f4b24a", "#b88a5a"][i]) + smile(x, y, 7)).join("")
  ];

  /* ---------- the Minor Arcana ---------- */
  const suitBG = (u, suit) => ({
    wands: () => bg(u, "#f8b560", "#ffe6a8") + sun(13, 15, 6) + P("M0 100L28 72L52 98L74 78L100 98V140H0Z", "#d99a56") + hill(106, "#e0b46a", 6),
    cups: () => bg(u, "#a8d8f0", "#e8f6ff") + cloud(6, 24, .8) + cloud(60, 40, .7) +
      P("M0 100Q12 94 25 100T50 100T75 100T100 100V140H0Z", TEAL) + P("M0 116Q12 110 25 116T50 116T75 116T100 116V140H0Z", "#2a7a88"),
    swords: () => bg(u, "#6c76a4", "#d8dcf0") + cloud(4, 26, 1, GREY) + cloud(58, 52, .9, GREY) + P("M0 108L30 82L56 106L80 88L100 104V140H0Z", "#7a82a0") + hill(116, "#6a728c", 5),
    pentacles: () => bg(u, "#c8e8c0", "#f4f8d8") + cloud(60, 20, .7) + hill(100, "#7ab468", 7) + hill(114, GREEN, 5) +
      [[10, 120], [30, 126], [70, 124], [90, 120]].map(([x, y]) => C(x, y, 2.4, PINK) + C(x + 4, y + 3, 2, WHITE)).join("")
  }[suit])();

  const PIPS = {
    2: [[50, 42], [50, 98]],
    3: [[50, 32], [28, 94], [72, 94]],
    4: [[30, 40], [70, 40], [30, 100], [70, 100]],
    5: [[30, 34], [70, 34], [50, 70], [30, 106], [70, 106]],
    6: [[30, 30], [70, 30], [30, 70], [70, 70], [30, 110], [70, 110]],
    7: [[30, 28], [70, 28], [30, 66], [70, 66], [30, 104], [70, 104], [50, 46]],
    8: [[30, 24], [70, 24], [30, 54], [70, 54], [30, 84], [70, 84], [30, 114], [70, 114]],
    9: [[30, 24], [70, 24], [30, 54], [70, 54], [30, 84], [70, 84], [30, 114], [70, 114], [50, 70]],
    10: [[30, 20], [70, 20], [30, 46], [70, 46], [30, 72], [70, 72], [30, 98], [70, 98], [30, 124], [70, 124]]
  };
  const PIP_SCALE = [0, 0, 1.7, 1.55, 1.4, 1.3, 1.15, .95, 1.0, .88, .85];

  const ace = (u, suit) =>
    suitBG(u, suit) + sparkle(18, 40, 4) + sparkle(84, 30, 3.4) + sparkle(78, 70, 3) +
    at(50, 66, 2.1, EMB[suit]) +
    P("M42 140L58 140L56 110L44 110Z", "#8a5aa8") + R(42, 106, 16, 6, "#f8f2e0") + R(41, 90, 18, 17, SKIN, `rx="4"`) + L(41.5, 96, 58.5, 96, O, .7) + L(41.5, 100, 58.5, 100, O, .7) + L(41.5, 104, 58.5, 104, O, .7) + P("M59 92Q63 94 59 100", SKIN) +
    cloud(30, 134, 1.4) +
    (suit === "cups" ? [[30, 70], [72, 80], [66, 56]].map(([x, y]) => C(x, y, 2, "#7cc4ee")).join("") : "") +
    (suit === "pentacles" ? sparkle(30, 90, 3) : "");

  const pips = (u, suit, rank) =>
    suitBG(u, suit) + sparkle(12, 14, 3) + sparkle(88, 126, 3) +
    PIPS[rank].map(([x, y], i) => at(x, y, PIP_SCALE[rank], EMB[suit], suit === "swords" ? 0 : (i % 2 ? 4 : -4))).join("");

  const court = (u, suit, rank) => {
    const col = { wands: ORANGE, cups: BLUE, swords: "#7a86b8", pentacles: GREEN }[suit];
    const col2 = { wands: RED, cups: "#e8f0ff", swords: GREY, pentacles: GOLD }[suit];
    let s = suitBG(u, suit);
    if (rank === 11) {
      s += person(48, 128, 88, { robe: col, hat: "cap", hatc: col2, hair: BROWN, armR: [18, -24], armL: [-14, 14], trim: col2, belt: col2 }) + at(82, 40, 1.15, EMB[suit]);
    } else if (rank === 12) {
      s += horse(44, 112, 1.5, suit === "swords" ? "#d8dcf0" : WHITE, 1) +
        person(44, 102, 60, { robe: "#8a94b8", cape: col, hat: "helm", plume: col2, armR: [14, -20], armL: [-12, 8], belt: GOLD }) + at(72, 36, 1.1, EMB[suit]);
    } else {
      const queen = rank === 13;
      s += R(20, 34, 60, 104, "#c9a35a") + P("M20 34Q50 14 80 34Z", "#c9a35a") + R(26, 40, 48, 94, "#a8803a", 'stroke="none" opacity=".4"') +
        C(50, 30, 5, RED, `stroke="${GOLD}"`) +
        person(50, 130, 90, {
          robe: col, cape: col2 === WHITE ? "#c8d8ff" : col2, hat: "crown", long: queen, beard: queen ? null : WHITE,
          hair: queen ? "#e2a93a" : "#b8b8b8", armR: [20, -16], armL: [-18, 6], trim: GOLD
        }) +
        at(85, 46, 1.2, EMB[suit]) + (queen ? C(17, 82, 3.2, PINK) + L(17, 85, 17, 96, DKG, 1.4) : C(17, 80, 4.4, GOLD) + L(12.6, 80, 21.4, 80, RED, 1));
    }
    return s;
  };

  const draw = c => {
    const u = c.id;
    let inner;
    if (c.arcana === "major") inner = MAJ[c.number](u);
    else if (c.rank === 1) inner = ace(u, c.suit);
    else if (c.rank <= 10) inner = pips(u, c.suit, c.rank);
    else inner = court(u, c.suit, c.rank);
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
      `stroke="${O}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
  };

  // The gold-foil cat's eye ("The Artist"): used as the card back; title = true adds the name banner.
  draw.artist = (title = false) =>
    `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke="#2a1636" stroke-width="0">` +
    `${artistArt(title ? "artist-t" : "artist", title)}</svg>`;
  return draw;
})();
