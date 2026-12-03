// ---------- Helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- Theme toggle (remembers choice) ----------
const root = document.documentElement;
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
} catch (e) { /* storage unavailable */ }

$("#themeToggle").addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// ---------- Mobile menu ----------
const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
$$("#navLinks a").forEach(a => a.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", false);
}));

// ---------- Typing effect ----------
const phrases = [
  "full-stack web apps.",
  "clean Python backends.",
  "React interfaces.",
  "things that solve real problems."
];
const typedEl = $("#typed");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let pi = 0, ci = 0, deleting = false;

function type() {
  const word = phrases[pi];
  typedEl.textContent = word.slice(0, ci);
  if (!deleting && ci < word.length) { ci++; setTimeout(type, 70); }
  else if (!deleting) { deleting = true; setTimeout(type, 1600); }
  else if (ci > 0) { ci--; setTimeout(type, 35); }
  else { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(type, 300); }
}
if (reduceMotion) typedEl.textContent = phrases[0]; else type();

// ---------- Scroll reveal + counters ----------
function animateCount(el) {
  const target = +el.dataset.count;
  const duration = 1200;
  const start = performance.now();
  const tick = now => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    $$("[data-count]", entry.target).forEach(animateCount);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.15 });
$$(".reveal").forEach(el => revealObserver.observe(el));

// ---------- Nav: shadow on scroll, active link, back-to-top ----------
const nav = $("#nav");
const toTop = $("#toTop");
const sections = $$("main section[id]");
const links = $$("#navLinks a");

function onScroll() {
  nav.classList.toggle("scrolled", window.scrollY > 10);
  toTop.classList.toggle("show", window.scrollY > 600);

  let current = "";
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) current = s.id; });
  links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ---------- Project filter ----------
$("#filters").addEventListener("click", e => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  $$(".filter").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  $$(".project").forEach(p => p.classList.toggle("hide", f !== "all" && p.dataset.category !== f));
});

// ---------- Contact form (opens the visitor's email app) ----------
const EMAIL = "rabdulrahman0786@gmail.com"; // <- change this to your real email
const form = $("#contactForm");
const status = $("#formStatus");

form.addEventListener("submit", e => {
  e.preventDefault();
  const fields = [$("#name"), $("#email"), $("#message")];
  fields.forEach(f => f.classList.remove("invalid"));

  const bad = fields.filter(f => !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value)));
  if (bad.length) {
    bad.forEach(f => f.classList.add("invalid"));
    status.className = "form-status err";
    status.textContent = "Please fill in all fields with valid details.";
    return;
  }

  const subject = encodeURIComponent(`Portfolio message from ${$("#name").value.trim()}`);
  const body = encodeURIComponent(`${$("#message").value.trim()}\n\nReply to: ${$("#email").value.trim()}`);
  window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;

  status.className = "form-status ok";
  status.textContent = "Opening your email app…";
  form.reset();
});

// ---------- Footer year ----------
$("#year").textContent = new Date().getFullYear();
