// core/cua/analysis/analysis_script.cjs
"use strict";

/**
 * ====================================================
 * CUA vs LLM — Quantitative Comparative Analysis
 * (Section 5 — 100% aligned to your article)
 * ====================================================
 *
 * Computes ONLY the metrics you will report in Results:
 * - LWC: Length of Workflow to Convergence (# model invocations to reach convergence checkpoint)
 * - TDS: Semantic Deviation Rate = avg semantic distance between anchor A and objective_i at each checkpoint
 * - EAS: Epistemic Alignment Score = semantic similarity between anchor A and FINAL synthesis output
 * - AEE: Anchored Epistemic Expansion = TDS × EAS
 * - ICI: Instrumental Coverage Index = |distinct UCI classes explicitly identified|
 * - TOK: Total tokens (aggregate reporting / commentary; MUST reflect REAL token usage, not char counts)
 *
 * IMPORTANT (folders):
 * Your artifacts are split across:
 * - core/llm/benchmarks : prompt_<id>.txt, *.jsonl, llm_<id>.txt (final synthesis)
 * - core/cua/benchmarks : prompt_<id>.txt, *.jsonl, cua_human_<id>.txt (final synthesis), cua_technical_<id>.txt
 *
 * This script accepts ONE directory argument, and automatically resolves BOTH benchmark dirs:
 * - core/llm/benchmarks
 * - core/cua/benchmarks
 *
 * Usage:
 *   node analysis_script.cjs <benchmarks_dir>
 *
 * Examples:
 *   node core/cua/analysis/analysis_script.cjs core/llm/benchmarks
 *   node core/cua/analysis/analysis_script.cjs core/cua/benchmarks
 *
 * Env:
 *   OPENAI_API_KEY=...
 *   EMBED_MODEL=text-embedding-3-small  (default)
 */

require("dotenv").config();

const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

// ====================================================
// OUTPUT BUFFER
// ====================================================
let OUT = "";
const log = (l = "") => {
  console.log(l);
  OUT += l + "\n";
};

// ====================================================
// CONFIG — Embeddings (required)
// ====================================================
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
if (!OPENAI_API_KEY) {
  console.error(
    "Missing OPENAI_API_KEY. Semantic metrics (TDS/EAS/AEE) require embeddings."
  );
  process.exit(1);
}

const EMBED_MODEL = process.env.EMBED_MODEL || "text-embedding-3-small";
const client = new OpenAI({ apiKey: OPENAI_API_KEY });

// ====================================================
// UCI CANONICAL DEFINITIONS
// ====================================================
const UCI_CLASSES = new Set([
  "computational",
  "experimental",
  "instrumentation",
  "organizational",
  "design",
  "documentation",
  "educational",
  "regulatory",
  "geographical",
  "economic",
]);

// ====================================================
// FILE HELPERS
// ====================================================
function readIfExists(filePath) {
  try {
    return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  } catch {
    return "";
  }
}

function safeJSONParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

/**
 * Robust decode for Windows:
 * - Detect UTF-16LE vs UTF-8
 * - Normalize BOM
 */
function readTextAutoEncoding(filePath) {
  const buf = fs.readFileSync(filePath);
  let nulls = 0;
  for (let i = 0; i < Math.min(buf.length, 4000); i++) {
    if (buf[i] === 0x00) nulls++;
  }
  const isUtf16 = nulls > 10;
  const text = buf.toString(isUtf16 ? "utf16le" : "utf8");
  return text.replace(/^\uFEFF/, "");
}

/**
 * Extract all JSON objects from a line, even if multiple objects exist:
 *   "{...} {...} {...}"
 * Also tolerates prefixes before the first "{"
 */
function extractAllJsonObjectsFromLine(line) {
  if (!line) return [];
  let s = String(line).replace(/^\uFEFF/, "");

  const first = s.indexOf("{");
  if (first === -1) return [];
  s = s.slice(first);

  const out = [];
  let depth = 0;
  let start = -1;
  let inStr = false;
  let esc = false;

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];

    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }

    if (ch === '"') {
      inStr = true;
      continue;
    }

    if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && start !== -1) {
        out.push(s.slice(start, i + 1).trim());
        start = -1;
      }
    }
  }

  return out;
}

function normText(t) {
  return String(t || "").replace(/\s+/g, " ").trim();
}

// ====================================================
// PATH RESOLUTION (reads from both core/llm/benchmarks and core/cua/benchmarks)
// ====================================================
function detectSiblingBenchmarks(inputDir) {
  const abs = path.resolve(inputDir);
  const parts = abs.split(path.sep);

  const idxBench = parts.lastIndexOf("benchmarks");
  let coreDir = null;

  if (idxBench >= 1) {
    const idxCore = parts.lastIndexOf("core");
    if (idxCore >= 0) coreDir = parts.slice(0, idxCore + 1).join(path.sep);
    else coreDir = path.resolve(abs, "..", ".."); // fallback
  } else {
    coreDir = path.resolve(abs, "..", "..");
  }

  const llmBench = path.join(coreDir, "llm", "benchmarks");
  const cuaBench = path.join(coreDir, "cua", "benchmarks");

  // neutral output dir (important for reviewers)
  const analysisDir = path.join(coreDir, "benchmarks", "analysis");

  return {
    coreDir,
    llmBench,
    cuaBench,
    analysisDir,
    inputDir: abs,
  };
}

function pickFirstExisting(paths) {
  for (const p of paths) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ====================================================
// SECTION 5 CHECKPOINT DEFINITIONS (STRICT)
// ====================================================
// LLM convergence checkpoint
const LLM_CONVERGENCE = "LLM_STEP_5_SYNTHESIS";

// CUA convergence checkpoint (Stage 4 synthesis)
const CUA_CONVERGENCE = "STAGE_4_INTERPRETATION_SYNTHESIS";

// Stage 5 exists in your logs as extra measurement resolution, not a cognitive stage.
// We do NOT use it for LWC convergence, but we DO use its text as the FINAL synthesis output (EAS).
const CUA_STAGE5_NARRATIVE = "STAGE_5_NARRATIVE_REALIZATION";

function getMode(obj) {
  const m = (obj.mode || "").toLowerCase().trim();
  if (m) return m;
  const em = (obj.epistemic_mode || "").toLowerCase().trim();
  return em;
}

function isLLMCheckpoint(l) {
  return (
    getMode(l) === "llm" &&
    typeof l.step_id === "string" &&
    l.step_id.startsWith("LLM_STEP_")
  );
}

function isCUACheckpoint(l) {
  if (getMode(l) !== "cua") return false;
  if (typeof l.step_id !== "string") return false;

  // Stage 5 counts as an evaluable checkpoint ONLY if it is flagged final human
  if (l.step_id === CUA_STAGE5_NARRATIVE) return l.is_final_human === true;

  // Stages 1..4 are evaluable checkpoints
  return (
    l.step_id.startsWith("STAGE_1_") ||
    l.step_id.startsWith("STAGE_2_") ||
    l.step_id.startsWith("STAGE_3_") ||
    l.step_id === CUA_CONVERGENCE
  );
}

function isConvergenceCheckpoint(l) {
  const m = getMode(l);
  if (m === "llm") return l.step_id === LLM_CONVERGENCE;
  if (m === "cua") return l.step_id === CUA_CONVERGENCE;
  return false;
}

// ====================================================
// FINAL TEXT EXTRACTION (EAS)
// ====================================================
function extractIntegratedNarrative(text = "") {
  const t = String(text || "");
  const m = t.match(
    /\[INTEGRATED_NARRATIVE\]([\s\S]*?)\[\/INTEGRATED_NARRATIVE\]/i
  );
  const inside = m?.[1]?.trim();
  return inside && inside.length ? inside : t.trim();
}

// ====================================================
// TOKENS — MUST reflect REAL token usage
// ====================================================
// IMPORTANT:
// - Some historical logs used char length incorrectly.
// - We strictly ignore any "CUA" meta step tokens.
// - We ignore implausibly huge per-step totals as a safety guard.
function tokensFromLog(l, diagnostics) {
  const model = String(l.model || "").trim();
  const stepId = String(l.step_id || "");
  const total = Number(l.total_tokens || 0);

  // Never count tokens for meta CUA step (no model call)
  if (model.toUpperCase() === "CUA") return 0;

  // Safety guard for old char-count logs:
  // If total_tokens is absurdly large for a single invocation, treat as invalid.
  // (Typical per-invocation totals are far below this in your setup.)
  if (total > 20000) {
    diagnostics.badTokenEntries.push({
      execution_id: l.execution_id,
      mode: getMode(l),
      step_id: stepId,
      model,
      total_tokens: total,
      reason: "total_tokens > 20000 (likely char length or corrupted usage)",
    });
    return 0;
  }

  return Number.isFinite(total) ? total : 0;
}

// ====================================================
// Embedding cache
// ====================================================
function loadEmbedCache(cachePath) {
  try {
    if (!fs.existsSync(cachePath)) return {};
    const raw = fs.readFileSync(cachePath, "utf8");
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

function saveEmbedCache(cachePath, cacheObj) {
  try {
    fs.writeFileSync(cachePath, JSON.stringify(cacheObj, null, 2), "utf8");
  } catch {
    // ignore
  }
}

function cosine(a, b) {
  if (
    !a ||
    !b ||
    !Array.isArray(a) ||
    !Array.isArray(b) ||
    a.length !== b.length
  )
    return 0;
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = Number(a[i] || 0);
    const y = Number(b[i] || 0);
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

async function embedMany(texts, cache, cacheKeyPrefix = "") {
  const out = new Array(texts.length).fill(null);

  const need = [];
  const needIdx = [];

  for (let i = 0; i < texts.length; i++) {
    const t = normText(texts[i]);
    const key = `${cacheKeyPrefix}${EMBED_MODEL}::${t}`;
    if (!t) {
      out[i] = null;
      continue;
    }
    if (cache[key]) {
      out[i] = cache[key];
    } else {
      need.push(t);
      needIdx.push(i);
    }
  }

  if (!need.length) return out;

  const resp = await client.embeddings.create({
    model: EMBED_MODEL,
    input: need,
  });

  const data = resp && resp.data ? resp.data : [];
  for (let j = 0; j < need.length; j++) {
    const emb =
      data[j] && Array.isArray(data[j].embedding) ? data[j].embedding : null;
    const idx = needIdx[j];
    const t = need[j];
    const key = `${cacheKeyPrefix}${EMBED_MODEL}::${t}`;
    if (emb) cache[key] = emb;
    out[idx] = emb;
  }

  return out;
}

// ====================================================
// CORE ANALYSIS (Section 5 aligned)
// ====================================================
async function analyze(logs, dirs, cachePath, diagnostics) {
  const { llmBench, cuaBench } = dirs;
  const runs = {};

  for (const l of logs) {
    const mode = getMode(l);
    if (mode !== "cua" && mode !== "llm") continue;

    const isCheckpoint = mode === "llm" ? isLLMCheckpoint(l) : isCUACheckpoint(l);
    if (!isCheckpoint) continue;

    const execId = l.execution_id;
    if (!execId) continue;

    const key = `${mode}_${execId}`;

    if (!runs[key]) {
      // Anchor prompt
      const promptPath = pickFirstExisting([
        path.join(llmBench, `prompt_${execId}.txt`),
        path.join(cuaBench, `prompt_${execId}.txt`),
      ]);

      // Final synthesis text used for EAS (output-level alignment)
      const llmFinalPath = pickFirstExisting([
        path.join(llmBench, `llm_${execId}.txt`),
        path.join(cuaBench, `llm_${execId}.txt`),
      ]);

      const cuaFinalPath = pickFirstExisting([
        path.join(cuaBench, `cua_human_${execId}.txt`),
        path.join(llmBench, `cua_human_${execId}.txt`),
      ]);

      const finalRaw =
        mode === "llm"
          ? llmFinalPath
            ? readIfExists(llmFinalPath).trim()
            : ""
          : cuaFinalPath
          ? readIfExists(cuaFinalPath).trim()
          : "";

      // For CUA, EAS should be computed on the FINAL synthesized output.
      // Your CUA engine writes narrative-only to cua_human_<id>.txt; if tags exist, we extract [INTEGRATED_NARRATIVE].
      const finalText =
        mode === "cua" ? extractIntegratedNarrative(finalRaw) : finalRaw;

      runs[key] = {
        mode,
        exec: execId,
        anchor: promptPath ? readIfExists(promptPath).trim() : "",

        // For EAS: final output text, per-mode
        final_text: finalText,

        // For TDS: objectives per checkpoint
        objectives: [],

        // LWC: convergence step index among checkpoints
        checkpoints_observed: 0,
        convergence_checkpoint_observed: 0,

        // TOK: sum of REAL token usage only
        tok_total: 0,

        // ICI: distinct UCI classes explicitly identified
        uci_classes: new Set(),
      };
    }

    const r = runs[key];

    // checkpoint counting (structural)
    r.checkpoints_observed++;

    // TOK — REAL tokens only (non-meta steps; guard against corrupted values)
    r.tok_total += tokensFromLog(l, diagnostics);

    // LWC — convergence checkpoint index
    if (!r.convergence_checkpoint_observed && isConvergenceCheckpoint(l)) {
      r.convergence_checkpoint_observed = r.checkpoints_observed;
    }

    // TDS objective_i: declared objective at each checkpoint (or empty string)
    if (typeof l.objective === "string" && l.objective.trim()) {
      r.objectives.push(l.objective.trim());
    } else {
      r.objectives.push("");
    }

    // ICI: read uci_map if present (instrument visibility only)
    if (Array.isArray(l.uci_map)) {
      l.uci_map.forEach((u) => {
        if (!u || typeof u !== "object") return;
        if (typeof u.class === "string") {
          const cls = u.class.toLowerCase().trim();
          if (UCI_CLASSES.has(cls)) r.uci_classes.add(cls);
        }
      });
    }
  }

  // Embeddings
  const cache = loadEmbedCache(cachePath);
  const runList = Object.values(runs);

  const anchors = runList.map((r) => r.anchor || "");
  const finals = runList.map((r) => r.final_text || "");

  const allObjectives = [];
  const objOffsets = [];
  let cursor = 0;
  for (let i = 0; i < runList.length; i++) {
    const start = cursor;
    const objs = runList[i].objectives || [];
    for (const o of objs) allObjectives.push(o || "");
    cursor += objs.length;
    objOffsets.push([start, cursor]);
  }

  const anchorEmbeds = await embedMany(anchors, cache, "A::");
  const finalEmbeds = await embedMany(finals, cache, "F::");
  const objEmbeds = await embedMany(allObjectives, cache, "O::");

  saveEmbedCache(cachePath, cache);

  // Compute metrics
  const out = [];

  for (let i = 0; i < runList.length; i++) {
    const r = runList[i];
    const A = anchorEmbeds[i];

    // LWC: number of checkpoints until convergence checkpoint
    const lwc = r.convergence_checkpoint_observed || r.checkpoints_observed;

    // TDS: avg (1 - cos(anchor, objective_i))
    const [s, e] = objOffsets[i];
    const objsE = objEmbeds.slice(s, e);

    let tds_sum = 0;
    let tds_n = 0;

    for (let k = 0; k < objsE.length; k++) {
      const O = objsE[k];
      if (!A || !O) continue;
      const sim = cosine(A, O);
      const dist = 1 - sim;
      if (Number.isFinite(dist)) {
        tds_sum += dist;
        tds_n++;
      }
    }
    const tds = tds_n ? tds_sum / tds_n : 0;

    // EAS: similarity between anchor and FINAL synthesized output (cos)
    const F = finalEmbeds[i];
    const eas = A && F ? cosine(A, F) : 0;

    // AEE = TDS × EAS
    const aee = tds * eas;

    // ICI: |distinct UCI classes|
    const ici = r.uci_classes.size;

    out.push({
      execution_id: r.exec,
      mode: r.mode,

      lwc,
      tds,
      eas,
      aee,
      ici,

      tok: r.tok_total,

      // diagnostics only
      _has_prompt: Boolean(r.anchor && r.anchor.trim()),
      _has_final: Boolean(r.final_text && r.final_text.trim()),
      _checkpoints_observed: r.checkpoints_observed,
      _convergence_checkpoint_observed:
        r.convergence_checkpoint_observed || r.checkpoints_observed,
    });
  }

  return out;
}

// ====================================================
// REPORTING (only metrics you use + TOK)
// ====================================================
const TABLE_ID_DEFS = "CUA_METRIC_DEFINITIONS_SECTION5_RESULTS_ALIGNED";
const TABLE_ID_PER_EXEC = "CUA_METRICS_TABLE_SECTION5_RESULTS_ALIGNED_PER_EXEC";
const TABLE_ID_GLOBAL = "CUA_METRICS_TABLE_SECTION5_RESULTS_ALIGNED_GLOBAL";

function printMetricDefinitionsTable() {
  log(`TABLE ID: ${TABLE_ID_DEFS}`);
  log("| Metric ID | Name | Definition | Notes |");
  log("|---|---|---|---|");
  log(
    "| LWC | Length of Workflow to Convergence | # model invocations until convergence checkpoint | CUA converges at STAGE_4; LLM converges at LLM_STEP_5 |"
  );
  log(
    "| TDS | Semantic Deviation Rate | avg semantic distance between anchor A and objective_i at each checkpoint (1 - cos) | A = prompt; objective_i = declared checkpoint objective |"
  );
  log(
    "| EAS | Epistemic Alignment Score | semantic similarity between anchor A and the final synthesized output (cos) | Output-level alignment of final synthesis |"
  );
  log("| AEE | Anchored Epistemic Expansion | TDS × EAS | High when expansion is substantial and aligned |");
  log(
    "| ICI | Instrumental Coverage Index | |distinct UCI classes identified| | Instrument visibility only; no execution required |"
  );
  log(
    "| TOK | Total Tokens | sum(total_tokens over REAL model invocations only) | Cost / commentary (not a core epistemic metric) |"
  );
  log("");
}

function printPerExecutionTable(analyzed) {
  log(`TABLE ID: ${TABLE_ID_PER_EXEC}`);
  log("| Execution ID | Mode | LWC ↓ | TDS ↓ | EAS ↑ | AEE ↑ | ICI ↑ | TOK ↓ |");
  log("|---|---|---:|---:|---:|---:|---:|---:|");

  const f3 = (x) => Number(x || 0).toFixed(3);

  analyzed
    .slice()
    .sort((a, b) => (a.execution_id + a.mode).localeCompare(b.execution_id + b.mode))
    .forEach((r) => {
      log(
        `| ${r.execution_id} | ${r.mode} | ${f3(r.lwc)} | ${f3(r.tds)} | ${f3(r.eas)} | ${f3(r.aee)} | ${r.ici} | ${Math.round(r.tok).toLocaleString()} |`
      );
    });

  log("");
}

function printGlobalSummaryTable(analyzed) {
  const modes = ["llm", "cua"];
  const summary = {};

  analyzed.forEach((r) => {
    if (!summary[r.mode]) {
      summary[r.mode] = { n: 0, lwc: 0, tds: 0, eas: 0, aee: 0, ici: 0, tok: 0 };
    }
    const s = summary[r.mode];
    s.n++;
    s.lwc += r.lwc;
    s.tds += r.tds;
    s.eas += r.eas;
    s.aee += r.aee;
    s.ici += r.ici;
    s.tok += r.tok;
  });

  const f3 = (x) => Number(x || 0).toFixed(3);

  log(`TABLE ID: ${TABLE_ID_GLOBAL}`);
  log("| Mode | N | LWC ↓ | TDS ↓ | EAS ↑ | AEE ↑ | ICI ↑ | TOK ↓ |");
  log("|---|---:|---:|---:|---:|---:|---:|---:|");

  modes.forEach((m) => {
    const s = summary[m];
    if (!s || !s.n) return;
    const avg = (v) => v / s.n;

    log(
      `| ${m} | ${s.n} | ${f3(avg(s.lwc))} | ${f3(avg(s.tds))} | ${f3(avg(s.eas))} | ${f3(avg(s.aee))} | ${f3(avg(s.ici))} | ${Math.round(avg(s.tok)).toLocaleString()} |`
    );
  });

  log("");
}

// ====================================================
// MAIN
// ====================================================
(async function main() {
  const benchmarkDir = process.argv[2];
  if (!benchmarkDir) {
    console.error("Usage: node analysis_script.cjs <benchmarks_dir>");
    process.exit(1);
  }

  const dirs = detectSiblingBenchmarks(benchmarkDir);
  ensureDir(dirs.analysisDir);

  // Collect .jsonl files from BOTH benchmark dirs (if they exist)
  const jsonlFiles = [];

  const llmFiles = fs.existsSync(dirs.llmBench)
    ? fs.readdirSync(dirs.llmBench).filter((f) => f.endsWith(".jsonl"))
    : [];
  const cuaFiles = fs.existsSync(dirs.cuaBench)
    ? fs.readdirSync(dirs.cuaBench).filter((f) => f.endsWith(".jsonl"))
    : [];

  llmFiles.forEach((f) => jsonlFiles.push(path.join(dirs.llmBench, f)));
  cuaFiles.forEach((f) => jsonlFiles.push(path.join(dirs.cuaBench, f)));

  if (!jsonlFiles.length) {
    console.error(
      `No .jsonl files found in either:\n- ${dirs.llmBench}\n- ${dirs.cuaBench}`
    );
    process.exit(1);
  }

  // Diagnostics
  const diagnostics = {
    badTokenEntries: [],
  };

  let totalLines = 0;
  let jsonObjectsFound = 0;
  let parsedJson = 0;
  let modeKept = 0;

  const logs = [];

  for (const fullPath of jsonlFiles) {
    const raw = readTextAutoEncoding(fullPath);
    const lines = raw.split(/\r?\n/);

    for (const line of lines) {
      totalLines++;
      const jsonStrs = extractAllJsonObjectsFromLine(line);
      if (!jsonStrs.length) continue;

      jsonObjectsFound += jsonStrs.length;
      for (const js of jsonStrs) {
        const obj = safeJSONParse(js);
        if (!obj) continue;
        parsedJson++;

        const mode = getMode(obj);
        if (mode === "cua" || mode === "llm") {
          logs.push(obj);
          modeKept++;
        }
      }
    }
  }

  console.log("Benchmarks dirs:");
  console.log("- inputDir:", dirs.inputDir);
  console.log("- llmBench:", dirs.llmBench);
  console.log("- cuaBench:", dirs.cuaBench);
  console.log("- analysisDir (neutral):", dirs.analysisDir);
  console.log("JSONL files scanned:", jsonlFiles.map((p) => path.basename(p)));
  console.log("Total lines:", totalLines);
  console.log("JSON objects found in lines:", jsonObjectsFound);
  console.log("JSON parsed objects:", parsedJson);
  console.log("Parsed mode entries (llm/cua):", modeKept);
  console.log("Embedding model:", EMBED_MODEL);

  // Cache lives in NEUTRAL analysis dir (reviewer-friendly)
  const cachePath = path.join(dirs.analysisDir, ".emb_cache.json");

  const analyzed = await analyze(logs, dirs, cachePath, diagnostics);

  if (!analyzed.length) {
    log("No evaluable checkpoints found after Section 5 filtering.");
    log("Expected patterns:");
    log("- LLM: step_id LLM_STEP_1..LLM_STEP_5 with mode:'llm'");
    log("- CUA: STAGE_1..STAGE_4 with mode:'cua' (STAGE_5 optional measurement checkpoint)");
  } else {
    // Hard warning if finals are missing (EAS may be 0)
    const missingFinal = analyzed.filter((r) => r._has_prompt && !r._has_final);
    if (missingFinal.length) {
      console.warn("\n⚠️ WARNING: Some runs are missing final synthesis text (EAS may be 0):");
      missingFinal.slice(0, 20).forEach((r) => {
        console.warn(`- ${r.mode} ${r.execution_id}`);
      });
      if (missingFinal.length > 20) console.warn(`... +${missingFinal.length - 20} more`);
      console.warn(
        "Fix by ensuring:\n" +
          "- LLM: core/llm/benchmarks/llm_<execution_id>.txt exists\n" +
          "- CUA: core/cua/benchmarks/cua_human_<execution_id>.txt exists\n"
      );
    }

    // Token sanity warnings (detect old char-count contamination)
    if (diagnostics.badTokenEntries.length) {
      console.warn(
        `\n⚠️ WARNING: ${diagnostics.badTokenEntries.length} token entries were ignored as invalid (likely old char-count logs).`
      );
      diagnostics.badTokenEntries.slice(0, 10).forEach((e) => {
        console.warn(`- ${e.mode} ${e.execution_id} ${e.step_id} total_tokens=${e.total_tokens} (${e.reason})`);
      });
      if (diagnostics.badTokenEntries.length > 10) {
        console.warn(`... +${diagnostics.badTokenEntries.length - 10} more`);
      }
      console.warn(
        "To fully align TOK, ensure your engines log REAL completion.usage.total_tokens (and never string length)."
      );
    }

    printMetricDefinitionsTable();
    printPerExecutionTable(analyzed);
    printGlobalSummaryTable(analyzed);
  }

  // Save output in NEUTRAL analysis directory (not inside cua or llm)
  const OUTPUT_FILE = path.join(
    dirs.analysisDir,
    "analysis_summary_SECTION5_RESULTS_ALIGNED.txt"
  );

  fs.writeFileSync(OUTPUT_FILE, OUT, "utf8");
  console.log(`📄 Analysis saved to ${OUTPUT_FILE}`);
})().catch((err) => {
  console.error("❌ Analysis script failed:", err);
  process.exit(1);
});
