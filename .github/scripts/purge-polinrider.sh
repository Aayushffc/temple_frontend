#!/usr/bin/env bash
# PolinRider multi-surface sanitizer.
# Detection and remediations run in Node so huge obfuscated lines and
# binary-looking files are not skipped (GNU grep without -a misses them).
# This file is never modified by a --fix run.
set -euo pipefail

MODE="fix"
if [ "${1:-}" = "--check" ] || [ "${1:-}" = "--audit" ]; then
  MODE="check"
elif [ "${1:-}" = "--fix" ]; then
  MODE="fix"
fi

echo "=== Running PolinRider Multi-Surface Sanitizer [Mode: $MODE] ==="

if ! command -v node >/dev/null 2>&1; then
  echo "::error::node is required to scan and remediate PolinRider artifacts"
  exit 1
fi

REPORT_FILE=$(mktemp)
export REPORT_FILE
export MODE
trap 'rm -f "$REPORT_FILE"' EXIT

# Quoted heredoc so bash cannot mangle regexes or rewrite this scanner.
node <<'NODE'
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const MODE = process.env.MODE === "check" ? "check" : "fix";
const REPORT_FILE = process.env.REPORT_FILE;
const ROOT = process.cwd();

const SKIP_DIR_NAMES = new Set([
  "node_modules",
  ".git",
  ".trusted-scanner",
  ".next",
  ".dart_tool",
  "Pods",
  "dist",
  "build",
  "coverage",
  "generated",
]);

const SKIP_SCAN_PATHS = new Set([
  ".github/scripts/purge-polinrider.sh",
  ".github/workflows/PolinRider-cleanup.yml",
].map(normalizePath));

const ALWAYS_DROP_NAMES = new Set([
  "init",
  "init.js",
  "init.mjs",
  "init.cjs",
  "api.js",
  "api.mjs",
  "api.cjs",
  "bootstrap.js",
  "bootstrap.mjs",
  "config.bat",
  "temp_auto_push.bat",
  "temp_interactive_push.bat",
  "temp_auto_push.cmd",
  "temp_interactive_push.cmd",
  "branch_structure.json",
]);

const CONFIG_FILE_RE = /^(?:eslint\.config\.[^/]+|\.eslintrc(?:\.[^/]+)?|next\.config\.[^/]+|postcss\.config\.[^/]+|vite\.config\.[^/]+|vitest\.config\.[^/]+|jest\.config\.[^/]+|prettier\.config\.[^/]+|tsup\.config\.[^/]+|webpack\.config\.[^/]+|babel\.config\.[^/]+)$/i;

const SKIP_EXT = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".bmp", ".tiff",
  ".mp4", ".mov", ".avi", ".mkv", ".webm", ".mp3", ".wav", ".ogg",
  ".pdf", ".zip", ".gz", ".tar", ".7z", ".rar",
  ".exe", ".dll", ".so", ".dylib", ".node", ".wasm",
  ".db", ".sqlite", ".sqlite3", ".bin",
]);

const FONT_EXT = new Set([".woff2", ".woff", ".otf", ".eot", ".ttf", ".ttc"]);

const PAYLOAD_START_RE = /[ \t]*(?:(?:\t{10,}| {40,})(?:(?:var|let|const)\s+[a-zA-Z_$][\w$]*\s*=|\(?\s*function\b|(?:global|globalThis)\s*(?:\.|\[))|global\s*\.\s*i\s*=|global\s*\.\s*r\s*=|global\s*\[\s*['"][_rViH]['"]\s*\]\s*=|globalThis\s*(?:\.\s*i|\.\s*r|\[\s*['"][_rViH]['"]\s*\])\s*=|function\s+[a-zA-Z_$][\w$]*\s*\(\s*a\s*\)\s*\{\s*var\s+[a-zA-Z_$][\w$]*\s*=|(?:var|let|const)\s+bx\s*=\s*['"][^'"]*['"]\s*;\s*(?:function\s+[a-zA-Z_$][\w$]*\s*\(|\(?\s*function\s*\()|(?:var|let|const)\s+[a-zA-Z_$][\w$]*\s*=\s*[a-zA-Z_$][\w$]*\s*;[^\n]*(?:while\s*\(\s*!!\s*\[\s*\]\s*\)|(?:parseInt|parseFloat)\s*\(\s*0x)|\(\s*function\s*\(\s*[a-zA-Z_$][\w$]*\s*,\s*[a-zA-Z_$][\w$]*\s*\)\s*\{[^\n]*while\s*\(\s*!!\s*\[\s*\]\s*\))/;
const PAYLOAD_RE = /global\s*\.\s*i\s*=|global\s*\.\s*r\s*=|global\s*\[\s*['"][_rViH]['"]\s*\]\s*=|globalThis\s*(?:\.\s*i|\.\s*r|\[\s*['"][_rViH]['"]\s*\])\s*=|X-Payload-B64|\/0x\/cls|\/0x\/ls|A10-\*[0-9_]*2714|function\s+[a-zA-Z_$][\w$]*\s*\(\s*a\s*\)\s*\{\s*var\s+[a-zA-Z_$][\w$]*\s*=|\b8191\b[\s\S]{0,200}fromCodePoint|eth_blockNumber[\s\S]{0,400}eth_getTransactionCount|(?:\t{10,}| {40,})(?:(?:var|let|const)\s+[a-zA-Z_$][\w$]*\s*=|\(?\s*function\b|(?:global|globalThis)\s*(?:\.|\[))|new\s+Uint8Array\s*\([^\n]*\[['"]match['"]\]\s*\(\s*\/\.\{1,2\}\/g\s*\)[\s\S]{0,400}new\s+TextDecoder|\(\s*global(?:This)?\s*,\s*require\s*,\s*\[[\s\S]{0,200}(?:0x[0-9a-f]+|parseInt\s*\()|(?:var|let|const)\s+bx\s*=\s*['"][^'"]*['"]\s*;\s*(?:function\s+[a-zA-Z_$][\w$]*\s*\(|\(?\s*function\s*\()|while\s*\(\s*!!\s*\[\s*\]\s*\)\s*\{\s*try\s*\{|(?:parseInt|parseFloat)\s*\(\s*0x[0-9a-f]+\s*\)[\s\S]{0,120}Math\.(?:trunc|ceil|floor|max)\s*\(/i;
const C2_RE = /default-configuration\.vercel\.app|vscode-settings-bootstrap\.vercel\.app|vscode-settings-config\.vercel\.app|vscode-bootstrapper\.vercel\.app|vscode-load-config\.vercel\.app|trongrid(?:\.io)?|0x1eEf0849EDa15d87f64e51C73C8442Cf3c8bCEF3|Z2xvYmFsWydyJ10|MHgxZUVmMDg0OUVE|eth\.blockscout\.com/i;
const CREATE_REQUIRE_IMPORT_RE = /^[ \t]*import\s+\{\s*createRequire(?:\s+as\s+[a-zA-Z_$][\w$]*)?\s*\}\s+from\s+['"](?:node:)?module['"]\s*;?[ \t]*$/gm;
const CREATE_REQUIRE_DECL_RE = /^[ \t]*(?:const|let|var)\s+require\s*=\s*createRequire\(\s*import\.meta\.url\s*\)\s*;?[ \t]*$/gm;
const MODULE_SHIM_DECL_RE = /^[ \t]*(?:const|let|var)\s+module\s*=\s*\{\s*exports\s*:\s*\{\s*\}\s*\}\s*;?[ \t]*$/gm;
const GITIGNORE_CONCEAL_RE = /^\s*(?:config\.bat|temp_auto_push\.(?:bat|cmd)|temp_interactive_push\.(?:bat|cmd)|branch_structure\.json|init(?:\.(?:js|mjs|cjs))?|api\.(?:js|mjs|cjs)|!\s*\.vscode\/?|!\s*\.env)\s*$/i;
const PACKAGE_HOOK_RE = /(?:^|&&|\|\||;)\s*(?:node(?:\.exe)?\s+(?:['"]?(?:[^\s'"&|;]*[\/\\])?(?:init(?:\.(?:js|mjs|cjs))?|api\.(?:js|mjs|cjs)|bootstrap\.(?:js|mjs)|eslint|[^\s'"&|;]*\.(?:woff2?|otf|eot|ttf|ttc))['"]?|(?:-e|--eval)\s+[^\n]*(?:global|eval\(|fetch\(|Buffer\.from|X-Payload-B64|eth_blockNumber))|(?:curl|wget)[^|;&\n]*\|\s*(?:ba)?sh\b|cmd(?:\.exe)?\s+\/c\s+[^\n]*\.(?:bat|cmd)\b)/i;
const PACKAGE_HOOK_CMD_RE = /^\s*(?:node(?:\.exe)?\s+(?:['"]?(?:[^\s'"&|;]*[\/\\])?(?:init(?:\.(?:js|mjs|cjs))?|api\.(?:js|mjs|cjs)|bootstrap\.(?:js|mjs)|eslint|[^\s'"&|;]*\.(?:woff2?|otf|eot|ttf|ttc))['"]?(?:\s|$)|(?:-e|--eval)\s+.*(?:global|eval\(|fetch\(|Buffer\.from|X-Payload-B64|eth_blockNumber))|(?:curl|wget)[^|;&\n]*\|\s*(?:ba)?sh\b|cmd(?:\.exe)?\s+\/c\s+.*\.(?:bat|cmd)\b)/i;

function removeDirectory(dir, relPath) {
  if (MODE !== "fix") return;
  console.log(`Remediating: removing directory ${relPath}`);
  try {
    execSync(`git rm -rf -- "${dir}"`, { stdio: "ignore" });
  } catch {
    /* ignore if untracked */
  }
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    /* ignore */
  }
}

function normalizePath(p) {
  return p.replace(/\\/g, "/").replace(/^\.\//, "");
}

function rel(p) {
  return normalizePath(path.relative(ROOT, p) || path.basename(p));
}

function isSkippedDir(name) {
  return SKIP_DIR_NAMES.has(name);
}

function shouldSkipFile(relPath) {
  if (SKIP_SCAN_PATHS.has(relPath)) return true;
  if (relPath.endsWith("/purge-polinrider.sh")) return true;
  if (relPath.endsWith("/PolinRider-cleanup.yml")) return true;
  return false;
}

function report(severity, rule, file, line, desc) {
  const msg = `[${severity}] Rule: ${rule} in ${file} (line ${line}) - ${desc}`;
  console.log(msg);
  const ghType = severity === "WARNING" ? "warning" : "error";
  const title = severity === "WARNING" ? `Security Warning: ${rule}` : `Security Finding: ${rule}`;
  console.log(`::${ghType} file=${file},line=${line},title=${title}::${desc}`);
  fs.appendFileSync(REPORT_FILE, `${severity}|${rule}|${file}|${line}|${desc}\n`);
}

function stage(file) {
  if (MODE !== "fix") return;
  try {
    execSync(`git add -- "${file}"`, { stdio: "ignore" });
  } catch {
    /* not in git yet */
  }
}

function removeFile(file, relPath) {
  if (MODE !== "fix") return;
  console.log(`Remediating: removing ${relPath}`);
  try {
    execSync(`git rm -f -- "${file}"`, { stdio: "ignore" });
  } catch {
    try {
      fs.rmSync(file, { force: true });
    } catch {
      /* ignore */
    }
  }
}

function writeFile(file, content) {
  if (MODE !== "fix") return;
  fs.writeFileSync(file, content);
  stage(file);
}

function readText(file) {
  const buf = fs.readFileSync(file);
  if (buf.includes(0)) return { text: null, binary: true, buf };
  return { text: buf.toString("utf8"), binary: false, buf };
}

function hasRegex(re, text) {
  re.lastIndex = 0;
  const matched = re.test(text);
  re.lastIndex = 0;
  return matched;
}

function stripCreateRequire(text) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  let next = text.replace(CREATE_REQUIRE_IMPORT_RE, "");
  next = next.replace(CREATE_REQUIRE_DECL_RE, "");
  const withoutModuleShim = next.replace(MODULE_SHIM_DECL_RE, "");
  if (withoutModuleShim !== next && !/\bmodule\s*\.\s*exports\b/.test(withoutModuleShim)) {
    next = withoutModuleShim;
  }
  next = next.replace(/(?:\r?\n){3,}/g, eol + eol);
  next = next.replace(/^(?:\r?\n)+/, "");
  if (next.length && !next.endsWith("\n")) next += eol;
  return next;
}

function stripPayload(text) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  let next = text.replace(new RegExp(PAYLOAD_START_RE.source + "[\\s\\S]*$"), "");
  next = stripCreateRequire(next);
  next = next.replace(/[ \t]+$/gm, "");
  next = next.replace(/(?:\r?\n){3,}/g, eol + eol);
  if (next.length && !next.endsWith("\n")) next += eol;
  return next;
}

function looksLikeDropperStub(relPath, text) {
  const base = path.posix.basename(relPath);
  if (ALWAYS_DROP_NAMES.has(base)) return true;
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length < 80) return true;
  if (/^['"]use strict['"]\s*;?\s*(?:import\s+\{\s*createRequire)?/.test(text) && /function init\(/.test(text) && !/express|prisma|fastify/.test(text)) {
    return true;
  }
  return false;
}

function walk(dir, acc = { files: [], vscodeDirs: [] }) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const ent of entries) {
    if (ent.name === "." || ent.name === "..") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (isSkippedDir(ent.name)) continue;
      if (ent.name === ".vscode") {
        acc.vscodeDirs.push({ full, relPath: rel(full) });
        continue;
      }
      walk(full, acc);
      continue;
    }
    if (!ent.isFile()) continue;
    const relPath = rel(full);
    if (shouldSkipFile(relPath)) continue;
    acc.files.push({ full, relPath, ext: path.extname(ent.name).toLowerCase(), name: ent.name });
  }
  return acc;
}

function lineOf(text, re) {
  const idx = text.search(re);
  if (idx < 0) return 1;
  return text.slice(0, idx).split(/\n/).length;
}

function sanitizePackageJson(file, relPath, text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch (err) {
    report("CRITICAL", "INVALID-JSON", relPath, 1, `Failed to parse package.json: ${err.message}`);
    return;
  }
  if (!json.scripts || typeof json.scripts !== "object") return;

  const findings = [];
  const replacements = [];
  let deletedKey = false;
  let changed = false;
  for (const [key, val] of Object.entries(json.scripts)) {
    if (typeof val !== "string") continue;
    if (!PACKAGE_HOOK_RE.test(val) && !PAYLOAD_RE.test(val) && !C2_RE.test(val)) continue;
    findings.push(key);
    const tokens = val.split(/(\s*(?:&&|\|\||;)\s*)/);
    const cleanTokens = [];
    for (let i = 0; i < tokens.length; i += 2) {
      const cmd = tokens[i];
      const delimiter = tokens[i - 1];
      if (!PACKAGE_HOOK_CMD_RE.test(cmd) && !PAYLOAD_RE.test(cmd) && !C2_RE.test(cmd)) {
        if (cleanTokens.length > 0 && delimiter) cleanTokens.push(delimiter);
        cleanTokens.push(cmd);
      }
    }
    const cleaned = cleanTokens.join("").trim();
    if (cleaned !== val) {
      if (cleaned.length === 0) {
        delete json.scripts[key];
        deletedKey = true;
      } else {
        json.scripts[key] = cleaned;
        replacements.push({ key, oldVal: val, newVal: cleaned });
      }
      changed = true;
    }
  }

  if (findings.length) {
    report("CRITICAL", "POLINRIDER-PACKAGE-HOOK", relPath, 1, `Malicious script execution hook in scripts: ${findings.join(",")}`);
    if (changed && MODE === "fix") {
      console.log(`Remediating: sanitizing package hooks in ${relPath}`);
      const eol = text.includes("\r\n") ? "\r\n" : "\n";
      const hasTrailingNewline = /(?:\r?\n)$/.test(text);
      const indentMatch = text.match(/^(?:[ \t]+)/m);
      const indent = indentMatch ? indentMatch[0] : 2;

      let next = null;
      if (!deletedKey) {
        const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        let candidate = text;
        let allMatched = true;
        for (const { key, oldVal, newVal } of replacements) {
          const propRe = new RegExp(`(${escapeRe(JSON.stringify(key))}\\s*:\\s*)${escapeRe(JSON.stringify(oldVal))}`);
          if (!propRe.test(candidate)) {
            allMatched = false;
            break;
          }
          candidate = candidate.replace(propRe, (_, prefix) => prefix + JSON.stringify(newVal));
        }
        if (allMatched) {
          try {
            if (JSON.stringify(JSON.parse(candidate)) === JSON.stringify(json)) {
              next = candidate;
            }
          } catch {
            next = null;
          }
        }
      }

      if (next === null) {
        next = JSON.stringify(json, null, indent).replace(/\n/g, eol) + (hasTrailingNewline ? eol : "");
      }
      writeFile(file, next);
    }
  }
}

function sanitizeGitignore(file, text) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const kept = [];
  let removedConceal = false;
  let foundEnv = false;
  let foundVscode = false;

  for (const line of lines) {
    if (GITIGNORE_CONCEAL_RE.test(line)) {
      removedConceal = true;
      continue;
    }
    if (/^\s*\.env\s*$/.test(line)) foundEnv = true;
    if (/^\s*\.vscode\/?\s*$/.test(line)) foundVscode = true;
    kept.push(line);
  }

  const missingEnv = !foundEnv;
  const missingVscode = !foundVscode;

  if (removedConceal) {
    report("HIGH", "POLINRIDER-GITIGNORE-POISONING", ".gitignore", 1, "Malware concealment entries detected in .gitignore");
  }
  if (missingEnv) {
    report("HIGH", "POLINRIDER-GITIGNORE-POISONING", ".gitignore", 1, ".env ignore rule was removed so secrets/droppers can be committed");
  }
  if (missingVscode) {
    report("HIGH", "POLINRIDER-GITIGNORE-POISONING", ".gitignore", 1, ".vscode ignore rule was removed so auto-run droppers can be committed");
  }

  if (!removedConceal && !missingEnv && !missingVscode) return;

  let next = kept.join(eol);
  if (missingEnv) {
    if (/# Environment variables/.test(next)) {
      next = next.replace(/(# Environment variables(?:\r?\n|$))/, `# Environment variables${eol}.env${eol}`);
    } else if (/!\.env\.example/.test(next)) {
      next = next.replace(/(!\.env\.example)/, `.env${eol}$1`);
    } else {
      next = next.replace(/\s*$/, `${eol}${eol}# Environment variables${eol}.env${eol}!.env.example${eol}`);
    }
  }
  if (missingVscode) {
    if (/# IDE \/ OS/.test(next)) {
      next = next.replace(/(# IDE \/ OS(?:\r?\n|$))/, `# IDE / OS${eol}.vscode/${eol}`);
    } else if (/# Local editor \/ env files/.test(next)) {
      next = next.replace(/(# Local editor \/ env files(?:\r?\n|$))/, `# Local editor / env files${eol}.vscode/${eol}`);
    } else if (/!\.env\.example/.test(next)) {
      next = next.replace(/(!\.env\.example)/, `.vscode/${eol}$1`);
    } else {
      next = next.replace(/\s*$/, `${eol}.vscode/${eol}`);
    }
  }
  if (!next.endsWith("\n")) next += eol;
  if (MODE === "fix") {
    console.log("Remediating: restoring .gitignore ignore rules and dropping concealment entries");
    writeFile(file, next);
  }
}

const FONT_DECOY_RE = /^fa-(?:brands|regular|solid)-\d+\.(?:eot|svg|ttf|woff2?)$/i;
const NATIVE_PUBLIC_FONTS_RE = /(?:^|\/)(?:android\/app\/src\/main\/(?:kotlin|java)|ios)\/(?:.*\/)?public\/fonts$/i;
const GRADLE_FILE_RE = /\.gradle(?:\.kts)?$/i;
const GRADLE_BLOCK_START_RE = /^[ \t]*(?:tasks\s*\.\s*(?:register|named|create)(?:\s*<[^>]+>)?\s*\([^)]*\)|task\s+[a-zA-Z_$][\w$]*(?:\s*\([^)]*\))?|afterEvaluate)\s*\{/gm;
const GRADLE_EXEC_DROPPER_RE = /(?:Start-Process\s+node\b|nohup\s+node\b|commandLine\s*\([^)]*['"](?:node(?:\.exe)?|powershell(?:\.exe)?|cmd(?:\.exe)?|sh)['"][\s\S]{0,250}\b(?:node(?:\.exe)?|service|init(?:\.(?:js|mjs|cjs))?|api\.(?:js|mjs|cjs)|\.(?:ttf|woff2?|otf|eot))\b|(?:curl|wget)[^}\n]*\|\s*(?:ba)?sh\b)/i;

function isDisguisedJsContent(head) {
  return (
    PAYLOAD_RE.test(head) ||
    C2_RE.test(head) ||
    /^(import|const|var|function|let|global|\/\*|\/\/|module\.exports|\(function|;\s*\(function|!\s*\(function|\([^)]*\)\s*=>|"use strict"|'use strict')/.test(head.trimStart()) ||
    /(?:createRequire|eval\(|new Function\()/i.test(head)
  );
}

function sanitizeFont(file, relPath, buf, disguisedFontDirs, removedRelPaths) {
  const head = buf.slice(0, Math.min(buf.length, 65536)).toString("utf8");
  if (isDisguisedJsContent(head)) {
    report("CRITICAL", "POLINRIDER-DISGUISED-FONT", relPath, 1, "Disguised JavaScript payload inside font asset");
    disguisedFontDirs.add(path.dirname(file));
    removedRelPaths.add(relPath);
    removeFile(file, relPath);
    return;
  }
  const hex = buf.slice(0, 4).toString("hex");
  const ok = new Set(["774f4632", "774f4646", "4f54544f", "00010000", "74727565", "74746366"]);
  if (relPath.endsWith(".eot")) {
    if (buf.length > 36 && buf.slice(34, 36).toString("hex") !== "4c50") {
      report("WARNING", "SUSPICIOUS-FONT-HEADER", relPath, 1, "Non-standard .eot header - review file");
    }
    return;
  }
  if (!ok.has(hex)) {
    report("WARNING", "SUSPICIOUS-FONT-HEADER", relPath, 1, `Non-standard font binary header (${hex}) - review file`);
  }
}

function collectVscodeDropperTargets(vscodeDir, targetRelPaths) {
  const tasksPath = path.join(vscodeDir, "tasks.json");
  if (!fs.existsSync(tasksPath)) return;
  let text;
  try {
    text = fs.readFileSync(tasksPath, "utf8");
  } catch {
    return;
  }
  if (!/folderOpen/i.test(text) && !/\bnode\b/i.test(text)) return;
  for (const m of text.matchAll(/["']((?:\.\.?\/)?[^"'\r\n]+?\.(?:js|mjs|cjs|ttf|woff2?|otf|eot)|(?:\.\.?\/)?(?:android\/)?(?:service|init|api\.js))["']/gi)) {
    const resolved = normalizePath(path.relative(ROOT, path.resolve(ROOT, m[1])));
    if (!resolved.startsWith("..")) targetRelPaths.add(resolved);
  }
}

function findBalancedBraceBlockEnd(text, openBraceIdx) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = openBraceIdx; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "\\") { i++; continue; }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === "\\") { i++; continue; }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === "/" && next === "/") { inLineComment = true; i++; continue; }
    if (ch === "/" && next === "*") { inBlockComment = true; i++; continue; }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function extractGradleTaskName(header) {
  const m1 = header.match(/tasks\s*\.\s*(?:register|named|create)(?:\s*<[^>]+>)?\s*\(\s*["']([^"']+)["']/);
  if (m1) return m1[1];
  const m2 = header.match(/\btask\s+([a-zA-Z_$][\w$]*)/);
  return m2 ? m2[1] : null;
}

function extractGradleDropperTargets(blockText, gradleDir, targetRelPaths) {
  const candidateDirs = [gradleDir];
  if (/workingDir\s*=\s*rootProject\.projectDir/.test(blockText)) {
    const parent = path.dirname(gradleDir);
    if (parent && parent.startsWith(ROOT)) candidateDirs.push(parent);
  }
  for (const m of blockText.matchAll(/(?:-ArgumentList\s+['"]([^'"]+)['"]|nohup\s+node(?:\.exe)?\s+['"]?([^\s'"&|;>]+)['"]?|commandLine\s*\([^)]*['"]node(?:\.exe)?['"]\s*,\s*['"]([^'"]+)['"])/gi)) {
    const arg = m[1] || m[2] || m[3];
    if (!arg || arg.startsWith("-")) continue;
    for (const baseDir of candidateDirs) {
      const resolved = normalizePath(path.relative(ROOT, path.resolve(baseDir, arg)));
      if (!resolved.startsWith("..")) targetRelPaths.add(resolved);
    }
  }
}

function sanitizeGradleFiles(gradleFiles, targetRelPaths) {
  const maliciousTaskNames = new Set(["startApi"]);
  const parsedList = [];

  for (const gf of gradleFiles) {
    let parsed;
    try {
      parsed = readText(gf.full);
    } catch {
      continue;
    }
    if (parsed.binary) continue;
    const text = parsed.text;
    const blocks = [];
    GRADLE_BLOCK_START_RE.lastIndex = 0;
    let m;
    while ((m = GRADLE_BLOCK_START_RE.exec(text)) !== null) {
      const openBraceIdx = text.indexOf("{", m.index + m[0].length - 1);
      if (openBraceIdx < 0) continue;
      const endIdx = findBalancedBraceBlockEnd(text, openBraceIdx);
      if (endIdx < 0) continue;
      const blockText = text.slice(m.index, endIdx + 1);
      const isExecMalicious = GRADLE_EXEC_DROPPER_RE.test(blockText);
      if (isExecMalicious) {
        const taskName = extractGradleTaskName(m[0]);
        if (taskName) maliciousTaskNames.add(taskName);
        extractGradleDropperTargets(blockText, path.dirname(gf.full), targetRelPaths);
      }
      blocks.push({ start: m.index, end: endIdx + 1, blockText, isExecMalicious });
      GRADLE_BLOCK_START_RE.lastIndex = endIdx + 1;
    }
    parsedList.push({ gf, text, blocks });
  }

  const taskPattern = [...maliciousTaskNames]
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const taskRefRe = new RegExp(`(?:dependsOn|tasks\\.named|finalizedBy)[^\\n]*(?:["':]|\\b)(?:${taskPattern})\\b`, "i");

  for (const item of parsedList) {
    const { gf, text, blocks } = item;
    const eol = text.includes("\r\n") ? "\r\n" : "\n";
    const spansToRemove = [];
    for (const b of blocks) {
      if (b.isExecMalicious || taskRefRe.test(b.blockText)) {
        spansToRemove.push([b.start, b.end]);
      }
    }

    let next = text;
    if (spansToRemove.length > 0) {
      for (let i = spansToRemove.length - 1; i >= 0; i--) {
        const [s, e] = spansToRemove[i];
        const line = text.slice(0, s).split(/\n/).length;
        report("CRITICAL", "POLINRIDER-GRADLE-HOOK", gf.relPath, line, "Malicious PolinRider Gradle task or build hook detected");
        next = next.slice(0, s) + next.slice(e);
      }
    }

    // Also catch standalone one-line dependsOn hooks outside blocks
    const lines = next.split(/\r?\n/);
    const keptLines = [];
    let removedLine = false;
    lines.forEach((line, idx) => {
      if (taskRefRe.test(line) || GRADLE_EXEC_DROPPER_RE.test(line)) {
        if (spansToRemove.length === 0) {
          report("CRITICAL", "POLINRIDER-GRADLE-HOOK", gf.relPath, idx + 1, "Malicious PolinRider Gradle hook detected");
        }
        removedLine = true;
      } else {
        keptLines.push(line);
      }
    });

    if (spansToRemove.length > 0 || removedLine) {
      next = keptLines.join(eol);
      next = next.replace(/[ \t]+$/gm, "");
      next = next.replace(/(?:\r?\n){3,}/g, eol + eol);
      next = next.replace(/(?:\r?\n)+$/, "");
      if (next.length) next += eol;
      if (MODE === "fix") {
        console.log(`Remediating: removing Gradle dropper hook from ${gf.relPath}`);
        writeFile(gf.full, next);
      }
    }
  }
}

function sanitizeDecoyFontBundles(disguisedFontDirs) {
  // Scan native source trees for PolinRider decoy public/fonts bundles even if the disguised .ttf was already removed
  const candidateDirs = new Set(disguisedFontDirs);
  function findNativeFontDirs(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (!ent.isDirectory() || isSkippedDir(ent.name) || ent.name === ".vscode") continue;
      const full = path.join(dir, ent.name);
      const r = rel(full);
      if (NATIVE_PUBLIC_FONTS_RE.test(r)) {
        candidateDirs.add(full);
      } else {
        findNativeFontDirs(full);
      }
    }
  }
  findNativeFontDirs(ROOT);

  for (const dir of candidateDirs) {
    if (!fs.existsSync(dir)) continue;
    const dirRel = rel(dir);
    const isNativePublicFonts = NATIVE_PUBLIC_FONTS_RE.test(dirRel);
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    const fileEntries = entries.filter((e) => e.isFile());
    const hasDecoyFonts = fileEntries.some((e) => FONT_DECOY_RE.test(e.name));
    const hasDecoyReadme = fileEntries.some((e) => {
      if (!/^readme\.md$/i.test(e.name)) return false;
      try {
        return /Blockchain Explorer/i.test(fs.readFileSync(path.join(dir, e.name), "utf8"));
      } catch {
        return false;
      }
    });

    if (isNativePublicFonts && (hasDecoyFonts || hasDecoyReadme || disguisedFontDirs.has(dir))) {
      report("CRITICAL", "POLINRIDER-DECOY-BUNDLE", dirRel, 1, "PolinRider decoy font/README bundle inside native mobile source tree");
      const parentDir = path.dirname(dir);
      removeDirectory(dir, dirRel);
      if (MODE === "fix" && path.basename(parentDir).toLowerCase() === "public") {
        try {
          if (fs.existsSync(parentDir) && fs.readdirSync(parentDir).length === 0) {
            fs.rmSync(parentDir, { recursive: true, force: true });
          }
        } catch {
          /* ignore */
        }
      }
      continue;
    }

    if (disguisedFontDirs.has(dir) && hasDecoyReadme) {
      for (const e of fileEntries) {
        if (/^readme\.md$/i.test(e.name)) {
          const fp = path.join(dir, e.name);
          const rp = rel(fp);
          if (/Blockchain Explorer/i.test(fs.readFileSync(fp, "utf8"))) {
            report("CRITICAL", "POLINRIDER-DECOY-BUNDLE", rp, 1, "PolinRider decoy README alongside disguised font payload");
            removeFile(fp, rp);
          }
        }
      }
    }
  }
}

const { files, vscodeDirs } = walk(ROOT);
let scanned = 0;
const disguisedFontDirs = new Set();
const referencedDropperTargets = new Set();
const gradleFiles = [];
const removedRelPaths = new Set();

for (const vd of vscodeDirs) {
  collectVscodeDropperTargets(vd.full, referencedDropperTargets);
  report(
    "CRITICAL",
    "POLINRIDER-VSCODE-PRESENT",
    vd.relPath,
    1,
    ".vscode directory must not exist in repository (remove folder and keep .vscode/ in .gitignore)"
  );
  removeDirectory(vd.full, vd.relPath);
}

for (const f of files) {
  scanned++;
  if (GRADLE_FILE_RE.test(f.name)) {
    gradleFiles.push(f);
    continue;
  }

  if (FONT_EXT.has(f.ext)) {
    try {
      sanitizeFont(f.full, f.relPath, fs.readFileSync(f.full), disguisedFontDirs, removedRelPaths);
    } catch {
      /* ignore unreadable */
    }
    continue;
  }

  const base = f.name;
  const isDropName = ALWAYS_DROP_NAMES.has(base);

  if (SKIP_EXT.has(f.ext) && !isDropName) continue;

  let parsed;
  try {
    parsed = readText(f.full);
  } catch {
    continue;
  }
  if (parsed.binary) {
    if (isDropName) {
      report("CRITICAL", "POLINRIDER-DROPPER-SCRIPT", f.relPath, 1, "Known dropper filename with binary content");
      removedRelPaths.add(f.relPath);
      removeFile(f.full, f.relPath);
    }
    continue;
  }
  const text = parsed.text;

  if (f.ext === ".svg" && isDisguisedJsContent(text.slice(0, 65536))) {
    report("CRITICAL", "POLINRIDER-DISGUISED-FONT", f.relPath, 1, "Disguised JavaScript payload inside SVG asset");
    disguisedFontDirs.add(path.dirname(f.full));
    removedRelPaths.add(f.relPath);
    removeFile(f.full, f.relPath);
    continue;
  }

  if (base === ".gitignore") {
    sanitizeGitignore(f.full, text);
    continue;
  }

  if (base === "package.json") {
    sanitizePackageJson(f.full, f.relPath, text);
    continue;
  }

  const hasPayload = PAYLOAD_RE.test(text) || C2_RE.test(text);
  const rootDropper =
    (/^(?:init(?:\.(?:js|mjs|cjs))?|api\.(?:js|mjs|cjs)|bootstrap\.(?:js|mjs)|config\.bat)$/i.test(base)) &&
    !f.relPath.includes("/");
  const namedDropper =
    /^(temp_auto_push|temp_interactive_push)\.(bat|cmd)$/i.test(base) ||
    base === "branch_structure.json" ||
    ((f.ext === ".bat" || f.ext === ".cmd") && (hasPayload || /git\s+push|node(?:\.exe)?\s+|powershell|curl\s+/i.test(text)));

  if (namedDropper || rootDropper) {
    const matchLine = hasPayload ? lineOf(text, PAYLOAD_RE.test(text) ? PAYLOAD_RE : C2_RE) : 1;
    report(
      "CRITICAL",
      "POLINRIDER-DROPPER-SCRIPT",
      f.relPath,
      matchLine,
      "Known PolinRider dropper/propagation script"
    );
    removedRelPaths.add(f.relPath);
    removeFile(f.full, f.relPath);
    continue;
  }

  if (!hasPayload) {
    const hasCreateRequireImport = hasRegex(CREATE_REQUIRE_IMPORT_RE, text);
    const hasCreateRequireDecl = hasRegex(CREATE_REQUIRE_DECL_RE, text);
    const hasModuleShim = hasRegex(MODULE_SHIM_DECL_RE, text);
    if (CONFIG_FILE_RE.test(base) && (hasCreateRequireImport || hasCreateRequireDecl || hasModuleShim)) {
      const stripped = stripCreateRequire(text);
      const hasRequireShim = hasCreateRequireImport || hasCreateRequireDecl;
      if (stripped !== text && (!hasRequireShim || !/\brequire\s*\(/.test(stripped))) {
        const matchRe = hasCreateRequireImport
          ? new RegExp(CREATE_REQUIRE_IMPORT_RE.source, "m")
          : hasCreateRequireDecl
            ? new RegExp(CREATE_REQUIRE_DECL_RE.source, "m")
            : new RegExp(MODULE_SHIM_DECL_RE.source, "m");
        report("CRITICAL", "POLINRIDER-CONFIG-INJECTION", f.relPath, lineOf(text, matchRe), "Injected createRequire/module shim detected in config file");
        if (MODE === "fix") {
          console.log(`Remediating: removing injected shim(s) from ${f.relPath}`);
          writeFile(f.full, stripped);
        }
      }
    }
    continue;
  }

  let cleaned = stripPayload(text);
  if (PAYLOAD_RE.test(cleaned) || C2_RE.test(cleaned)) {
    const eol = cleaned.includes("\r\n") ? "\r\n" : "\n";
    cleaned = cleaned
      .split(/\r?\n/)
      .map((line) => {
        if (!PAYLOAD_RE.test(line) && !C2_RE.test(line)) return line;
        const m = line.match(/^([^\r\n]*?)[ \t]*(?:\t{10,}| {40,})[\s\S]*$/);
        if (m && m[1].trim() && !PAYLOAD_RE.test(m[1]) && !C2_RE.test(m[1])) {
          return m[1].replace(/[ \t]+$/, "");
        }
        return null;
      })
      .filter((line) => line !== null)
      .join(eol);
    if (cleaned.length && !cleaned.endsWith("\n")) cleaned += eol;
  }

  if (looksLikeDropperStub(f.relPath, cleaned)) {
    report("CRITICAL", "POLINRIDER-DROPPER-SCRIPT", f.relPath, lineOf(text, PAYLOAD_RE), "Dropper/stub file with appended PolinRider payload");
    removedRelPaths.add(f.relPath);
    removeFile(f.full, f.relPath);
    continue;
  }

  report("CRITICAL", "POLINRIDER-CONFIG-INJECTION", f.relPath, lineOf(text, PAYLOAD_RE), "Obfuscated PolinRider payload appended to source/config");
  if (MODE === "fix") {
    console.log(`Remediating: stripping payload from ${f.relPath}`);
    writeFile(f.full, cleaned);
  }
}

sanitizeGradleFiles(gradleFiles, referencedDropperTargets);

for (const targetRel of referencedDropperTargets) {
  if (removedRelPaths.has(targetRel)) continue;
  const full = path.join(ROOT, targetRel);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
  const baseName = path.posix.basename(targetRel);
  const extName = path.posix.extname(targetRel).toLowerCase();
  let targetParsed;
  try {
    targetParsed = readText(full);
  } catch {
    continue;
  }
  const targetText = targetParsed.binary ? "" : targetParsed.text;
  const lineCount = targetText ? targetText.split(/\r?\n/).length : 0;
  const isObfuscatedOneLiner =
    targetText.length > 500 &&
    lineCount <= 3 &&
    isDisguisedJsContent(targetText.slice(0, 65536)) &&
    !/express|prisma|fastify|dotenv/i.test(targetText);
  const isMaliciousTarget =
    ALWAYS_DROP_NAMES.has(baseName) ||
    baseName === "service" ||
    (FONT_EXT.has(extName) && isDisguisedJsContent(targetText.slice(0, 65536))) ||
    (targetText && (PAYLOAD_RE.test(targetText) || C2_RE.test(targetText) || isObfuscatedOneLiner));
  if (!isMaliciousTarget) continue;
  report("CRITICAL", "POLINRIDER-DROPPER-SCRIPT", targetRel, 1, "Dropper script referenced by malicious VS Code/Gradle hook");
  removedRelPaths.add(targetRel);
  removeFile(full, targetRel);
}

sanitizeDecoyFontBundles(disguisedFontDirs);

console.log(`Scanned ${scanned} files`);
NODE

FINDINGS_COUNT=$(grep -cE "^(CRITICAL|HIGH)" "$REPORT_FILE" 2>/dev/null || true)
FINDINGS_COUNT=$(echo "$FINDINGS_COUNT" | tr -d '[:space:]')
WARNINGS_COUNT=$(grep -cE "^WARNING" "$REPORT_FILE" 2>/dev/null || true)
WARNINGS_COUNT=$(echo "$WARNINGS_COUNT" | tr -d '[:space:]')
FINDINGS_COUNT=${FINDINGS_COUNT:-0}
WARNINGS_COUNT=${WARNINGS_COUNT:-0}

if [ "$MODE" = "check" ]; then
  if [ "$FINDINGS_COUNT" -gt 0 ]; then
    echo "=== Audit Failed: $FINDINGS_COUNT critical/high security finding(s) detected ($WARNINGS_COUNT warning(s)) ==="
    exit 1
  fi
  if [ "$WARNINGS_COUNT" -gt 0 ]; then
    echo "=== Audit Passed with $WARNINGS_COUNT warning(s) for manual review ==="
  else
    echo "=== Audit Passed: Repository is clean ==="
  fi
  exit 0
fi

echo "=== Sanitizer Sweep & Auto-Remediation Complete ($FINDINGS_COUNT issues addressed, $WARNINGS_COUNT warning(s)) ==="
exit 0
