import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const output = "dist/in-the-mind";
const files = ["system.json", "template.json", "README.md", "CHANGELOG.md"];
const directories = ["src", "templates", "styles", "lang", "data"];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const file of files) {
  await mkdir(dirname(join(output, file)), { recursive: true });
  await cp(file, join(output, file));
}
for (const directory of directories) await cp(directory, join(output, directory), { recursive: true });

const manifest = JSON.parse(await readFile(join(output, "system.json"), "utf8"));
if (manifest.id !== "in-the-mind") throw new Error("Manifesto gerado com id inesperado.");
if (manifest.type !== "system") throw new Error("Manifesto Foundry 14 sem type=system.");
if (manifest.compatibility.minimum !== "14.368") throw new Error("Build sem baseline do Foundry 14.368.");
if (manifest.compatibility.verified !== undefined) throw new Error("Build Alfa não testado não deve declarar verified.");
if (!manifest.documentTypes?.Actor?.character) throw new Error("Manifesto sem Actor character.");
if (!manifest.grid) throw new Error("Manifesto sem configuração moderna de grid.");
await writeFile(join(output, ".build-complete"), `${manifest.id}@${manifest.version}\n`, "utf8");
console.log(`Build concluído em ${output}`);
