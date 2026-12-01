import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { transformSync } from "esbuild";

const dir = process.argv[2] || "_site";

function* walk(d) {
  for (const nom of readdirSync(d)) {
    const chemin = join(d, nom);
    if (statSync(chemin).isDirectory()) yield* walk(chemin);
    else yield chemin;
  }
}

const js = code => transformSync(code, { loader: "js", minify: true, legalComments: "none" }).code.trim();
const css = code => transformSync(code, { loader: "css", minify: true, legalComments: "none" }).code.trim();

let avant = 0, apres = 0;
const ecrire = (chemin, source, resultat) => {
  avant += Buffer.byteLength(source);
  apres += Buffer.byteLength(resultat);
  writeFileSync(chemin, resultat);
};

for (const chemin of walk(dir)) {
  if (!/\.(js|css|html)$/.test(chemin)) continue;
  const source = readFileSync(chemin, "utf8");
  let sortie;
  if (chemin.endsWith(".js")) sortie = js(source);
  else if (chemin.endsWith(".css")) sortie = css(source);
  else {
    sortie = source
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script>([\s\S]*?)<\/script>/g, (_, code) => `<script>${js(code)}</script>`)
      .replace(/<style>([\s\S]*?)<\/style>/g, (_, code) => `<style>${css(code)}</style>`);
  }
  ecrire(chemin, source, sortie);
}

console.log(`Minification : ${(avant / 1024).toFixed(0)} Ko -> ${(apres / 1024).toFixed(0)} Ko`);
