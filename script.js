/* =====================================================================
   RENDERING for index.html (your content lives in data.js)
   ===================================================================== */

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Generic skills
$("#soft-grid").innerHTML = SOFT_SKILLS.map((s) => `
  <div class="card"><h4>${esc(s.name)}</h4><p>${esc(s.desc)}</p></div>`).join("");

// Projects
$("#projects-grid").innerHTML = PROJECTS.map((p) => `
  <article class="project card">
    <div class="project-head">
      <span class="tag${p.kind === "network" ? " net" : ""}">${esc(p.tag)}</span>
      <span class="date">${esc(p.date)}</span>
    </div>
    <h3>${esc(p.name)}</h3>
    <p>${esc(p.summary)}</p>
    <ul class="bullets">${p.points.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join("")}</ul>
    <div class="chips">${p.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
  </article>`).join("");

// Education timeline
$("#timeline").innerHTML = EDUCATION.map((e) => `
  <li>
    <span class="when">${esc(e.when)}</span>
    <h3>${esc(e.title)}</h3>
    <p class="where">${esc(e.where)}</p>
    <p>${esc(e.text)}</p>
  </li>`).join("");

// Contact links
$("#email-link").href = "mailto:" + PROFILE.email;
$("#email-link").textContent = PROFILE.email;
$("#linkedin-link").href = PROFILE.linkedin;

// Skills + filters
const cats = ["All", ...new Set(SKILLS.map((s) => s.cat))];
function renderSkills(cat) {
  $("#skills-grid").innerHTML = SKILLS.filter((s) => cat === "All" || s.cat === cat)
    .map((s) => `
      <div class="card skill">
        <div class="top"><b>${esc(s.name)}</b><span class="cat">${esc(s.cat)}</span></div>
        <p>${esc(s.desc)}</p>
        <span class="src">// ${esc(s.src)}</span>
      </div>`).join("");
  document.querySelectorAll(".filter").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
}
$("#skill-filters").innerHTML = cats.map((c) => `<button class="filter" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
$("#skill-filters").addEventListener("click", (e) => {
  const b = e.target.closest(".filter");
  if (b) renderSkills(b.dataset.cat);
});
renderSkills("All");

// Modules
$("#modules-grid").innerHTML = MODULES.map((m) => `
  <div class="card module">
    <span class="code">${esc(m.tag)}</span>
    <h3>${esc(m.name)}</h3>
    <p>${esc(m.desc)}</p>
    <ul>${m.learnt.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
  </div>`).join("");

// Certifications
const certCard = (c, progress) => `
  <div class="card cert${progress ? " progress" : ""}">
    <div class="cert-logo" style="background:${c.color}">${esc(c.logo)}</div>
    <div>
      <h3>${esc(c.name)}</h3>
      <p class="issuer">${esc(c.issuer)}</p>
      <div class="meta">
        ${progress ? `<span class="badge">IN PROGRESS</span>` : `<span class="issued">Issued ${esc(c.date)}</span>`}
        ${c.url ? `<a class="link" href="${esc(c.url)}" target="_blank" rel="noopener">Show credential ↗</a>` : ""}
      </div>
    </div>
  </div>`;
$("#certs-grid").innerHTML = IN_PROGRESS.map((c) => certCard(c, true)).join("") + CERTS.map((c) => certCard(c, false)).join("");

// Terminal typing effect
const LINES = [
  ["c", "$ whoami"],
  ["", "nur_uthman  // CDF student @ Temasek Polytechnic"],
  ["c", "$ cat focus.txt"],
  ["", "digital forensics · incident response · SOC"],
  ["c", "$ ls ./tools"],
  ["k", "FTK  Autopsy  HxD  Wireshark  Kali  PacketTracer"],
  ["c", "$ md5sum evidence.dd"],
  ["", "verified ✔ bit-for-bit copy, hash match"],
  ["c", "$ tryhackme --path soc-level-1 --status"],
  ["w", "[in progress] building blue-team skills..."],
];
const term = $("#term");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function lineHTML([cls, text]) { return cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text); }
if (reduce) {
  term.innerHTML = LINES.map(lineHTML).join("\n") + "\n<span class=\"cursor\"></span>";
} else {
  let i = 0, j = 0, done = "";
  (function type() {
    if (i >= LINES.length) { term.innerHTML = done + '<span class="cursor"></span>'; return; }
    const [cls, text] = LINES[i];
    const isCmd = text.startsWith("$");
    if (!isCmd) { done += lineHTML(LINES[i]) + "\n"; i++; term.innerHTML = done + '<span class="cursor"></span>'; return setTimeout(type, 220); }
    j++;
    term.innerHTML = done + lineHTML([cls, text.slice(0, j)]) + '<span class="cursor"></span>';
    if (j >= text.length) { done += lineHTML(LINES[i]) + "\n"; i++; j = 0; return setTimeout(type, 260); }
    setTimeout(type, 38);
  })();
}

// Mobile nav
const toggle = $(".nav-toggle"), links = $(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.addEventListener("click", (e) => { if (e.target.tagName === "A") links.classList.remove("open"); });

// Active nav link + reveal on scroll
const navMap = {};
links.querySelectorAll("a").forEach((a) => (navMap[a.getAttribute("href").slice(1)] = a));
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add("in");
      Object.values(navMap).forEach((a) => a.classList.remove("active"));
      navMap[en.target.id]?.classList.add("active");
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); } });
}, { threshold: 0.08 });
document.querySelectorAll(".section").forEach((s) => { s.classList.add("reveal"); revealIO.observe(s); io.observe(s); });

$("#year").textContent = new Date().getFullYear();
