/* Capsules IA · internationalisation FR / EN, partagée par l'index et les capsules.
   - Langue : choix mémorisé (localStorage) > langue du navigateur (fr* → fr, sinon en).
   - ?lang=fr|en dans l'URL force la langue (et la mémorise).
   - Le français reste la source ; l'anglais est une surcouche (window.CAPSULE_EN dans chaque capsule).
   Expose window.I18N : { lang, t(clé, ...args), localize(CAPSULE, CAPSULE_EN), switcher(parent), onChange(fn) }. */
(function () {
  "use strict";
  const KEY = "capsules-ia-lang", LANGS = ["fr", "en"];

  const STRINGS = {
    fr: {
      "doc.title": "Avent IA · Zenika",
      "index.kicker": "24 portes · 1 capsule par jour · {mois}",
      "index.kickerTest": "24 portes · 1 capsule par jour · {mois} (test)",
      "index.lead": "Un calendrier de l'avent pour comprendre l'IA. Chaque jour de {mois}, une porte s'ouvre sur une capsule : un concept, quelques faits sourcés, deux minutes.",
      "index.h1": "Avent <span>IA</span>",
      "index.debug": "Debug", "index.openAll": "Tout ouvrir", "index.closeAll": "Tout refermer",
      "index.footer": "Capsules IA · Zenika",
      "index.surprise": "Surprise", "index.soon": "Une prochaine capsule se cache ici.",
      "index.pages": "{n} pages · {duree}",
      "index.doorN": "Porte {n}", "index.doorOpen": "Porte {n} ouverte", "index.doorOpenIt": "Ouvrir la porte {n}",
      "index.doorLocked": "Porte {n} verrouillée, ouverture le {n} {mois}",
      "index.open": "Ouvrir",
      "index.statOpened": "portes ouvertes", "index.statToOpen": "à ouvrir", "index.statCapsule": "capsule", "index.statCapsules": "capsules",
      "index.debugMsg": "Mode test : toutes les portes s'ouvrent, rien n'est mémorisé.",
      "index.countdown": "Les portes s'ouvrent à partir du <b>1er {mois}</b>{reste}.",
      "index.countdownDays": " : plus que <b>{n} jour{s}</b>",
      "index.today": "nous sommes le <b>{jour} {mois}</b> : les portes 1 à {max} sont ouvrables.",
      "index.testPrefix": "Mode test : ",
      "index.patience": "Patience : la porte <b>{n}</b> s'ouvrira le <b>{n} {mois}</b>.",
      "index.grinchSteal": "Le Grinch a volé la porte <b>{n}</b> ! Cliquez dessus pour la récupérer.",
      "index.grinch": "Le Grinch", "index.grinchSaid": "{who} : « Noël ? Je vais le voler. »",
      "index.grinchRescue": "Noël est sauvé ! La porte <b>{n}</b> est de retour.",
      "index.months": ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
      "index.monthsAbbr": ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
      "cap.kicker": "Capsule IA · {duree}", "cap.hint": "Faites défiler ↓", "cap.takeaways": "À retenir",
      "cap.back": "← Capsules", "cap.source": "Source :", "cap.title": "{titre} · Capsule IA {n}",
      "cap.missing": "window.CAPSULE manquant.",
      "lang.label": "Langue", "lang.fr": "Français", "lang.en": "English"
    },
    en: {
      "doc.title": "AI Advent · Zenika",
      "index.kicker": "24 doors · 1 capsule a day · {mois}",
      "index.kickerTest": "24 doors · 1 capsule a day · {mois} (test)",
      "index.lead": "An advent calendar to understand AI. Every day in {mois}, a door opens on a capsule: one concept, a few sourced facts, two minutes.",
      "index.h1": "<span>AI</span> Advent",
      "index.debug": "Debug", "index.openAll": "Open all", "index.closeAll": "Close all",
      "index.footer": "AI Capsules · Zenika",
      "index.surprise": "Surprise", "index.soon": "A future capsule is hiding here.",
      "index.pages": "{n} pages · {duree}",
      "index.doorN": "Door {n}", "index.doorOpen": "Door {n} open", "index.doorOpenIt": "Open door {n}",
      "index.doorLocked": "Door {n} locked, opens on {mois} {n}",
      "index.open": "Open",
      "index.statOpened": "doors opened", "index.statToOpen": "left to open", "index.statCapsule": "capsule", "index.statCapsules": "capsules",
      "index.debugMsg": "Test mode: every door opens, nothing is saved.",
      "index.countdown": "Doors open starting <b>{mois} 1st</b>{reste}.",
      "index.countdownDays": ": only <b>{n} day{s}</b> to go",
      "index.today": "it's <b>{mois} {jour}</b>: doors 1 to {max} can be opened.",
      "index.testPrefix": "Test mode: ",
      "index.patience": "Patience: door <b>{n}</b> opens on <b>{mois} {n}</b>.",
      "index.grinchSteal": "The Grinch stole door <b>{n}</b>! Click it to get it back.",
      "index.grinch": "The Grinch", "index.grinchSaid": "{who}: \"Christmas? I'm going to steal it.\"",
      "index.grinchRescue": "Christmas is saved! Door <b>{n}</b> is back.",
      "index.months": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      "index.monthsAbbr": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      "cap.kicker": "AI Capsule · {duree}", "cap.hint": "Scroll down ↓", "cap.takeaways": "Key takeaways",
      "cap.back": "← Capsules", "cap.source": "Source:", "cap.title": "{titre} · AI Capsule {n}",
      "cap.missing": "window.CAPSULE is missing.",
      "lang.label": "Language", "lang.fr": "Français", "lang.en": "English"
    }
  };

  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  };

  function detect() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) { store.set(q); return q; }
    const saved = store.get();
    if (LANGS.includes(saved)) return saved;
    const prefs = [].concat(navigator.languages || [], navigator.language || []);
    for (const p of prefs) {
      const base = String(p).toLowerCase().split("-")[0];
      if (LANGS.includes(base)) return base;
    }
    return "en";
  }

  let lang = detect();
  const listeners = [];
  document.documentElement.lang = lang;

  function t(key, vars) {
    let s = (STRINGS[lang] && STRINGS[lang][key]);
    if (s == null) s = STRINGS.fr[key];
    if (s == null) return key;
    if (vars && typeof s === "string") s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }

  function setLang(next, opts) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next; store.set(next);
    document.documentElement.lang = lang;
    document.querySelectorAll(".lang-switch button").forEach(paint);
    if (opts && opts.silent) return;
    listeners.forEach(fn => fn(lang));
  }

  // Applique la surcouche anglaise à une capsule (copie ; l'original français n'est pas modifié).
  function localize(C, EN) {
    if (lang === "fr" || !C || !EN) return C;
    const out = Object.assign({}, C);
    ["theme", "titre", "accroche", "duree"].forEach(k => { if (EN[k] != null) out[k] = EN[k]; });
    out.pages = (C.pages || []).map((p, i) => {
      const o = (EN.pages && EN.pages[i]) || {};
      const q = Object.assign({}, p);
      ["kicker", "titre", "texte", "chiffre"].forEach(k => { if (o[k] != null) q[k] = o[k]; });
      if (o.segments && p.forme) q.forme = Object.assign({}, p.forme, { segments: o.segments });
      if (o.source && p.source) q.source = Object.assign({}, p.source, o.source);
      return q;
    });
    if (EN.aRetenir) out.aRetenir = Object.assign({}, C.aRetenir, EN.aRetenir);
    return out;
  }

  function paint(btn) {
    const on = btn.dataset.lang === lang;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  // Sélecteur FR | EN (deux boutons). Style injecté une fois ; reprend les jetons de tokens.css si présents.
  function switcher(parent) {
    if (!document.getElementById("i18n-style")) {
      const st = document.createElement("style"); st.id = "i18n-style";
      st.textContent = `
.lang-switch { display: inline-flex; border: 1px solid var(--line, rgba(255,255,255,.12)); border-radius: 2px; overflow: hidden; font-family: var(--mono, inherit); font-size: 11px; letter-spacing: .12em; }
.lang-switch button { margin: 0; padding: 6px 10px; min-width: 36px; background: transparent; color: var(--muted, #C2C2C8); border: 0; font: inherit; letter-spacing: inherit; text-transform: uppercase; cursor: pointer; }
.lang-switch button + button { border-left: 1px solid var(--line, rgba(255,255,255,.12)); }
.lang-switch button:hover { color: var(--paper, #F5F5F5); }
.lang-switch button[aria-pressed="true"] { background: var(--accent, #DF2147); color: #fff; cursor: default; }
.lang-switch button:focus-visible { outline: 2px solid var(--accent-hi, #F2304F); outline-offset: 2px; }`;
      document.head.appendChild(st);
    }
    const box = document.createElement("div");
    box.className = "lang-switch"; box.setAttribute("role", "group"); box.setAttribute("aria-label", t("lang.label"));
    LANGS.forEach(l => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.lang = l; b.textContent = l; b.lang = l;
      b.setAttribute("aria-label", t("lang." + l));
      b.addEventListener("click", () => setLang(l));
      paint(b); box.appendChild(b);
    });
    parent.appendChild(box);
    return box;
  }

  window.I18N = {
    get lang() { return lang; },
    t, localize, switcher, setLang,
    onChange(fn) { listeners.push(fn); }
  };
})();
