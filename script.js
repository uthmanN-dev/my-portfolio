/* =====================================================================
   EDIT YOUR CONTENT HERE
   Add skills, modules or certifications by adding items to these lists.
   ===================================================================== */

const SKILLS = [
  // Forensics
  { name: "FTK (Forensic Toolkit)", cat: "Forensics", desc: "Acquire and analyse artefacts from disk images for investigations.", src: "Forensics in Digital Security" },
  { name: "Autopsy", cat: "Forensics", desc: "Browse file systems, recover deleted files and build activity timelines.", src: "Forensics in Digital Security" },
  { name: "HxD Hex Editor", cat: "Forensics", desc: "Inspect raw bytes and verify file signatures against extensions.", src: "Forensics in Digital Security" },
  { name: "Steganalysis", cat: "Forensics", desc: "Detect and extract hidden payloads with StegDetect, StegBreak and JPHSWIN.", src: "Forensics case analysis" },
  { name: "Registry analysis", cat: "Forensics", desc: "Reconstruct program installs and user activity from Windows registry hives.", src: "Forensics case analysis" },
  { name: "Evidence integrity", cat: "Forensics", desc: "Hash-verify (MD5) bit-for-bit images before examination.", src: "Forensics case analysis" },

  // Security operations
  { name: "Wireshark", cat: "SOC", desc: "Capture and investigate network packets to spot suspicious traffic.", src: "TryHackMe SOC Level 1" },
  { name: "Incident triage", cat: "SOC", desc: "Investigate alerts and logs as a Level 1 SOC analyst.", src: "TryHackMe SOC Level 1 (in progress)" },
  { name: "Windows security", cat: "SOC", desc: "Windows 11 security features, policies and hardening.", src: "LinkedIn Learning" },

  // Networking
  { name: "Cisco Packet Tracer", cat: "Networking", desc: "Design, configure and test enterprise network topologies.", src: "Enterprise Networking" },
  { name: "OSPF routing", cat: "Networking", desc: "Multi-area OSPF across an enterprise topology.", src: "Enterprise Networking" },
  { name: "NAT / PAT & ACLs", cat: "Networking", desc: "Address translation controlled by access control lists.", src: "Enterprise Networking" },
  { name: "HSRP & SNMP", cat: "Networking", desc: "Gateway redundancy and network monitoring design.", src: "Enterprise Networking" },
  { name: "Device hardening", cat: "Networking", desc: "Secure router and switch configurations.", src: "Enterprise Networking" },

  // Systems
  { name: "Kali Linux", cat: "Systems", desc: "Security tooling for labs and case study analysis.", src: "Coursework" },
  { name: "Red Hat Enterprise Linux", cat: "Systems", desc: "Users, permissions, services and storage administration.", src: "Red Hat RH124" },
  { name: "Ubuntu", cat: "Systems", desc: "Linux command line and server setup.", src: "Server Administration & Security" },
  { name: "Windows 10/11", cat: "Systems", desc: "Administration and security configuration.", src: "Coursework" },

  // Data
  { name: "KNIME Analytics", cat: "Data", desc: "Build visual data workflows to clean and analyse datasets.", src: "KNIME certification" },
];

const MODULES = [
  {
    name: "Forensics in Digital Security",
    tag: "Digital Forensics",
    desc: "The forensic process from acquisition to reporting, with a focus on preserving evidence so findings hold up.",
    learnt: [
      "Imaging and hash verification for evidence integrity",
      "Artefact analysis with FTK and Autopsy",
      "File signature analysis with HxD",
      "Steganography detection and registry-based timelines",
    ],
  },
  {
    name: "Enterprise Networking",
    tag: "Networking",
    desc: "Designing and securing multi-site enterprise networks using Cisco technologies.",
    learnt: [
      "Multi-area OSPF routing",
      "NAT/PAT with access control lists",
      "Router and switch hardening",
      "HSRP redundancy and SNMP monitoring",
    ],
  },
  {
    name: "Server Administration & Security",
    tag: "Systems",
    desc: "Deploying, managing and securing Linux and Windows servers.",
    learnt: [
      "Linux system administration (complemented by Red Hat RH124)",
      "User, permission and service management",
      "Server hardening practices",
    ],
  },
  // Add more modules here, e.g.
  // { name: "Module name", tag: "Category", desc: "One-line summary.", learnt: ["Point 1", "Point 2"] },
];

// Paste your "Show credential" links into url: "" (leave empty to hide the link)
const CERTS = [
  { name: "Red Hat System Administration I (RH124 - RHA) - Ver. 9.3", issuer: "Red Hat", date: "Aug 2026", logo: "RH", color: "#ee0000", url: "" },
  { name: "Computer Hacking Forensics Investigator (CHFI) Cert Prep", issuer: "LinkedIn", date: "May 2026", logo: "in", color: "#0a66c2", url: "" },
  { name: "Linux Unhatched", issuer: "Cisco", date: "Apr 2026", logo: "CS", color: "#049fd9", url: "" },
  { name: "Windows 11: Security", issuer: "LinkedIn", date: "Jul 2025", logo: "in", color: "#0a66c2", url: "" },
  { name: "Basic Proficiency in KNIME Analytics Platform", issuer: "KNIME", date: "Aug 2025", logo: "KN", color: "#c9a800", url: "" },
  { name: "Introduction to Cybersecurity", issuer: "Cisco", date: "Feb 2025", logo: "CS", color: "#049fd9", url: "" },
];

const IN_PROGRESS = [
  { name: "SOC Level 1 Learning Path", issuer: "TryHackMe", logo: "TH", color: "#212c42" },
];

/* =====================================================================
   RENDERING (no need to edit below)
   ===================================================================== */

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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
