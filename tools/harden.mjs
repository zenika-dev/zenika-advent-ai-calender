import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] || "_site";

function* walk(d) {
  for (const nom of readdirSync(d)) {
    const chemin = join(d, nom);
    if (statSync(chemin).isDirectory()) yield* walk(chemin);
    else if (chemin.endsWith(".html")) yield chemin;
  }
}

const sha256 = code => `'sha256-${createHash("sha256").update(code).digest("base64")}'`;

let pages = 0;
for (const chemin of walk(dir)) {
  const html = readFileSync(chemin, "utf8");
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => sha256(m[1]));
  const csp = [
    "default-src 'none'",
    `script-src 'self' https://cdnjs.cloudflare.com ${hashes.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'"
  ].join("; ");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;
  const charset = '<meta charset="utf-8">';
  if (!html.includes(charset)) throw new Error(`${chemin} : ${charset} introuvable`);
  writeFileSync(chemin, html.replace(charset, () => charset + meta));
  pages++;
}

console.log(`CSP injectée dans ${pages} page(s)`);
