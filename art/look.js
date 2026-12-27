// THE LOADING SCREEN. The plugin's own poster while the phone looks for it, and its own small figure walking a road of paper tiles: each tile is a piece of the way that is really behind us.
// Look.open (id) at the start; Look.to (0..1, words) as things happen; Look.wait (title, words) when it has to wait; Look.away() when the plugin's page is up. A name nobody knows gets the plain poster.
window.Look = (function () {
  "use strict";
  const OLIVE = "#4a4e48", PUTTY = "#ece9e1", INK = "#1c1c1b", RED = "#d94e28", AMBER = "#e8a838", BLUE = "#2b5b84", CREAM = "#f7f5ee", C = { red: RED, amber: AMBER, blue: BLUE, olive: OLIVE, ink: INK, cream: CREAM, putty: PUTTY }, PI = Math.PI;
  const ROAD = { red: BLUE, amber: BLUE, blue: AMBER, olive: AMBER, ink: AMBER, cream: RED, putty: RED }, N = 12;
  // how each figure gets along: hop (the rest), roll, swim (a slow wave), slide, stamp (one tile at a time)
  const GAIT = {}; "SKIPSTONE BASEMENT SEASICK MAUSOLEUM SOAK LANTERN RHUBARB HAMMOCK SAPLING APPARITION DOORBELL MANNEQUIN SCAFFOLD FLOODLIGHT KINDLING HEARSAY JALOUSIE FACSIMILE PLUGHOLE TAXIDERMY OUTLAST CUCKOO".split (" ").forEach (n => GAIT[n] = "swim"); "CATAPULT SNOWBALL RUBBLE PINWHEEL GOBSTOPPER HOPSCOTCH TINFOIL PLYWOOD HECKLER ROUNDABOUT".split (" ").forEach (n => GAIT[n] = "roll"); "DODGEM PRETZEL COMPOST".split (" ").forEach (n => GAIT[n] = "slide"); "KNOTHOLE MOLASSES WALLOP CAGEWORK".split (" ").forEach (n => GAIT[n] = "stamp");
  let id = "", name = "", color = "red", box, cv, g, goal = 0, at = 0, stuck = false, gone = false, t0 = performance.now(), last = t0, title = "", words = "";
  const clamp = (v, a = 0, b = 1) => Math.min (b, Math.max (a, v)), ease = u => u * u * (3 - 2 * u), rnd = i => { const x = Math.sin (i * 91.7 + 3.1) * 43758.5; return x - Math.floor (x); };
  const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach ((q, i) => i ? g.lineTo (q[0], q[1]) : g.moveTo (q[0], q[1])); g.closePath(); g.fill(); }, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc (x, y, Math.max (0, r), 0, 2 * PI); g.fill(); };
  const TALL = '"Futura-CondensedExtraBold",LabTall,Impact,sans-serif', SANS = 'Futura,LabSans,"Century Gothic",sans-serif', put = (s, x, y, z, c, al = "left", f = SANS, w = "700 ") => { g.font = w + z + "px " + f; g.textAlign = al; g.fillStyle = c; g.fillText (s, x, y); return g.measureText (s).width; };
  const fitted = (s, z, wide, f, w = "400 ") => { g.font = w + z + "px " + f; return Math.min (z, z * wide / g.measureText (s).width); };

  // the poster for a plugin this page has no pictures of: the phone and the target from the code's own card
  function plain (w, h) {
    const t = performance.now() / 1000, x = w * .5, y = h * .4, r = Math.min (w, h) * .42; g.fillStyle = C[color]; g.fillRect (0, 0, w, h);
    [CREAM, AMBER, CREAM, RED].forEach ((c, k) => { const q = r * (1 - .24 * k), o = []; for (let i = 0; i < 40; i++) { const a = 2 * PI * i / 40, s = q * (1 + .025 * Math.sin (a * 5 + k * 2 + t * .5)); o.push ([x + s * Math.cos (a), y + s * Math.sin (a)]); } poly (o, c); });
    g.save(); g.translate (x, y + r * .1); g.rotate (-.12 + .05 * Math.sin (t * 1.6)); const a = r * .42, b = r * .8; g.fillStyle = INK; g.fillRect (-a, -b, 2 * a, 2 * b); g.fillStyle = CREAM; g.fillRect (-a * .82, -b * .82, a * 1.64, b * 1.5); [[-.4, -.5], [.4, -.5], [-.4, 0], [.4, 0]].forEach ((p, i) => { const X = p[0] * a, Y = p[1] * b, v = t * (i % 2 ? -.7 : .9) + i; dot (X, Y, a * .28, i ? INK : RED); g.strokeStyle = CREAM; g.lineWidth = 3; g.beginPath(); g.moveTo (X, Y); g.lineTo (X + a * .26 * Math.sin (v), Y - a * .26 * Math.cos (v)); g.stroke(); }); g.fillStyle = BLUE; g.fillRect (-a * .6, b * .36, a * 1.2 * (.5 + .4 * Math.sin (t)), b * .1); g.fillStyle = AMBER; g.fillRect (-a * .6, b * .52, a * 1.2 * (.5 - .3 * Math.sin (t * .8)), b * .1); g.restore();
    const z = fitted (name, Math.min (h * .15, 76), w * .88, TALL); g.fillStyle = INK; g.fillRect (0, h - z * 1.35, w, z * 1.35); put (name, w / 2, h - z * .3, z, CREAM, "center", TALL, "400 ");
  }
  // the moment before the plugin's own pictures are here: its name on its colour
  function bare (w, h) { g.fillStyle = C[color]; g.fillRect (0, 0, w, h); const z = fitted (name, h * .4, w * .88, TALL); put (name, w / 2, h - z * .3, z, color === "cream" || color === "amber" ? INK : CREAM, "center", TALL, "400 "); }
  function lines (wide) { const o = []; let l = ""; if (!words) return o; g.font = "500 15px " + SANS; for (const v of words.split (" ")) { if (l && g.measureText (l + v).width > wide) { o.push (l.trim()); l = ""; } l += v + " "; } o.push (l.trim()); return o; }
  function road (x0, y0, w, h, t) {      // the road: N crooked tiles, laid as we go; the figure stands on the newest
    const L = window.LOADING, g0 = L && L.ground && L.ground(), ground = g0 ? C[g0] : ROAD[color], ink = ground === AMBER || ground === CREAM || ground === PUTTY ? INK : CREAM, laid = ground === AMBER ? [RED, INK, CREAM] : ground === RED ? [AMBER, CREAM, INK] : ground === CREAM || ground === PUTTY ? [RED, BLUE, AMBER] : ground === INK ? [AMBER, RED, CREAM] : [AMBER, CREAM, RED]; g.fillStyle = ground; g.fillRect (x0, y0, w, h);
    const low = h < 150, z = Math.min (h * .34, 58), pad = 14, X = x0 + pad, W = w - 2 * pad, s = W / N, base = y0 + h - (low ? 16 : 22), th = Math.min (20, h * .13), top = base - th, p = at * N;
    for (let i = 0; i < N; i++) { const f = clamp (p - i), a = X + i * s + 2, b = X + (i + 1) * s - 2, k = [rnd (i) * 3, rnd (i + 20) * 3, rnd (i + 40) * 3, rnd (i + 60) * 3]; g.globalAlpha = .22; poly ([[a, top + k[0]], [b, top + k[1]], [b, base - k[2]], [a, base - k[3]]], ink); g.globalAlpha = 1; if (f > 0) { const d = (1 - ease (f)) * -10, e = a + (b - a) * f; poly ([[a, top + k[0] + d], [e, top + k[1] + d], [e, base - k[2] + d], [a, base - k[3] + d]], laid[i % 3]); } }
    const r = Math.min (h * .19, 30), gait = GAIT[name] || "hop", moving = Math.abs (goal - at) > .002 && !stuck, px = clamp (X + at * W, X + r, X + W - r), hop = gait === "hop" ? Math.abs (Math.sin (p * PI)) * r * .7 : gait === "swim" ? r * .3 + r * .25 * Math.sin (t * 2.4) : gait === "stamp" ? Math.max (0, Math.sin (p * PI)) * r * .5 : 0, idle = stuck ? Math.abs (Math.sin (t * 3)) * r * .35 : 0, lean = gait === "roll" ? at * 22 : gait === "hop" ? .13 * Math.sin (p * PI * 2) : stuck ? .12 * Math.sin (t * 3) : 0;
    g.save(); g.beginPath(); g.rect (x0, y0, w, h); g.clip(); g.translate (px, top - r * .95 - hop - idle); g.rotate (lean); if (L && L.figure) L.figure (g, 0, 0, r, ground === CREAM ? INK : ink, moving); else { dot (0, 0, r, INK); dot (0, 0, r * .72, RED); g.strokeStyle = CREAM; g.lineWidth = 3; g.beginPath(); g.moveTo (0, -r * .2); g.lineTo (0, -r * .9); g.stroke(); } g.restore();
    const num = stuck ? "" : Math.round (at * 100) + "", nw = num ? put (num, X + W, y0 + 37, 36, ink, "right", TALL, "400 ") : 0, room = W - nw - 14; put (title.toUpperCase(), X, y0 + 29, fitted (title.toUpperCase(), 17, room, SANS, "700 "), ink);
    lines (W - nw - 14).forEach ((s, i) => put (s, X, y0 + 48 + 18 * i, 15, ink, "left", SANS, "500 "));
  }
  let bad = 0; function draw() {
    if (gone) return; requestAnimationFrame (draw); const now = performance.now(), dt = Math.min (.1, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    if (!stuck || at < goal - .1) at += clamp (goal - at, 0, dt * (goal >= 1 ? 3.2 : .55 + (goal - at))); 
    const w = cv.clientWidth, h = cv.clientHeight, k = Math.min (3, Math.ceil (devicePixelRatio || 1)); if (!w || !h) return; if (cv.width !== Math.round (w * k) || cv.height !== Math.round (h * k)) { cv.width = Math.round (w * k); cv.height = Math.round (h * k); } g.setTransform (k, 0, 0, k, 0, 0); g.fillStyle = INK; g.fillRect (0, 0, w, h);
    const cs = getComputedStyle (box), m = 10, a = parseFloat (cs.paddingTop) || 0, b = parseFloat (cs.paddingBottom) || 0, l = parseFloat (cs.paddingLeft) || 0, r = parseFloat (cs.paddingRight) || 0, wide = w > h * 1.15, X = l + m, Y = a + m, W = w - l - r - 2 * m, H = h - a - b - 2 * m;
    const R = Math.round (wide ? Math.min (150, H * .42) : clamp (H * .24, 150, 200)) + 18 * lines (W - 42).length, L = window.LOADING, own = L && L.paint && !bad, z = own ? fitted (name, wide ? Math.min (64, H * .17) : Math.min (104, H * .14), W * .94, TALL) : 0, seen = own && (L.named() || (g.save(), (() => { try { L.paint (g, W, H * .7); } catch {} }) (), g.restore(), L.named())), sheet = seen ? Math.max (0, seen.h - seen.top) : 0, more = own ? Math.max (0, z * .75 + 18 - sheet) : 0, pw = W, ph = Math.round (H - R - 8 - more);
    g.save(); g.translate (X, Y); if (own) { try { L.paint (g, pw, ph); } catch (e) { bad = 1; console.log ("loading picture", e); g.setTransform (k, 0, 0, k, 0, 0); g.translate (X, Y); plain (pw, ph); } if (!bad) put (name, pw / 2, ph + more - 8, z, CREAM, "center", TALL, "400 "); } else { g.beginPath(); g.rect (0, 0, pw, ph); g.clip(); if (id && !bad && t < 6) bare (pw, ph); else plain (pw, ph); } g.restore(); road (X, Y + H - R, W, R, t);
  }
  return {
    known: x => { const n = window.LOADING_NAMES || {}, p = (x || "").split ("-")[0]; return n[p] ? [p, ...n[p]] : null; },
    open (peer) {
      box = document.getElementById ("look"); cv = box.querySelector ("canvas"); g = cv.getContext ("2d"); const k = this.known (peer); [id, name, color] = k ? [k[3] || k[0], k[1], k[2]] : ["", (peer.split ("-")[0] || "plugin").toUpperCase(), "blue"]; box.hidden = false; this.said = document.getElementById ("lookSay");
      if (k) { const s = document.createElement ("script"); s.src = "art/" + id + ".js"; document.head.appendChild (s); } draw(); return name;
    },
    name: () => name,
    to (v, a, b) { goal = Math.max (goal, v); if (v >= 1) goal = 1; stuck = false; if (a !== undefined) { title = a; words = b || ""; if (this.said) this.said.textContent = name + ": " + a + " " + words; } },
    wait (a, b) { stuck = true; title = a; words = b || ""; if (this.said) this.said.textContent = name + ": " + a + " " + words; },
    /** the page underneath is ready: the last tiles, then the sheet is pulled up in strips */
    away (ready) {
      if (gone || !box) return; goal = 1; stuck = false; const start = performance.now(), go = () => { const late = performance.now() - start; if (!gone && late < 4000 && (at < .995 || !ready())) return setTimeout (go, 40); if (gone) return; gone = true;
        const still = matchMedia ("(prefers-reduced-motion: reduce)").matches; if (still) return box.remove(); const w = box.clientWidth, n = 6, hold = document.createElement ("div"); hold.style.cssText = "position:fixed;inset:0;z-index:99;pointer-events:none;overflow:hidden"; const im = cv;
        for (let i = 0; i < n; i++) { const s = document.createElement ("canvas"), a = Math.round (im.width * i / n), b = Math.round (im.width * (i + 1) / n); s.width = b - a; s.height = im.height; s.getContext ("2d").drawImage (im, -a, 0); s.style.cssText = `position:absolute;top:0;left:${a / im.width * 100}%;width:${(b - a) / im.width * 100 + .1}%;height:100%;transition:transform .3s cubic-bezier(.6,0,.9,.5) ${i * 35}ms`; hold.appendChild (s); }
        document.documentElement.appendChild (hold); box.remove(); hold.offsetWidth; for (const s of hold.children) s.style.transform = "translateY(-101%)"; setTimeout (() => hold.remove(), 700); }; go();
    }
  };
})();
