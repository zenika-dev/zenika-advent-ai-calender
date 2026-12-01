# Avent IA · Zenika

Calendrier de l'Avent : 24 portes, une capsule animée par jour sur un concept d'IA (tokens, prompt, contexte, RAG, agents, Nexus, évaluation, sécurité…). Chaque capsule est une page de particules en quelques « crans » à faire défiler, avec des faits sourcés et un « À retenir ».

Site : https://zenika-dev.github.io/zenika-advent-ai-calender/

## Fonctionnement

- `index.html` : le calendrier (les portes s'ouvrent à partir de leur jour en décembre).
- `capsules/NN-nom.html` : une capsule, décrite par un objet `window.CAPSULE`.
- `engine/` : le moteur (three.js), la charte Zenika (`tokens.css`) et les logos.
- Bilingue FR/EN : `engine/i18n.js` détecte la langue (choix mémorisé dans localStorage, sinon langue du navigateur, `?lang=fr|en` pour forcer) et affiche le sélecteur. Le français est la source ; chaque capsule porte sa traduction dans un bloc `window.CAPSULE_EN` (mêmes pages, même ordre, seuls les champs texte). `tools/manifest.mjs` signale une traduction manquante ou désalignée.
- `tools/manifest.mjs` : génère `capsules/manifest.js` et vérifie les capsules.
- `tools/check.mjs` : contrôle visuel dans un vrai navigateur (`npm install` puis `node tools/check.mjs capsules/01-le-token.html`).
- `.claude/skills/capsule/` : consignes pour créer ou modifier une capsule avec Claude Code.

## Publication

Chaque push sur `main` reconstruit (`npm ci`, manifeste, `tools/build-site.mjs`, minification avec esbuild par `tools/minify.mjs`, puis `tools/harden.mjs` qui injecte une Content-Security-Policy avec le hash des scripts inline) et publie le site avec GitHub Pages (`.github/workflows/deploy.yml`). Le site est public, sans mot de passe.
