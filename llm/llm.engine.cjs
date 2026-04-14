// core/llm/llm.engine.cjs

"use strict";

/**
 * ====================================================
 * LLM Engine — Human-like Baseline (5-step) [COMPARABLE]
 * ====================================================
 * ✔ Implicit cognition baseline (NO CUA logic)
 * ✔ Fixed 5-step reflective loop
 * ✔ Human-facing narrative output (English, continuous prose)
 * ✔ Technical audit report (.txt)
 * ✔ Structured JSON artifact (.json)
 * ✔ JSONL instrumentation preserved (analysis_script.cjs)
 *
 * METHODOLOGICAL GUARANTEE:
 * - Cognition remains implicit
 * - EXACTLY 5 model invocations
 * - Step 5 is the epistemic convergence boundary
 */

const fs = require("fs");
const path = require("path");

// ====================================================
// OUTPUT DIR (same convention as CUA)
// ====================================================

const OUTPUT_DIR = path.join(__dirname, "benchmarks");
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// ====================================================
// HELPERS
// ====================================================

const nowISO = () => new Date().toISOString();

const normalize = (s) =>
  (s || "")
    .toString()
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const words = (t) =>
  t ? t.trim().split(/\s+/).filter(Boolean).length : 0;

const chars = (t) => (t ? String(t).length : 0);

function writeFileSafe(filePath, content) {
  fs.writeFileSync(filePath, content ?? "", "utf8");
}

// ====================================================
// FIXED HUMAN-LIKE STEPS (5 — FINAL)
// ====================================================

const HUMAN_STEPS = [
  {
    id: "LLM_STEP_1_INITIAL",
    objective:
      "Provide an initial, high-level conceptual explanation of the research question.",
  },
  {
    id: "LLM_STEP_2_DEEPENING",
    objective:
      "Deepen the explanation by introducing relevant concepts, distinctions, and structure.",
  },
  {
    id: "LLM_STEP_3_METHODS_EVIDENCE",
    objective:
      "Introduce methods, empirical approaches, or types of evidence relevant to the question.",
  },
  {
    id: "LLM_STEP_4_LIMITS_CRITIQUE",
    objective:
      "Reflect critically on limitations, uncertainties, and unresolved issues.",
  },
  {
    id: "LLM_STEP_5_SYNTHESIS",
    objective:
      "Produce a coherent, integrated synthesis addressing the original question.",
  },
];

// ====================================================
// TECHNICAL REPORT BUILDER
// ====================================================

function buildTechnicalReport({
  executionId,
  rawPrompt,
  stepSummaries,
  tokenTotals,
  finalOutput,
}) {
  const stepTrace = stepSummaries
    .map((s) => `- ${s.step_id}: ${s.output_chars} chars`)
    .join("\n");

  return normalize(`
LLM TECHNICAL REPORT
====================

EXECUTION ID:
${executionId}

INTENT (EPIS. ANCHOR):
${rawPrompt}

EXECUTION MODE:
IMPLICIT_COGNITION (LLM BASELINE)

COGNITIVE STRUCTURE:
- Fixed reflective loop (5 steps)
- All cognitive functions collapsed into LLM inference

STAGE TRACE:
${stepTrace}

TOKEN ACCOUNTING:
- total_input_tokens: ${tokenTotals.input_tokens}
- total_output_tokens: ${tokenTotals.output_tokens}
- total_tokens: ${tokenTotals.total_tokens}

FINAL OUTPUT STATS:
- words: ${words(finalOutput)}
- chars: ${chars(finalOutput)}

METRIC COMPATIBILITY:
- LWC_eff: fixed (5 model calls)
- DIU_f: computed from step 5 output / total_tokens
- TDS: computed against intent anchor across 5 steps
- ETR: fixed at 1.0 (no epistemic / narrative separation)

DECLARATION:
This artifact exists for auditability and experimental comparison
with explicit-cognition systems (e.g., CUA).

TIMESTAMP:
${nowISO()}
`);
}

// ====================================================
// MAIN EXECUTION
// ====================================================

async function runLLMBaseline({
  llmCall,
  rawPrompt,
  logFn,
  executionId,
  options = {},
}) {
  const {
    emit_json_artifact = true,
    emit_technical_report = true,
    emit_human_txt = true,
  } = options;

  if (typeof llmCall !== "function") {
    throw new Error("llmCall must be a function");
  }
  if (!rawPrompt || typeof rawPrompt !== "string") {
    throw new Error("rawPrompt must be a string");
  }
  if (!executionId) {
    throw new Error("executionId is required");
  }
  if (typeof logFn !== "function") {
    throw new Error("logFn must be a function");
  }

  let context = "";
  let finalOutput = "";

  const tokenTotals = {
    input_tokens: 0,
    output_tokens: 0,
    total_tokens: 0,
  };

  const stepSummaries = [];
  const stepArtifacts = [];

  for (const step of HUMAN_STEPS) {
    const prompt = normalize(`
ORIGINAL RESEARCH QUESTION (NON-MUTABLE):
"${rawPrompt}"

PRIOR REASONING CONTEXT:
${context || "(none yet)"}

TASK:
${step.objective}

LANGUAGE AND STYLE CONSTRAINT:
- Write in academic English.
- Use continuous explanatory prose.
- Do NOT use section headers, bullet points, or lists.
- Do NOT mention steps, reasoning stages, or the model.
- Preserve uncertainty and limits where appropriate.

IMPORTANT:
- Stay strictly focused on the original question.
- Do not introduce new research questions.
`);

    const result = await llmCall(prompt);

    const text = normalize(result?.text || "");
    const model = result?.model || "LLM";

    const input_tokens = Number(result?.input_tokens || 0);
    const output_tokens = Number(result?.output_tokens || 0);
    const total_tokens = Number(result?.total_tokens || 0);

    tokenTotals.input_tokens += input_tokens;
    tokenTotals.output_tokens += output_tokens;
    tokenTotals.total_tokens += total_tokens;

    logFn({
      execution_id: executionId,
      mode: "llm",
      step_id: step.id,
      objective: step.objective,
      model,
      input_tokens,
      output_tokens,
      total_tokens,
      uci_map: null,
      timestamp: nowISO(),
    });

    stepSummaries.push({
      step_id: step.id,
      objective: step.objective,
      model,
      input_tokens,
      output_tokens,
      total_tokens,
      output_chars: chars(text),
    });

    stepArtifacts.push({
      step_id: step.id,
      output: text,
    });

    context += `\n\n${text}`;
    finalOutput = text;
  }

  // ====================================================
  // HUMAN OUTPUT
  // ====================================================

  const humanPath = path.join(OUTPUT_DIR, `llm_${executionId}.txt`);
  if (emit_human_txt) {
    writeFileSafe(humanPath, finalOutput);
  }

  // ====================================================
  // TECHNICAL REPORT
  // ====================================================

  const technicalPath = path.join(
    OUTPUT_DIR,
    `llm_technical_${executionId}.txt`
  );

  if (emit_technical_report) {
    const report = buildTechnicalReport({
      executionId,
      rawPrompt,
      stepSummaries,
      tokenTotals,
      finalOutput,
    });
    writeFileSafe(technicalPath, report);
  }

  // ====================================================
  // JSON ARTIFACT
  // ====================================================

  const jsonPath = path.join(OUTPUT_DIR, `llm_${executionId}.json`);
  if (emit_json_artifact) {
    writeFileSafe(
      jsonPath,
      JSON.stringify(
        {
          id: executionId,
          mode: "llm",
          intent: rawPrompt,
          execution_mode: "IMPLICIT_COGNITION",
          fixed_steps: HUMAN_STEPS.length,
          steps: stepSummaries,
          trace: {
            final_output: finalOutput,
            final_output_words: words(finalOutput),
            final_output_chars: chars(finalOutput),
            step_outputs: stepArtifacts,
          },
          totals: tokenTotals,
          artifacts: {
            human_txt: emit_human_txt ? humanPath : null,
            technical_txt: emit_technical_report ? technicalPath : null,
          },
          generated_at: nowISO(),
          version: "LLM_BASELINE_COMPARABLE-1.1",
        },
        null,
        2
      )
    );
  }

  return {
    execution_id: executionId,
    mode: "llm",
    final_output: finalOutput,
    artifacts: {
      human_txt: emit_human_txt ? humanPath : null,
      technical_txt: emit_technical_report ? technicalPath : null,
      json: emit_json_artifact ? jsonPath : null,
    },
    totals: tokenTotals,
  };
}

// ====================================================
// EXPORT
// ====================================================

module.exports = {
  runLLMBaseline,
};


