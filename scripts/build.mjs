import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildVersionPayload } from "../src/index.js";
import { renderDashboardHtml } from "../src/site.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

function resolveCommitSha() {
  if (process.env.GITHUB_SHA) {
    return process.env.GITHUB_SHA.trim();
  }
  try {
    return execSync("git rev-parse HEAD", { cwd: rootDir, encoding: "utf8" }).trim();
  } catch {
    return "0000000local";
  }
}

const pkg = JSON.parse(readFileSync(path.join(rootDir, "package.json"), "utf8"));
const commitSha = resolveCommitSha();
const builtAt = process.env.BUILD_TIMESTAMP || new Date().toISOString();
const releaseNote = process.env.RELEASE_NOTE || pkg.description;

const metadata = buildVersionPayload({
  name: pkg.name,
  version: pkg.version,
  commitSha,
  builtAt,
  releaseNote,
});

rmSync(distDir, { recursive: true, force: true });
mkdirSync(path.join(distDir, "lib"), { recursive: true });

writeFileSync(path.join(distDir, "index.html"), renderDashboardHtml(metadata), "utf8");
writeFileSync(path.join(distDir, "version.json"), `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
writeFileSync(path.join(distDir, ".nojekyll"), "", "utf8");

cpSync(path.join(rootDir, "src", "index.js"), path.join(distDir, "lib", "index.js"));
cpSync(path.join(rootDir, "src", "client.js"), path.join(distDir, "client.js"));

console.log(`Built single artefact in ${distDir} for ${metadata.releaseTag} (v${metadata.version})`);
