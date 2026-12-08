import { mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const version = process.env.npm_package_version;
const output = `release/in-the-mind-v${version}.zip`;
await mkdir("release", { recursive: true });
await rm(output, { force: true });
const result = spawnSync("zip", ["-q", "-r", `../../${output}`, "."], { cwd: "dist/in-the-mind", encoding: "utf8" });
if (result.status !== 0) throw new Error(result.stderr || "Falha ao gerar ZIP.");
console.log(`Pacote criado em ${output}`);
