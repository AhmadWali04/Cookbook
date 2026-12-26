/**
 * Recipe box: an open box with its lid tipped back, holding six index cards,
 * one for each meal type. The card under the pointer stands up and lifts; its
 * neighbours lean away, staggered outwards. At rest one card is left half
 * pulled, as if someone had just been cooking from it. A card's number is
 * punched on its tab; its name goes to the read-out. The slider is the stagger, in ms.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register,
} = HL;

const NAMES = ["dessert", "dinner", "breakfast", "sauce", "sides", "meal prep"];
const N = NAMES.length, W = 84, H = 52, G = 14, TW = 22, TH = 7, TABS = [6, 31, 56], TK = 1.4;
const REST = -12, BACK = -22, FWD = 19, LIFT = 17, MARK = 3, HALFWAY = 9;
const X0 = -5, X1 = W + 5, Y0 = -10, Y1 = (N - 1) * G + 11, WH = 30, WR = 5, WT = 2.4;
const LIDH = 54, LEAN = -16, LIDT = 5;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The lid, hinged on the back wall and tipped past upright: its outside, its opening, and the crease inside it. */
function lid(P) {
  const s = Math.sin(rad(LEAN)), c = Math.cos(rad(LEAN));
  const at = (d) => ([u, v]) => P(u, Y0 + v * s - d * c, WH + v * c + d * s);
  const shape = (b, r) => fillet([[X0 + b, b], [X1 - b, b], [X1 - b, LIDH - b], [X0 + b, LIDH - b]], [1, 1, r, r], 6);
  const front = shape(0, WR + 2).map(at(0)), back = shape(0, WR + 2).map(at(LIDT));
  return [[poly(hull(front.concat(back))), "sil"], [poly(front), "nf lo"], [poly(shape(WT, WR).map(at(0))), "nf"]];
}

/** The box, which never moves: `far` is painted before the cards, `near` after them. */
function box(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  // the frame that holds a paper label, screwed to the front
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(onFront(rrect(hx - 18, 9, hx + 18, 21, 2.5, 5))), "nf"],
    [poly(onFront(rrect(hx - 15.5, 11.2, hx + 15.5, 18.8, 1.2, 5))), "nf lo"],
  ];
  return { far, near };
}

/** Card i, back to front: its number (1 at the front), its tab, and its outline, upright in its own plane. */
function card(i) {
  const n = N - i, t0 = TABS[i % 3];
  const shape = fillet(
    [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
    [1, 1, 3.2, 1.8, 2.4, 2.4, 1.8, 3.2],
  );
  return { n, t0, shape };
}

/** Card i leaning th degrees and lifted by `lift`: its paths, and where its six punches sit. */
function pose(P, i, t0, shape, th, lift) {
  const yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
  const w = (u, v) => P(u, yb + v * s, v * c + lift);
  const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
  const punch = [];
  for (let k = 0; k < N; k++) punch.push(w(t0 + TW / 2 + ((k % 3) - 1) * 4, H + TH / 2 + (0.5 - Math.floor(k / 3)) * 2.8));
  return {
    back: poly(shape.map((p) => wb(p[0], p[1]))),
    face: poly(shape.map((p) => w(p[0], p[1]))),
    head: seg(w(6, H - 9), w(W - 6, H - 9)),
    rules: [H - 16, H - 23, H - 30].map((v) => seg(w(6, v), w(W - 6, v))).join(""),
    punch,
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // fitted to the box with its lid and a card lifted, so nothing leaves the frame in any pose
  const C = Cam(45, 0.5, 1.6), ly = Y0 + LIDH * Math.sin(rad(LEAN)) - LIDT, lz = WH + LIDH * Math.cos(rad(LEAN));
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, ly, lz], [X1, ly, lz], [X0, Y0, H + TH + LIFT]], 200, 166);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = box(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of lid(P)) mk("path", { d, class: cls }, g);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const cards = [];
  for (let i = 0; i < N; i++) {
    const { n, t0, shape } = card(i), up = i === MARK;
    const grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const head = mk("path", { class: "nf" }, grp), rules = mk("path", { class: "nf lo" }, grp);
    const punch = [];
    for (let k = 0; k < N; k++) punch.push(mk("circle", { r: 1.05, class: "dot " + (k === n - 1 ? "m" : "off") }, grp));
    cards.push({ n, t0, shape, back, face, head, rules, punch, a: tween(REST), z: tween(up ? HALFWAY : 0), was: "" });
    if (up) light(cards[i], true);
  }
  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  function light(cd, on) {
    cd.face.classList.toggle("hi", on); cd.head.classList.toggle("hi", on); cd.punch[cd.n - 1].classList.toggle("m", !on);
  }

  // hit bands: oblique strips along the RESTING top edges. They never move, and nothing draws them.
  const top = (i) => P(W / 2, i * G + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
  const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const HALF = W / 2 + 6, det = d[0] * ex[1] - d[1] * ex[0];

  /** The card whose band holds the point, in the band's own (s, r) coordinates; -1 outside. */
  function hit([x, y]) {
    const qx = x - c0[0], qy = y - c0[1];
    const s = (qx * ex[1] - qy * ex[0]) / det, r = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(r) > HALF || s < -0.6 || s > N + 1.5) return -1;
    return clamp(Math.round(s), 0, N - 1);
  }

  function draw(i, th, lift) {
    const cd = cards[i], key = th + "/" + lift;
    if (cd.was === key) return;
    cd.was = key;
    const q = pose(P, i, cd.t0, cd.shape, th, lift);
    cd.back.setAttribute("d", q.back);
    cd.face.setAttribute("d", q.face);
    cd.head.setAttribute("d", q.head);
    cd.rules.setAttribute("d", q.rules);
    cd.punch.forEach((el, k) => place(el, q.punch[k]));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    cards.forEach((cd, i) => { draw(i, tval(cd.a, now), tval(cd.z, now)); if (!tdone(cd.a, now) || !tdone(cd.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  /** Pulls card a (-1 puts them back). The stagger spreads out from the card pulled, or the one let go. */
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    cards.forEach((cd, i) => {
      const delay = Math.abs(i - from) * stag;
      tset(cd.a, a < 0 ? REST : i < a ? BACK : i > a ? FWD : 0, now, delay);
      tset(cd.z, a === i ? LIFT : a < 0 && i === MARK ? HALFWAY : 0, now, delay);
      light(cd, a < 0 ? i === MARK : i === a);
    });
    read.textContent = a < 0 ? "rest" : NAMES[cards[a].n - 1];
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "recipe-box",
  means: "An open recipe box: the card under the pointer stands up, and its neighbours lean away in turn.",
  rules: [1, 2, 5, 10],
  range: [0, 40, 90],
  tour: [[150, 190], [200, 140], [250, 120], null],
  mount,
});
