// ===== Configuración =====
// Enlace de la app en la App Store. Cambia el número por el "ID de Apple" de la app
// (App Store Connect → tu app → Información de la app → ID de Apple).
const APP_STORE_URL = "https://apps.apple.com/app/idXXXXXXXXXX";
const SUPPORT_EMAIL = "titanestudiosorg@gmail.com";

// ===== Idioma =====
const TEXTS = window.WC87_TEXTS;
const NAMES = window.WC87_LANGS;

function detectLang() {
  const param = new URLSearchParams(location.search).get("lang");
  if (param && TEXTS[param]) return param;
  try {
    const saved = localStorage.getItem("counter-lang");
    if (saved && TEXTS[saved]) return saved;
  } catch (e) {}
  for (const raw of navigator.languages || [navigator.language || "en"]) {
    const l = raw.toLowerCase();
    if (l.startsWith("pt")) return l.includes("br") ? "pt-BR" : "pt-PT";
    if (l.startsWith("zh")) return "zh-Hans";
    const base = l.split("-")[0];
    if (TEXTS[base]) return base;
  }
  return "en";
}

function applyLang(lang) {
  const t = TEXTS[lang] || TEXTS.en;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
  const titleKey = document.body.dataset.title;
  if (titleKey && t[titleKey]) {
    document.title = titleKey === "meta_home" ? "Counter 87" : `${t[titleKey]} · Counter 87`;
  }
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", t.meta_home);
  // Los enlaces internos conservan el idioma elegido
  document.querySelectorAll("a[data-page]").forEach(a => {
    a.href = `${a.dataset.page}?lang=${encodeURIComponent(lang)}`;
  });
}

function setupLangSelect(current) {
  const sel = document.querySelector(".lang");
  if (!sel) return;
  for (const [code, name] of Object.entries(NAMES)) {
    const o = document.createElement("option");
    o.value = code; o.textContent = name;
    if (code === current) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener("change", () => {
    const lang = sel.value;
    try { localStorage.setItem("counter-lang", lang); } catch (e) {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLang(lang);
  });
}

// ===== Enlaces =====
function setupLinks() {
  document.querySelectorAll("[data-appstore]").forEach(a => { a.href = APP_STORE_URL; });
  document.querySelectorAll("[data-mail]").forEach(a => {
    a.href = `mailto:${SUPPORT_EMAIL}?subject=Counter%2087`;
  });
  document.querySelectorAll("[data-mail-text]").forEach(el => { el.textContent = SUPPORT_EMAIL; });
}

// ===== Aparición al hacer scroll =====
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
}

// ===== Contador animado del reloj =====
function setupWatchDemo() {
  const num = document.querySelector(".cnum"), plus = document.querySelector(".plus");
  if (!num) return;
  const clock = document.querySelector(".clock");
  if (clock) { const d = new Date(); clock.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; }
  let n = 124;
  num.textContent = n;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  (async function loop() {
    while (true) {
      await sleep(850);
      plus.classList.add("pressed"); setTimeout(() => plus.classList.remove("pressed"), 160);
      n++; if (n > 140) n = 124;
      num.textContent = n; num.classList.add("bump"); setTimeout(() => num.classList.remove("bump"), 160);
    }
  })();
}

// ===== Inicio =====
const LANG = detectLang();
setupLangSelect(LANG);
applyLang(LANG);
setupLinks();
setupReveal();
setupWatchDemo();
document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
