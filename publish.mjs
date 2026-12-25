#!/usr/bin/env node
// Publishes the same card under both npm names (Windows, macOS, Linux):
//   npx umair_ahmed   and   bunx umair170
// Run once:  npm login   (as umair170)
// Then:      node publish.mjs
// 2FA: passkeys work via the browser (--auth-type=web, the default here).
// Authenticator-app users can instead pass:  node publish.mjs --otp 123456
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const run = (args, cwd = root) =>
  execFileSync(npm, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });

let who;
try {
  who = execFileSync(npm, ["whoami"], { cwd: root, encoding: "utf8", shell: process.platform === "win32" }).trim();
} catch {
  console.error("Not logged in to npm. Run: npm login");
  process.exit(1);
}
console.log(`Publishing as ${who}`);

const basePkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

for (const [name, version] of [["umair_ahmed", "2.0.2"], ["umair170", "1.0.1"]]) {
  const dir = join(root, "dist-publish", name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(root, "card.js"), join(dir, "card.js"));
  cpSync(join(root, "README.md"), join(dir, "README.md"));
  const pkg = { ...basePkg, name, version, bin: { [name]: "card.js" }, files: ["card.js", "README.md"] };
  delete pkg.scripts;
  writeFileSync(join(dir, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
  // Preflight: the bin target must exist in the staged package and run.
  // (v2.0.0 shipped pointing at a missing file; never again.)
  execFileSync(process.execPath, [join(dir, pkg.bin[name]), "--plain"], { stdio: "pipe" });
  console.log(`Preflight OK: ${name} bin -> ${pkg.bin[name]} runs`);
  console.log(`--- ${name}@${version} ---`);
  const otpIdx = process.argv.indexOf("--otp");
  const otp = otpIdx !== -1 ? ["--otp", process.argv[otpIdx + 1]] : ["--auth-type=web"];
  try {
    run(["publish", "--access", "public", ...otp], dir);
  } catch {
    console.error(`\nPublish failed for ${name}. If npm asked for two-factor authentication,`);
    console.error("make sure 2FA (passkey or authenticator) is enabled at");
    console.error("npmjs.com > avatar > Account > Two-Factor Authentication, then re-run.");
    process.exit(1);
  }
}

console.log("\nDone. Try:  npx umair_ahmed   ·   bunx umair170");
