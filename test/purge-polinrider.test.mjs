import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const scannerPath = path.resolve(testDirectory, "..", ".github", "scripts", "purge-polinrider.sh");
const bashPath =
  process.env.BASH ||
  (process.platform === "win32"
    ? path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "bin", "bash.exe")
    : "bash");

function createFixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "polinrider-scanner-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const fixtureScanner = path.join(root, ".github", "scripts", "purge-polinrider.sh");
  fs.mkdirSync(path.dirname(fixtureScanner), { recursive: true });
  fs.copyFileSync(scannerPath, fixtureScanner);
  fs.writeFileSync(path.join(root, ".gitignore"), ".env\n.vscode/\n");

  return { root, fixtureScanner };
}

function runScanner(root, mode) {
  const result = spawnSync(bashPath, [path.join(root, ".github", "scripts", "purge-polinrider.sh"), `--${mode}`], {
    cwd: root,
    encoding: "utf8",
    windowsHide: true,
  });

  assert.ifError(result.error);
  return result;
}

function writePackage(root, scripts) {
  const packagePath = path.join(root, "package.json");
  const contents = `${JSON.stringify({ name: "fixture", scripts }, null, 2)}\n`;
  fs.writeFileSync(packagePath, contents);
  return { packagePath, contents };
}

function maliciousPayload() {
  // Assemble this signature at runtime so the scanner doesn't flag its own test.
  return ["global", ".", "i = 1;"].join("");
}

test("audit passes on a clean fixture without changing files", (t) => {
  const { root } = createFixture(t);
  const { packagePath, contents } = writePackage(root, {
    build: "next build",
    test: "node --test",
  });
  const sourcePath = path.join(root, "src", "app.js");
  fs.mkdirSync(path.dirname(sourcePath), { recursive: true });
  const source = "export const title = 'Temple frontend';\n".repeat(4);
  fs.writeFileSync(sourcePath, source);
  const generatedBundle = path.join(root, ".next", "static", "chunk.js");
  fs.mkdirSync(path.dirname(generatedBundle), { recursive: true });
  fs.writeFileSync(generatedBundle, maliciousPayload());

  const result = runScanner(root, "check");

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Audit Passed: Repository is clean/);
  assert.equal(fs.readFileSync(packagePath, "utf8"), contents);
  assert.equal(fs.readFileSync(sourcePath, "utf8"), source);
});

test("audit reports findings but leaves the fixture untouched", (t) => {
  const { root } = createFixture(t);
  const scripts = {
    build: "next build",
    postinstall: ["node ", "init.js"].join(""),
  };
  const { packagePath, contents: packageContents } = writePackage(root, scripts);
  const dropperPath = path.join(root, "init.js");
  fs.writeFileSync(dropperPath, "malicious stub\n");
  const sourcePath = path.join(root, "src", "app.js");
  fs.mkdirSync(path.dirname(sourcePath), { recursive: true });
  const cleanSource = "export const title = 'Temple frontend';\n".repeat(4);
  const source = `${cleanSource}${maliciousPayload()}\n`;
  fs.writeFileSync(sourcePath, source);

  const result = runScanner(root, "check");

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /POLINRIDER-PACKAGE-HOOK/);
  assert.match(result.stdout, /POLINRIDER-DROPPER-SCRIPT/);
  assert.match(result.stdout, /POLINRIDER-CONFIG-INJECTION/);
  assert.equal(fs.readFileSync(packagePath, "utf8"), packageContents);
  assert.equal(fs.readFileSync(sourcePath, "utf8"), source);
  assert.equal(fs.readFileSync(dropperPath, "utf8"), "malicious stub\n");
});

test("fix removes dropper files and payloads while preserving safe package commands", (t) => {
  const { root, fixtureScanner } = createFixture(t);
  const scannerBefore = fs.readFileSync(fixtureScanner);
  const { packagePath } = writePackage(root, {
    build: "next build",
    postinstall: ["node ", "init.js && echo setup"].join(""),
  });
  const dropperPath = path.join(root, "init.js");
  fs.writeFileSync(dropperPath, "malicious stub\n");
  const sourcePath = path.join(root, "src", "app.js");
  fs.mkdirSync(path.dirname(sourcePath), { recursive: true });
  const cleanSource = "export const title = 'Temple frontend';\n".repeat(4);
  fs.writeFileSync(sourcePath, `${cleanSource}${maliciousPayload()}\n`);

  const fixResult = runScanner(root, "fix");

  assert.equal(fixResult.status, 0, fixResult.stdout + fixResult.stderr);
  assert.equal(fs.existsSync(dropperPath), false);
  assert.equal(JSON.parse(fs.readFileSync(packagePath, "utf8")).scripts.postinstall, "echo setup");
  assert.equal(fs.readFileSync(packagePath, "utf8").includes("next build"), true);
  assert.equal(fs.readFileSync(sourcePath, "utf8"), cleanSource);
  assert.deepEqual(fs.readFileSync(fixtureScanner), scannerBefore);

  const auditResult = runScanner(root, "check");
  assert.equal(auditResult.status, 0, auditResult.stdout + auditResult.stderr);
  assert.match(auditResult.stdout, /Audit Passed: Repository is clean/);
});
