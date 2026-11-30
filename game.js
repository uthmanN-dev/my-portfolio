/* =====================================================================
   EXPLORE MODE: a small top-down game built on the content in data.js.
   You normally don't need to edit this file: add certs, skills, modules,
   projects or education in data.js and they appear in the game too.
   ===================================================================== */
(() => {
  "use strict";

  const T = 32;              // tile size in pixels
  const MW = 48, MH = 36;    // map size in tiles
  const WW = MW * T, WH = MH * T;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- MAP ---------------- */
  const ROOMS = [
    { id: "lobby",     name: "Lobby",              hint: "About me & contact",         x: 19, y: 14, w: 10, h: 8,  floor: "#17212c", accent: "#3ddc97" },
    { id: "vault",     name: "Certification Vault", hint: "Licenses & certifications", x: 15, y: 2,  w: 18, h: 8,  floor: "#1c1a2a", accent: "#b78cff" },
    { id: "armory",    name: "Skills Armory",      hint: "Tools & skills by category", x: 2,  y: 13, w: 13, h: 10, floor: "#14221e", accent: "#3ddc97" },
    { id: "library",   name: "Module Library",     hint: "Diploma modules",            x: 33, y: 13, w: 13, h: 10, floor: "#211f1a", accent: "#f5b74a" },
    { id: "archive",   name: "Education Archive",  hint: "Education & CCA",            x: 18, y: 26, w: 12, h: 8,  floor: "#191f2e", accent: "#4cc2ff" },
    { id: "forensics", name: "Forensics Lab",      hint: "Digital forensics project",  x: 2,  y: 26, w: 13, h: 8,  floor: "#1d2224", accent: "#ff6b6b" },
    { id: "netops",    name: "Network Ops Centre", hint: "Networking project",         x: 33, y: 26, w: 13, h: 8,  floor: "#141e2b", accent: "#4cc2ff" },
  ];
  const R = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
  // [x, y, w, h] corridors joining the rooms
  const CORRIDORS = [[23, 10, 2, 4], [15, 17, 4, 2], [29, 17, 4, 2], [23, 22, 2, 4], [15, 29, 3, 2], [30, 29, 3, 2], [7, 23, 2, 3], [38, 23, 2, 3]];

  const grid = new Uint8Array(MW * MH);          // 1 = walkable floor
  const roomGrid = new Array(MW * MH).fill(null);
  for (const r of ROOMS) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { grid[y * MW + x] = 1; roomGrid[y * MW + x] = r; }
  for (const [cx, cy, cw, ch] of CORRIDORS) for (let y = cy; y < cy + ch; y++) for (let x = cx; x < cx + cw; x++) grid[y * MW + x] = 1;
  const inMap = (tx, ty) => tx >= 0 && ty >= 0 && tx < MW && ty < MH;
  const isFloor = (tx, ty) => inMap(tx, ty) && grid[ty * MW + tx] === 1;
  const roomAt = (px, py) => { const tx = Math.floor(px / T), ty = Math.floor(py / T); return inMap(tx, ty) ? roomGrid[ty * MW + tx] : null; };

  /* ---------------- OBJECTS ---------------- */
  const objects = [];
  function add(o) {
    o.x = o.tx * T; o.y = o.ty * T;
    o.solid = o.solid !== false;
    objects.push(o);
    return o;
  }
  // Spread n items evenly across a room, wrapping onto extra rows
  function spread(room, n, ty, maxCols = 8) {
    const out = [], cols = Math.max(1, Math.min(n, maxCols));
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
      const step = (room.w - 1) / inRow;
      out.push([room.x + 0.5 + step * (col + 0.5), ty + row * 2.6]);
    }
    return out;
  }

  const CAT_COLORS = { Forensics: "#ff6b6b", SOC: "#f5b74a", Networking: "#4cc2ff", Systems: "#3ddc97", Data: "#e0c341" };

  // Certifications -> pedestals in the vault
  const certItems = [...IN_PROGRESS.map((c) => ({ ...c, progress: true })), ...CERTS];
  spread(R.vault, certItems.length, R.vault.y + 2.6, 8).forEach(([tx, ty], i) => {
    const c = certItems[i];
    add({ id: "cert:" + c.name, type: "pedestal", tx, ty, w: 26, h: 14, top: 66, title: c.name, data: c, discover: true, panel: () => certPanel(c) });
  });

  // Skills -> one terminal per category, plus a whiteboard of generic skills
  const cats = [...new Set(SKILLS.map((s) => s.cat))];
  spread(R.armory, cats.length, R.armory.y + 2.4, 6).forEach(([tx, ty], i) => {
    const cat = cats[i];
    add({ id: "skills:" + cat, type: "terminal", tx, ty, w: 28, h: 14, top: 48, title: cat + " toolkit", label: cat, color: CAT_COLORS[cat] || "#3ddc97", discover: true, panel: () => skillPanel(cat) });
  });
  add({ id: "soft", type: "whiteboard", tx: R.armory.x + 3, ty: R.armory.y + 6.8, w: 44, h: 10, top: 44, title: "Generic skills", discover: true, panel: softPanel });

  // Modules -> bookshelves in the library
  spread(R.library, MODULES.length, R.library.y + 2.4, 4).forEach(([tx, ty], i) => {
    const m = MODULES[i];
    add({ id: "module:" + m.name, type: "bookshelf", tx, ty, w: 56, h: 16, top: 54, title: m.name, seed: i * 7 + 3, discover: true, panel: () => modulePanel(m) });
  });
  add({ id: "deco:table", type: "readtable", tx: R.library.x + 9.5, ty: R.library.y + 6.6, w: 52, h: 14, top: 22, decor: true });

  // Education -> filing cabinets (and an archery target for the CCA)
  spread(R.archive, EDUCATION.length, R.archive.y + 2.4, 6).forEach(([tx, ty], i) => {
    const e = EDUCATION[i];
    const cca = e.kind === "cca";
    add({ id: "edu:" + e.title, type: cca ? "target" : "cabinet", tx, ty, w: 24, h: cca ? 10 : 14, top: cca ? 44 : 38, title: e.title, discover: true, panel: () => eduPanel(e) });
  });

  // Projects -> workstations in their labs
  const projectSpots = { forensics: [[R.forensics.x + 9.5, R.forensics.y + 2.4], [R.forensics.x + 9.5, R.forensics.y + 5.6]], network: [[R.netops.x + 8.5, R.netops.y + 2.6], [R.netops.x + 8.5, R.netops.y + 5.6]] };
  PROJECTS.forEach((p) => {
    const kind = p.kind === "network" ? "network" : "forensics";
    const spot = projectSpots[kind].shift();
    if (!spot) return;
    add({ id: "project:" + p.name, type: "workstation", kind, tx: spot[0], ty: spot[1], w: 64, h: 16, top: 50, title: p.name, discover: true, panel: () => projectPanel(p) });
  });
  add({ id: "deco:evidence", type: "evidence", tx: R.forensics.x + 3, ty: R.forensics.y + 5.4, w: 52, h: 14, top: 28, decor: true });
  [0.5, 1.5, 2.5, 9.5, 10.5, 11.5].forEach((dx, i) => add({ id: "deco:rack" + i, type: "rack", tx: R.netops.x + dx + 0.5, ty: R.netops.y + 0.75, w: 26, h: 14, top: 50, decor: true, seed: i }));

  // Lobby
  add({ id: "about", type: "sign", tx: R.lobby.x + 1.6, ty: R.lobby.y + 1.2, w: 22, h: 8, top: 44, title: "About me", discover: true, panel: aboutPanel });
  add({ id: "contact", type: "mailbox", tx: R.lobby.x + 8.2, ty: R.lobby.y + 1.2, w: 16, h: 8, top: 38, title: "Contact me", discover: true, panel: contactPanel });
  add({ id: "exit", type: "portal", tx: R.lobby.x + 1.6, ty: R.lobby.y + 6.6, w: 30, h: 10, top: 46, title: "Classic site", action: () => (location.href = "index.html") });
  add({ id: "deco:plant1", type: "plant", tx: R.lobby.x + 9.4, ty: R.lobby.y + 7.4, w: 14, h: 8, top: 34, decor: true });
  add({ id: "deco:plant2", type: "plant", tx: R.vault.x + 0.6, ty: R.vault.y + 0.7, w: 14, h: 8, top: 34, decor: true });
  add({ id: "deco:plant3", type: "plant", tx: R.vault.x + R.vault.w - 0.6, ty: R.vault.y + 0.7, w: 14, h: 8, top: 34, decor: true });

  const discoverables = objects.filter((o) => o.discover);

  /* ---------------- SAVED PROGRESS ---------------- */
  const SAVE_KEY = "uthman-portfolio-found";
  let found = new Set();
  try { found = new Set(JSON.parse(localStorage.getItem(SAVE_KEY) || "[]")); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify([...found])); } catch (e) { /* ignore */ } };

  /* ---------------- PANELS (content) ---------------- */
  const pills = (arr) => `<div class="meta-row">${arr.map(([t, cls]) => `<span class="pill ${cls || ""}">${esc(t)}</span>`).join("")}</div>`;

  function certPanel(c) {
    if (c.progress) return {
      kicker: "Certification · in progress", title: c.name,
      html: pills([[c.issuer], ["IN PROGRESS", "warn"]]) +
        `<p>I'm currently working through the <b>${esc(c.issuer)} ${esc(c.name)}</b> to build hands-on blue-team skills: packet analysis with Wireshark, log investigation, phishing analysis and incident triage.</p>`,
    };
    return {
      kicker: "Certification", title: c.name,
      html: pills([[c.issuer], ["Issued " + c.date, "ok"]]) +
        (c.url ? `<div class="btn-row"><a class="btn primary" href="${esc(c.url)}" target="_blank" rel="noopener">Show credential ↗</a></div>` : `<p>Credential verified on LinkedIn.</p>`),
    };
  }
  function skillPanel(cat) {
    const list = SKILLS.filter((s) => s.cat === cat);
    return {
      kicker: "Skills Armory", title: cat + " toolkit",
      html: `<ul class="skill-list">${list.map((s) => `<li><b>${esc(s.name)}</b><br>${esc(s.desc)}<small>// ${esc(s.src)}</small></li>`).join("")}</ul>`,
    };
  }
  function softPanel() {
    return {
      kicker: "Skills Armory", title: "Generic skills",
      html: `<ul class="skill-list">${SOFT_SKILLS.map((s) => `<li><b>${esc(s.name)}</b><br>${esc(s.desc)}</li>`).join("")}</ul>`,
    };
  }
  function modulePanel(m) {
    return {
      kicker: "Diploma module", title: m.name,
      html: pills([[m.tag]]) + `<p>${esc(m.desc)}</p><p><b>What I learnt</b></p><ul>${m.learnt.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`,
    };
  }
  function eduPanel(e) {
    return {
      kicker: e.kind === "cca" ? "Co-curricular activity" : "Education", title: e.title,
      html: pills([[e.when], [e.where]]) + `<p>${esc(e.text)}</p>`,
    };
  }
  function projectPanel(p) {
    return {
      kicker: "Project · " + p.tag, title: p.name,
      html: pills([[p.date]]) + `<p>${esc(p.summary)}</p><ul>${p.points.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join("")}</ul>` +
        `<div class="chips">${p.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`,
    };
  }
  function aboutPanel() {
    return {
      kicker: "About me", title: PROFILE.name,
      html: pills([["Diploma in CDF · Temasek Polytechnic"], ["CGPA 3.28", "ok"], ["Graduating 2028"]]) + PROFILE.about.map((p) => `<p>${esc(p)}</p>`).join(""),
    };
  }
  function contactPanel() {
    return {
      kicker: "Contact", title: "Let's connect",
      html: `<p>I'm open to internship opportunities in digital forensics, incident response and SOC operations.</p>
        <div class="btn-row"><a class="btn primary" href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>
        <a class="btn" href="${esc(PROFILE.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a></div>`,
    };
  }

  /* ---------------- PRE-RENDERED MAP ---------------- */
  const mapCanvas = document.createElement("canvas");
  function buildMap() {
    mapCanvas.width = WW; mapCanvas.height = WH;
    const c = mapCanvas.getContext("2d");
    c.fillStyle = "#06090d"; c.fillRect(0, 0, WW, WH);
    // faint dots in the void
    c.fillStyle = "rgba(76,194,255,.07)";
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if ((x * 7 + y * 13) % 5 === 0) c.fillRect(x * T + 15, y * T + 15, 2, 2);

    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      const px = tx * T, py = ty * T;
      if (isFloor(tx, ty)) {
        const room = roomGrid[ty * MW + tx];
        c.fillStyle = room ? room.floor : "#121922";
        c.fillRect(px, py, T, T);
        if ((tx + ty) % 2 === 0) { c.fillStyle = "rgba(255,255,255,.018)"; c.fillRect(px, py, T, T); }
        c.strokeStyle = "rgba(255,255,255,.035)"; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
        if (!room) { c.fillStyle = "rgba(61,220,151,.12)"; c.fillRect(px + 14, py + 14, 4, 4); } // corridor guide lights
      } else {
        let near = false;
        for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (isFloor(tx + dx, ty + dy)) { near = true; break; }
        if (!near) continue;
        c.fillStyle = "#121a24"; c.fillRect(px, py, T, T);
        if (isFloor(tx, ty + 1)) { // front face of a wall (pseudo-3D)
          const below = roomGrid[(ty + 1) * MW + tx];
          c.fillStyle = "#223143"; c.fillRect(px, py + 12, T, T - 12);
          c.fillStyle = "#2b3d52"; c.fillRect(px, py + 12, T, 3);
          c.fillStyle = below ? below.accent : "#3ddc97"; c.globalAlpha = 0.35; c.fillRect(px, py + T - 3, T, 2); c.globalAlpha = 1;
          if (tx % 3 === 0) { c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(px, py + 15, 1, T - 15); }
        } else {
          c.fillStyle = "#1a2532"; c.fillRect(px, py, T, 2);
        }
      }
    }

    // Room details
    const v = R.vault; // carpet runner
    c.fillStyle = "rgba(183,140,255,.10)"; c.fillRect((v.x + 1) * T, (v.y + 5) * T, (v.w - 2) * T, T * 1.2);
    c.fillStyle = "rgba(183,140,255,.25)"; c.fillRect((v.x + 1) * T, (v.y + 5) * T, (v.w - 2) * T, 2); c.fillRect((v.x + 1) * T, (v.y + 6.2) * T - 2, (v.w - 2) * T, 2);
    const lib = R.library; // rug
    c.fillStyle = "rgba(245,183,74,.08)"; c.fillRect((lib.x + 2) * T, (lib.y + 5) * T, (lib.w - 4) * T, 3 * T);
    c.strokeStyle = "rgba(245,183,74,.25)"; c.lineWidth = 2; c.strokeRect((lib.x + 2) * T + 4, (lib.y + 5) * T + 4, (lib.w - 4) * T - 8, 3 * T - 8);
    const l = R.lobby; // emblem
    const ex = (l.x + l.w / 2) * T, ey = (l.y + l.h / 2) * T + 8;
    c.strokeStyle = "rgba(61,220,151,.25)"; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, 46, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.arc(ex, ey, 38, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "rgba(61,220,151,.35)"; c.font = "700 22px 'JetBrains Mono', monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("~/", ex, ey);
    const f = R.forensics; // hazard tape
    for (let i = 0; i < f.w; i++) { c.fillStyle = i % 2 ? "rgba(245,183,74,.25)" : "rgba(10,10,10,.3)"; c.fillRect((f.x + i) * T, (f.y + f.h) * T - 6, T, 6); }

    // Room names painted on the floor
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    for (const r of ROOMS) {
      c.font = "700 13px 'JetBrains Mono', monospace";
      c.fillStyle = r.accent; c.globalAlpha = 0.55;
      c.fillText(r.name.toUpperCase(), r.x * T + 10, (r.y + r.h) * T - 12);
      c.globalAlpha = 1;
    }
  }

  /* ---------------- SPRITES ---------------- */
  function box(c, x, y, w, h, fill, r = 3) {
    c.fillStyle = fill; c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
    c.fill();
  }
  function shadow(c, x, y, rx, ry = rx * 0.35) { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  function text(c, s, x, y, font, fill, align = "center") { c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); }

  const DRAW = {
    pedestal(c, o, t) {
      const x = o.x, b = o.y + o.h / 2, d = o.data;
      shadow(c, x, b - 2, 16);
      box(c, x - 14, b - 10, 28, 10, "#3a4456", 2);
      box(c, x - 12, b - 14, 24, 5, "#4b576b", 2);
      box(c, x - 8, b - 31, 16, 18, "#2c3545", 1);
      box(c, x - 11, b - 35, 22, 5, "#4b576b", 2);
      const by = b - 52 + Math.sin(t * 2 + x * 0.05) * 2.5;
      const g = c.createRadialGradient(x, by, 2, x, by, 24);
      g.addColorStop(0, d.progress ? "rgba(245,183,74,.45)" : hexA(d.color, 0.45)); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, by, 24, 0, Math.PI * 2); c.fill();
      box(c, x - 12, by - 12, 24, 24, d.color, 6);
      if (d.progress) {
        c.save(); c.setLineDash([4, 3]); c.lineDashOffset = -t * 12; c.strokeStyle = "#f5b74a"; c.lineWidth = 2;
        c.beginPath(); c.roundRect ? c.roundRect(x - 14, by - 14, 28, 28, 7) : c.rect(x - 14, by - 14, 28, 28); c.stroke(); c.restore();
      }
      text(c, d.logo, x, by + 1, "700 11px 'JetBrains Mono', monospace", "#fff");
    },
    terminal(c, o, t) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 17);
      box(c, x - 15, b - 13, 30, 13, "#2a3342", 2);
      box(c, x - 15, b - 13, 30, 3, "#3a4659", 2);
      box(c, x - 2, b - 18, 4, 6, "#3a4659", 0);
      box(c, x - 13, b - 38, 26, 21, "#3a4659", 3);
      box(c, x - 11, b - 36, 22, 16, "#071014", 2);
      c.fillStyle = o.color;
      for (let i = 0; i < 4; i++) {
        const len = 6 + ((Math.floor(t * 3) + i * 5) % 11);
        c.globalAlpha = 0.85; c.fillRect(x - 9, b - 34 + i * 4, len, 2);
      }
      c.globalAlpha = 1;
      text(c, o.label.toUpperCase(), x, b - 46, "700 9px 'JetBrains Mono', monospace", o.color);
    },
    whiteboard(c, o) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 22);
      c.fillStyle = "#6b7788"; c.fillRect(x - 18, b - 14, 3, 14); c.fillRect(x + 15, b - 14, 3, 14);
      box(c, x - 23, b - 38, 46, 26, "#9aa7b6", 3);
      box(c, x - 21, b - 36, 42, 22, "#eef2f6", 2);
      c.fillStyle = "#3ddc97"; c.fillRect(x - 17, b - 32, 18, 2);
      c.fillStyle = "#4cc2ff"; c.fillRect(x - 17, b - 27, 26, 2);
      c.fillStyle = "#ff6b6b"; c.fillRect(x - 17, b - 22, 14, 2);
      c.strokeStyle = "#f5b74a"; c.lineWidth = 2; c.beginPath(); c.arc(x + 11, b - 27, 5, 0, Math.PI * 2); c.stroke();
    },
    bookshelf(c, o) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 30);
      box(c, x - 28, b - 50, 56, 50, "#5a3d22", 3);
      box(c, x - 25, b - 47, 50, 44, "#2e1f12", 1);
      const cols = ["#ff6b6b", "#4cc2ff", "#3ddc97", "#f5b74a", "#b78cff", "#e6edf3", "#ff9f6b"];
      for (let s = 0; s < 3; s++) {
        const sy = b - 47 + s * 15;
        let bx = x - 24, k = o.seed + s * 3;
        while (bx < x + 22) {
          const bw = 4 + (k % 3), bh = 10 + (k % 4);
          c.fillStyle = cols[k % cols.length]; c.fillRect(bx, sy + 14 - bh, bw, bh);
          bx += bw + 1; k = (k * 5 + 3) % 97;
        }
        c.fillStyle = "#6e4b2b"; c.fillRect(x - 25, sy + 13, 50, 2);
      }
    },
    readtable(c, o) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b, 28);
      box(c, x - 26, b - 18, 52, 12, "#6e4b2b", 3);
      c.fillStyle = "#4a321c"; c.fillRect(x - 22, b - 7, 4, 7); c.fillRect(x + 18, b - 7, 4, 7);
      box(c, x - 14, b - 21, 12, 6, "#e6edf3", 1); box(c, x + 4, b - 20, 10, 5, "#4cc2ff", 1);
    },
    cabinet(c, o) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 14);
      box(c, x - 12, b - 34, 24, 34, "#4a5566", 3);
      for (let i = 0; i < 3; i++) {
        box(c, x - 10, b - 32 + i * 10.5, 20, 9, "#5b687b", 2);
        c.fillStyle = "#c8d2de"; c.fillRect(x - 4, b - 28 + i * 10.5, 8, 2);
      }
    },
    target(c, o) {
      const x = o.x, b = o.y + o.h / 2, cy = b - 26;
      shadow(c, x, b - 1, 14);
      c.fillStyle = "#6e4b2b"; c.fillRect(x - 10, b - 14, 3, 14); c.fillRect(x + 7, b - 14, 3, 14);
      [["#e6edf3", 14], ["#1b1b1b", 11.5], ["#4cc2ff", 9], ["#ff4d4d", 6.3], ["#f5d742", 3.5]].forEach(([col, r]) => {
        c.fillStyle = col; c.beginPath(); c.arc(x, cy, r, 0, Math.PI * 2); c.fill();
      });
      c.strokeStyle = "#8b5a2b"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, cy - 1); c.lineTo(x + 14, cy - 9); c.stroke();
      c.fillStyle = "#e6edf3"; c.fillRect(x + 13, cy - 12, 3, 4);
    },
    workstation(c, o, t) {
      const x = o.x, b = o.y + o.h / 2, net = o.kind === "network";
      shadow(c, x, b - 1, 34);
      box(c, x - 32, b - 17, 64, 17, "#2a3342", 3);
      box(c, x - 32, b - 17, 64, 4, "#3a4659", 3);
      for (const mx of [-15, 15]) {
        box(c, x + mx - 2, b - 22, 4, 6, "#3a4659", 0);
        box(c, x + mx - 14, b - 44, 28, 23, "#3a4659", 3);
        box(c, x + mx - 12, b - 42, 24, 18, "#071014", 2);
      }
      if (net) {
        const nodes = [[-21, -37], [-9, -37], [-15, -29], [9, -37], [21, -37], [15, -29]];
        c.strokeStyle = "rgba(76,194,255,.7)"; c.lineWidth = 1; c.beginPath();
        c.moveTo(x - 21, b - 37); c.lineTo(x - 15, b - 29); c.lineTo(x - 9, b - 37);
        c.moveTo(x + 9, b - 37); c.lineTo(x + 15, b - 29); c.lineTo(x + 21, b - 37); c.stroke();
        nodes.forEach(([nx, ny], i) => { c.fillStyle = (Math.floor(t * 2) + i) % 3 ? "#4cc2ff" : "#3ddc97"; c.fillRect(x + nx - 2, b + ny - 2, 4, 4); });
      } else {
        c.fillStyle = "#ff6b6b";
        for (let i = 0; i < 4; i++) c.fillRect(x - 25, b - 39 + i * 4, 6 + ((i * 7 + Math.floor(t * 2)) % 14), 2);
        c.fillStyle = "#3ddc97"; c.fillRect(x + 5, b - 39, 20, 2);
        c.strokeStyle = "#f5b74a"; c.lineWidth = 2; c.beginPath(); c.arc(x + 14, b - 31, 4, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.moveTo(x + 17, b - 28); c.lineTo(x + 21, b - 25); c.stroke();
      }
      box(c, x - 8, b - 15, 16, 4, "#566377", 1);
    },
    evidence(c, o) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b, 28);
      box(c, x - 26, b - 20, 52, 13, "#3a4456", 3);
      c.fillStyle = "#2c3545"; c.fillRect(x - 22, b - 8, 4, 8); c.fillRect(x + 18, b - 8, 4, 8);
      box(c, x - 20, b - 26, 13, 10, "rgba(220,235,255,.55)", 2); c.fillStyle = "#ff6b6b"; c.fillRect(x - 20, b - 26, 13, 2);
      box(c, x - 3, b - 24, 10, 8, "rgba(220,235,255,.55)", 2); c.fillStyle = "#ff6b6b"; c.fillRect(x - 3, b - 24, 10, 2);
      box(c, x + 10, b - 25, 10, 6, "#1b1b1b", 1); c.fillStyle = "#3ddc97"; c.fillRect(x + 12, b - 23, 3, 2);
    },
    rack(c, o, t) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 14);
      box(c, x - 12, b - 52, 24, 52, "#10161e", 2);
      c.strokeStyle = "#2b3b4e"; c.lineWidth = 1; c.strokeRect(x - 11.5, b - 51.5, 23, 51);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = "#1b2633"; c.fillRect(x - 9, b - 48 + i * 7, 18, 5);
        const on = Math.sin(t * (3 + i) + o.seed * 2 + i) > -0.2;
        c.fillStyle = on ? (i % 3 ? "#3ddc97" : "#f5b74a") : "#22303f"; c.fillRect(x + 5, b - 47 + i * 7, 2, 2);
      }
    },
    sign(c, o) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 12);
      c.fillStyle = "#4a321c"; c.fillRect(x - 2, b - 22, 4, 22);
      box(c, x - 22, b - 42, 44, 22, "#6e4b2b", 3);
      box(c, x - 20, b - 40, 40, 18, "#8a5f37", 2);
      text(c, "ABOUT", x, b - 31, "700 10px 'JetBrains Mono', monospace", "#f6e7cf");
    },
    mailbox(c, o, t) {
      const x = o.x, b = o.y + o.h / 2;
      shadow(c, x, b - 1, 10);
      c.fillStyle = "#3a4456"; c.fillRect(x - 2, b - 18, 4, 18);
      box(c, x - 11, b - 34, 22, 17, "#2f80c8", 5);
      box(c, x - 7, b - 29, 14, 9, "#e6edf3", 1);
      c.strokeStyle = "#2f80c8"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 7, b - 29); c.lineTo(x, b - 24); c.lineTo(x + 7, b - 29); c.stroke();
      const up = Math.sin(t * 3) > 0;
      c.fillStyle = "#ff6b6b"; c.fillRect(x + 11, up ? b - 36 : b - 30, 3, 8);
    },
    portal(c, o, t) {
      const x = o.x, b = o.y + o.h / 2, cy = b - 22;
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = i === 1 ? "rgba(76,194,255,.8)" : "rgba(183,140,255,.75)";
        c.lineWidth = 3 - i * 0.6;
        c.beginPath(); c.ellipse(x, cy, 15 - i * 3, 20 - i * 4, 0, t * (1.5 + i) , t * (1.5 + i) + Math.PI * 1.4); c.stroke();
      }
      const g = c.createRadialGradient(x, cy, 1, x, cy, 18);
      g.addColorStop(0, "rgba(183,140,255,.55)"); g.addColorStop(1, "rgba(183,140,255,0)");
      c.fillStyle = g; c.beginPath(); c.ellipse(x, cy, 16, 21, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(183,140,255,.35)"; c.beginPath(); c.ellipse(x, b - 2, 16, 4, 0, 0, Math.PI * 2); c.fill();
      text(c, "CLASSIC SITE", x, b - 50, "700 9px 'JetBrains Mono', monospace", "#b78cff");
    },
    plant(c, o, t) {
      const x = o.x, b = o.y + o.h / 2, sway = Math.sin(t * 1.5 + x) * 1.2;
      shadow(c, x, b - 1, 9);
      box(c, x - 7, b - 12, 14, 12, "#8a5f37", 2);
      c.fillStyle = "#2f9e6a";
      [[-5, -20, 6], [5, -21, 6], [0, -27, 7], [-2, -16, 5], [3, -15, 5]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx + sway, b + dy, r, 0, Math.PI * 2); c.fill(); });
      c.fillStyle = "#3ddc97"; c.beginPath(); c.arc(x + sway, b - 29, 3, 0, Math.PI * 2); c.fill();
    },
  };
  function hexA(hex, a) {
    const n = parseInt(hex.replace("#", ""), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function drawPlayer(c, p, t) {
    const x = p.x, b = p.y + 5;
    const moving = p.moving, ph = p.walk;
    const bob = moving ? Math.abs(Math.sin(ph * 2)) * -1.5 : Math.sin(t * 2) * 0.5;
    shadow(c, x, b, 10);
    // legs
    const l1 = moving ? Math.sin(ph * 2) * 3 : 0;
    c.fillStyle = "#1f2a3a";
    c.fillRect(x - 5, b - 9 + Math.max(0, l1) * -0.4, 4, 8);
    c.fillRect(x + 1, b - 9 + Math.max(0, -l1) * -0.4, 4, 8);
    c.fillStyle = "#0b0f14"; c.fillRect(x - 6, b - 2 + (l1 > 0 ? -1 : 0), 5, 2); c.fillRect(x + 1, b - 2 + (l1 < 0 ? -1 : 0), 5, 2);
    // body (hoodie)
    const by = b - 22 + bob;
    box(c, x - 8, by, 16, 14, "#2c9b6e", 4);
    c.fillStyle = "#227a57"; c.fillRect(x - 8, by + 10, 16, 3);
    // arms swing
    const a = moving ? Math.sin(ph * 2) * 2.5 : 0;
    if (p.dir !== "up") { c.fillStyle = "#227a57"; c.fillRect(x - 10, by + 2 + a, 3, 9); c.fillRect(x + 7, by + 2 - a, 3, 9); }
    if (p.dir === "down") { c.fillStyle = "#e6edf3"; c.fillRect(x - 1, by + 3, 2, 5); }
    // head
    const hy = by - 7;
    c.fillStyle = "#c98d5f"; c.beginPath(); c.arc(x, hy, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a1410";
    if (p.dir === "up") { c.beginPath(); c.arc(x, hy, 7.2, 0, Math.PI * 2); c.fill(); }
    else { c.beginPath(); c.arc(x, hy - 2, 7.2, Math.PI, 0); c.fill(); c.fillRect(x - 7, hy - 3, 14, 2); }
    // headphones band
    c.fillStyle = "#3ddc97"; c.fillRect(x - 8, hy - 1, 2, 5); c.fillRect(x + 6, hy - 1, 2, 5);
    // eyes
    c.fillStyle = "#0b0f14";
    if (p.dir === "down") { c.fillRect(x - 3, hy + 1, 2, 2); c.fillRect(x + 1, hy + 1, 2, 2); }
    else if (p.dir === "left") c.fillRect(x - 4, hy + 1, 2, 2);
    else if (p.dir === "right") c.fillRect(x + 2, hy + 1, 2, 2);
  }

  /* ---------------- STATE ---------------- */
  const canvas = $("#game"), ctx = canvas.getContext("2d");
  const mini = $("#minimap"), mctx = mini.getContext("2d");
  const player = { x: (R.lobby.x + R.lobby.w / 2) * T, y: (R.lobby.y + 4.6) * T, dir: "down", moving: false, walk: 0 };
  const keys = new Set();
  const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  let started = false, panelOpen = false, nearObj = null, currentRoom = null, celebrated = false;
  let scale = 1, dpr = 1, vw = 0, vh = 0, cam = { x: 0, y: 0 };
  const particles = [];
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    // phones show ~11 tiles across; larger screens ~20 tiles
    scale = vw < 700 ? clamp(vw / (11 * T), 0.9, 1.3) : clamp(Math.min(vw / (20 * T), vh / (13 * T)), 0.9, 2.2);
    const mScale = vw < 600 ? 2.5 : 4;
    mini.width = MW * mScale * dpr; mini.height = MH * mScale * dpr;
    mini.style.width = MW * mScale + "px"; mini.style.height = MH * mScale + "px";
    mini.dataset.s = mScale;
  }

  /* ---------------- MOVEMENT & COLLISION ---------------- */
  const HW = 8, HH = 5; // player feet hitbox half-size
  function blocked(x, y) {
    const x0 = x - HW, x1 = x + HW, y0 = y - HH, y1 = y + HH;
    for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) if (!isFloor(Math.floor(cx / T), Math.floor(cy / T))) return true;
    for (const o of objects) {
      if (!o.solid) continue;
      if (x1 > o.x - o.w / 2 && x0 < o.x + o.w / 2 && y1 > o.y - o.h / 2 && y0 < o.y + o.h / 2) return true;
    }
    return false;
  }
  function distToObj(o) {
    const cx = clamp(player.x, o.x - o.w / 2, o.x + o.w / 2), cy = clamp(player.y, o.y - o.h / 2, o.y + o.h / 2);
    return Math.hypot(player.x - cx, player.y - cy);
  }

  function update(dt) {
    let mx = 0, my = 0;
    if (started && !panelOpen) {
      if (keys.has("ArrowLeft") || keys.has("a")) mx -= 1;
      if (keys.has("ArrowRight") || keys.has("d")) mx += 1;
      if (keys.has("ArrowUp") || keys.has("w")) my -= 1;
      if (keys.has("ArrowDown") || keys.has("s")) my += 1;
      if (joy.active) { mx += joy.dx; my += joy.dy; }
    }
    const len = Math.hypot(mx, my);
    player.moving = len > 0.15;
    if (player.moving) {
      const run = keys.has("Shift") || (joy.active && len > 0.95);
      const speed = (run ? 250 : 150) * Math.min(1, len);
      mx /= len; my /= len;
      const nx = player.x + mx * speed * dt, ny = player.y + my * speed * dt;
      if (!blocked(nx, player.y)) player.x = nx;
      if (!blocked(player.x, ny)) player.y = ny;
      player.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? "left" : "right") : (my < 0 ? "up" : "down");
      player.walk += dt * (run ? 9 : 6);
    }

    // nearest interactable
    nearObj = null; let best = 30;
    for (const o of objects) {
      if (o.decor) continue;
      const d = distToObj(o);
      if (d < best) { best = d; nearObj = o; }
    }
    $("#action-btn").classList.toggle("ready", !!nearObj);

    // room change toast
    const r = roomAt(player.x, player.y);
    if (r && r !== currentRoom) {
      currentRoom = r;
      if (started) {
        const inRoom = discoverables.filter((o) => roomAt(o.x, o.y) === r);
        const got = inRoom.filter((o) => found.has(o.id)).length;
        toast(`${r.name}<small>${esc(r.hint)}${inRoom.length ? ` · ${got}/${inRoom.length} found` : ""}</small>`);
      }
    }

    // camera
    // camera may drift a little past the map edges so the HUD never covers objects
    const viewW = vw / scale, viewH = vh / scale, PAD = 3 * T;
    const tx = WW + 2 * PAD <= viewW ? (WW - viewW) / 2 : clamp(player.x - viewW / 2, -PAD, WW - viewW + PAD);
    const ty = WH + 2 * PAD <= viewH ? (WH - viewH) / 2 : clamp(player.y - 20 - viewH / 2, -PAD, WH - viewH + PAD);
    const k = reduceMotion ? 1 : 1 - Math.pow(0.0005, dt);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  /* ---------------- RENDER ---------------- */
  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#06090d"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = dpr * scale;
    ctx.setTransform(s, 0, 0, s, Math.round(-cam.x * s), Math.round(-cam.y * s));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mapCanvas, 0, 0);

    // depth-sorted objects + player
    const drawList = objects.map((o) => ({ y: o.y + o.h / 2, fn: () => DRAW[o.type](ctx, o, t) }));
    drawList.push({ y: player.y + 5, fn: () => drawPlayer(ctx, player, t) });
    drawList.sort((a, b) => a.y - b.y).forEach((d) => d.fn());

    // markers above discoverables
    for (const o of discoverables) {
      if (o === nearObj) continue;
      const mx = o.x, my = o.y + o.h / 2 - o.top - 10;
      if (found.has(o.id)) {
        ctx.globalAlpha = 0.75;
        box(ctx, mx - 7, my - 7, 14, 14, "#173a2c", 4);
        text(ctx, "✓", mx, my + 1, "700 10px 'JetBrains Mono', monospace", "#3ddc97");
        ctx.globalAlpha = 1;
      } else {
        const bounce = reduceMotion ? 0 : Math.sin(t * 4 + o.x) * 3;
        box(ctx, mx - 8, my - 9 + bounce, 16, 18, "#f5b74a", 5);
        text(ctx, "!", mx, my + 1 + bounce, "700 12px 'JetBrains Mono', monospace", "#1a1204");
      }
    }

    // particles
    for (const p of particles) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }
    ctx.globalAlpha = 1;

    // interaction prompt
    if (nearObj && !panelOpen && started) {
      const o = nearObj, px = o.x, py = o.y + o.h / 2 - o.top - 16;
      const key = isTouch ? "TAP E" : "E";
      const label = o.title.length > 34 ? o.title.slice(0, 32) + "…" : o.title;
      ctx.font = "600 11px Inter, sans-serif";
      const w = ctx.measureText(label).width + 44;
      box(ctx, px - w / 2, py - 12, w, 24, "rgba(11,15,20,.92)", 6);
      ctx.strokeStyle = "#3ddc97"; ctx.lineWidth = 1; ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(px - w / 2 + 0.5, py - 11.5, w - 1, 23, 6) : ctx.rect(px - w / 2, py - 12, w, 24); ctx.stroke();
      const kw = isTouch ? 30 : 16;
      box(ctx, px - w / 2 + 5, py - 7, kw, 14, "#3ddc97", 3);
      text(ctx, key, px - w / 2 + 5 + kw / 2, py, "700 9px 'JetBrains Mono', monospace", "#04140d");
      text(ctx, label, px - w / 2 + kw + 11, py, "600 11px Inter, sans-serif", "#e6edf3", "left");
    }

    renderMinimap(t);
  }

  function renderMinimap(t) {
    const ms = +mini.dataset.s * dpr;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, mini.width, mini.height);
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      if (!grid[ty * MW + tx]) continue;
      const r = roomGrid[ty * MW + tx];
      mctx.fillStyle = r ? (r === currentRoom ? hexA(r.accent, 0.45) : hexA(r.accent, 0.2)) : "rgba(139,155,176,.18)";
      mctx.fillRect(tx * ms, ty * ms, ms, ms);
    }
    for (const o of discoverables) {
      mctx.fillStyle = found.has(o.id) ? "#3ddc97" : "#f5b74a";
      mctx.fillRect(o.x / T * ms - ms / 2, o.y / T * ms - ms / 2, ms, ms);
    }
    const pulse = 1 + Math.sin(t * 5) * 0.3;
    mctx.fillStyle = "#fff"; mctx.beginPath(); mctx.arc(player.x / T * ms, player.y / T * ms, ms * 0.9 * pulse, 0, Math.PI * 2); mctx.fill();
  }

  /* ---------------- UI ---------------- */
  let toastTimer;
  function toast(html, ms = 2200) {
    const el = $("#toast");
    el.innerHTML = html; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  }
  function updateProgress() {
    const n = discoverables.filter((o) => found.has(o.id)).length;
    $("#found-text").textContent = `Found ${n} / ${discoverables.length}`;
    $("#found-bar").style.width = (n / discoverables.length) * 100 + "%";
    return n;
  }

  function interact() {
    if (!started) return;
    if (panelOpen) return closePanel();
    if (!nearObj) return;
    if (nearObj.action) return nearObj.action();
    const p = nearObj.panel();
    $("#panel-kicker").textContent = p.kicker;
    $("#panel-title").textContent = p.title;
    $("#panel-body").innerHTML = p.html;
    $("#panel-wrap").hidden = false;
    panelOpen = true;
    keys.clear();
    $("#panel-close").focus({ preventScroll: true });
    if (nearObj.discover && !found.has(nearObj.id)) {
      found.add(nearObj.id); save();
      burst(nearObj.x, nearObj.y + nearObj.h / 2 - nearObj.top, 18);
      const n = updateProgress();
      if (n === discoverables.length && !celebrated) celebrated = "pending";
    }
  }
  function closePanel() {
    $("#panel-wrap").hidden = true;
    panelOpen = false;
    canvas.focus({ preventScroll: true });
    if (celebrated === "pending") {
      celebrated = true;
      for (let i = 0; i < 4; i++) setTimeout(() => burst(player.x + (Math.random() - 0.5) * 120, player.y - 60, 30), i * 220);
      toast(`🏆 You found everything!<small>Thanks for exploring. Drop by the mailbox in the Lobby to get in touch.</small>`, 5000);
    }
  }
  function burst(x, y, n) {
    if (reduceMotion) return;
    const cols = ["#3ddc97", "#4cc2ff", "#f5b74a", "#b78cff", "#ff6b6b"];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: 0.7 + Math.random() * 0.5, c: cols[i % cols.length] });
    }
  }

  function fastTravel(room) {
    const cx = (room.x + room.w / 2) * T;
    for (const dy of [1.5, 2.5, 3.5, 0.5]) for (const dx of [0, -1, 1, -2, 2, -3, 3]) {
      const x = cx + dx * T, y = (room.y + room.h - dy) * T;
      if (!blocked(x, y)) { player.x = x; player.y = y; player.dir = "up"; return; }
    }
  }

  /* ---------------- INPUT ---------------- */
  const KEYMAP = { W: "w", A: "a", S: "s", D: "d" };
  window.addEventListener("keydown", (e) => {
    const k = KEYMAP[e.key] || e.key;
    if (!started) { if (k === "Enter") start(); return; }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) e.preventDefault();
    if (k === "Escape") { if (panelOpen) closePanel(); return; }
    if (k === "e" || k === "E" || k === " " || (k === "Enter" && !panelOpen)) {
      if (e.repeat) return;
      if (k === "Enter" && document.activeElement && document.activeElement.tagName === "A") return;
      e.preventDefault();
      return interact();
    }
    if (!panelOpen) keys.add(k.length === 1 ? k.toLowerCase() : k);
  });
  window.addEventListener("keyup", (e) => { const k = KEYMAP[e.key] || e.key; keys.delete(k.length === 1 ? k.toLowerCase() : k); });
  window.addEventListener("blur", () => keys.clear());

  $("#panel-close").addEventListener("click", closePanel);
  $("#panel-wrap").addEventListener("click", (e) => { if (e.target.id === "panel-wrap") closePanel(); });
  $("#action-btn").addEventListener("click", interact);

  mini.addEventListener("click", (e) => {
    if (!started || panelOpen) return;
    const rect = mini.getBoundingClientRect(), s = +mini.dataset.s;
    const tx = Math.floor((e.clientX - rect.left) / s), ty = Math.floor((e.clientY - rect.top) / s);
    let room = inMap(tx, ty) ? roomGrid[ty * MW + tx] : null;
    if (!room) { // pick the closest room to the click
      let bd = Infinity;
      for (const r of ROOMS) { const d = Math.hypot(r.x + r.w / 2 - tx, r.y + r.h / 2 - ty); if (d < bd) { bd = d; room = r; } }
    }
    fastTravel(room);
  });

  // Touch joystick: press and drag anywhere on the game area
  const joyEl = $("#joy"), knob = $("#joy-knob");
  canvas.addEventListener("pointerdown", (e) => {
    if (!started || panelOpen || e.pointerType === "mouse") return;
    joy.active = true; joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = joy.dy = 0;
    joyEl.style.left = e.clientX + "px"; joyEl.style.top = e.clientY + "px"; joyEl.hidden = false;
    knob.style.transform = "translate(0,0)";
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!joy.active || e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
    const d = Math.hypot(dx, dy), max = 45;
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    joy.dx = dx / max; joy.dy = dy / max;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  const endJoy = (e) => { if (e.pointerId !== joy.id) return; joy.active = false; joy.dx = joy.dy = 0; joyEl.hidden = true; };
  canvas.addEventListener("pointerup", endJoy);
  canvas.addEventListener("pointercancel", endJoy);

  function start() {
    if (started) return;
    started = true;
    $("#intro").hidden = true;
    if (isTouch) $("#action-btn").hidden = false;
    canvas.tabIndex = 0; canvas.focus({ preventScroll: true });
    currentRoom = null;
  }
  $("#start-btn").addEventListener("click", start);

  /* ---------------- LOOP ---------------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    render(now / 1000);
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  updateProgress();
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => {
    buildMap();
    cam.x = player.x - vw / scale / 2; cam.y = player.y - vh / scale / 2;
    requestAnimationFrame(frame);
  });
  $("#start-btn").focus({ preventScroll: true });
})();
