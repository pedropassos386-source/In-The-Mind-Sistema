import { mkdir, readdir, rm, utimes } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const version = process.env.npm_package_version;
const output = `release/in-the-mind-v${version}.zip`;
const source = "dist/in-the-mind";
const reproducibleTimestamp = new Date("2000-01-01T00:00:00.000Z");

async function collectEntries(directory, prefix = "") {
  const entries = [];
  const children = await readdir(directory, { withFileTypes: true });
  for (const child of children.sort((left, right) => left.name < right.name ? -1 : left.name > right.name ? 1 : 0)) {
    const relative = prefix ? `${prefix}/${child.name}` : child.name;
    const absolute = join(directory, child.name);
    if (child.isDirectory()) {
      entries.push(`${relative}/`);
      entries.push(...await collectEntries(absolute, relative));
    } else if (child.isFile()) {
      entries.push(relative);
    }
    await utimes(absolute, reproducibleTimestamp, reproducibleTimestamp);
  }
  return entries;
}

await mkdir("release", { recursive: true });
await rm(output, { force: true });
const entries = await collectEntries(source);
const result = spawnSync("zip", ["-X", "-q", `../../${output}`, ...entries], { cwd: source, encoding: "utf8" });
if (result.status !== 0) throw new Error(result.stderr || "Falha ao gerar ZIP.");
console.log(`Pacote criado em ${output}`);
