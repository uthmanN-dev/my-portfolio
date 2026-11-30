/* =====================================================================
   EDIT YOUR CONTENT HERE
   Everything in this file is used by BOTH the normal site (index.html)
   and the explore game (game.html). Change it once, both update.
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

const PROJECTS = [
  {
    name: "Digital Forensics Case Analysis",
    tag: "Digital Forensics",
    kind: "forensics",
    date: "Mar – May 2026",
    summary: "Examined a forensic disk image end to end to reconstruct a suspect's activity and uncover a hidden payload.",
    points: [
      ["Evidence integrity", "verified a bit-for-bit copy with an MD5 hash before any examination."],
      ["Steganography", "identified a hidden JPHide payload by checking file signatures and hashes, detected it with StegDetect, then attempted extraction with StegBreak and JPHSWIN."],
      ["Timeline reconstruction", "used registry artefacts to establish that TrueCrypt was installed before the related folder access and email exchanges."],
      ["Reporting", "separated verified facts from inferences in the final case report."],
    ],
    tools: ["FTK", "Autopsy", "HxD", "StegDetect", "StegBreak", "JPHSWIN", "Registry analysis", "MD5"],
  },
  {
    name: "Enterprise Network Configuration Lab",
    tag: "Networking",
    kind: "network",
    date: "Mar – May 2026",
    summary: "Designed and configured a multi-area enterprise topology in Cisco Packet Tracer, then hardened it.",
    points: [
      ["Routing", "set up multi-area OSPF across the enterprise topology."],
      ["NAT", "implemented PAT/NAT with an ACL and confirmed live translations."],
      ["Hardening", "secured router and switch configurations."],
      ["Resilience & visibility", "proposed SNMP monitoring and HSRP gateway redundancy."],
    ],
    tools: ["Packet Tracer", "OSPF", "PAT/NAT", "ACL", "HSRP", "SNMP", "Device hardening"],
  },
];

// kind: "school" | "cca" (the CCA shows up as an archery target in the game)
const EDUCATION = [
  { when: "Apr 2025 – May 2028", title: "Diploma in Cybersecurity & Digital Forensics", where: "Temasek Polytechnic", text: "Current CGPA 3.28.", kind: "school" },
  { when: "2025 – 2026", title: "Member, Archery CCA", where: "Temasek Polytechnic", text: "Balanced training with schoolwork and volunteered at the selection event for new members.", kind: "cca" },
  { when: "Jan 2023 – Dec 2024", title: "GCE 'O' Levels", where: "Madrasah Wak Tanjong Al-Islamiah", text: "7 credits, with distinctions in Science (Physics, Chemistry).", kind: "school" },
  { when: "Secondary school", title: "GCE 'N' Levels", where: "Madrasah Wak Tanjong Al-Islamiah", text: "3 credits, with distinctions in Mathematics and Malay.", kind: "school" },
];

const SOFT_SKILLS = [
  { name: "Time management", desc: "Balance archery CCA training with coursework and project deadlines." },
  { name: "Teamwork & communication", desc: "Assign roles and keep teammates aligned to deliver strong project outcomes." },
  { name: "Critical thinking", desc: "Separate verified facts from inferences when reporting forensic findings." },
  { name: "Documentation", desc: "Write clear case reports and configuration records others can follow." },
];

const PROFILE = {
  name: "Mohammad Nur Uthman Bin Norizham",
  email: "nuruthman05@gmail.com",
  linkedin: "https://www.linkedin.com/in/uthman-bin-norizham-57b67b373",
  about: [
    "I'm a Diploma in Cybersecurity & Digital Forensics student at Temasek Polytechnic (Apr 2025 – May 2028). I enjoy the investigative side of security: verifying evidence integrity, recovering what's hidden, and turning artefacts into a timeline that holds up.",
    "Outside class I'm working through TryHackMe's SOC Level 1 path to build hands-on blue-team skills in packet analysis, log investigation and incident triage.",
  ],
};
