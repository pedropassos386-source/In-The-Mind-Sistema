import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const packageJson = JSON.parse(await readFile("package.json", "utf8"));
const archive = `release/in-the-mind-v${packageJson.version}.zip`;
const listing = spawnSync("unzip", ["-Z1", archive], { encoding: "utf8" });
if (listing.status !== 0) throw new Error(listing.stderr || "Não foi possível inspecionar o ZIP.");
const entries = listing.stdout.trim().split("\n");
for (const required of ["system.json", "template.json", "src/main.js", ".build-complete"]) {
  if (!entries.includes(required)) throw new Error(`ZIP sem arquivo obrigatório na raiz: ${required}`);
}
const extracted = spawnSync("unzip", ["-p", archive, "system.json"], { encoding: "utf8" });
if (extracted.status !== 0) throw new Error(extracted.stderr || "Manifesto ausente no ZIP.");
const manifest = JSON.parse(extracted.stdout);
if (manifest.version !== packageJson.version) throw new Error("Versão do manifesto diverge do pacote.");
if (manifest.compatibility?.minimum !== "14.368" || manifest.compatibility?.verified !== "14") {
  throw new Error("Compatibilidade do pacote diverge do canal Foundry 14.");
}
console.log(`ZIP válido: ${archive} (${entries.length} entradas, manifesto ${manifest.version}).`);
