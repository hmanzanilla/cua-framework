// core/cua/cua.engine.cjs
"use strict";

/**
 * =====================================================
 * CUA Engine — Cognitive Orchestration Core (ALIGNED)
 * =====================================================
 * ✔ Executes epistemic workflow (NON_EXECUTIVE)
 * ✔ Enforces epistemic contracts from manifest
 * ✔ Logs epistemic trace (JSONL) with mandatory UCI mapping
 * ✔ Produces TWO final artifacts:
 *    - Human-facing narrative report (.txt)
 *    - Technical / audit report (.txt)
 *
 * ❌ No computation
 * ❌ No simulation
 * ❌ No empirical inference
 */

require("dotenv").config();

const OpenAI = require("openai");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// =====================================================
// 🧠 MANIFEST (NORMATIVE, NOT DECORATIVE)
// =====================================================

const {
  CUA_IDENTITY,
  CUA_TAXONOMY,
  G_AI,
  R_AI,
  CP_AI,
  SIM_AI,
  X_AI,
  CUA_UCIS,
  CUA_CMIS,
  CUA_WORKFLOW,
  CUA_RESPONSE_POLICY,
} = require("./cua.manifest.cjs");

// =====================================================
// 🧠 COGNITIVE LAYERS
// =====================================================

const { planRetrieval } = require("./retrieval.planner.cjs");
const { synthesizeResponse } = require("./synthesis.engine.cjs");

// =====================================================
// 🔐 CONFIG
// =====================================================

const MODEL = process.env.CUA_MODEL || "gpt-4.1";
const MAX_TOKENS = Number(process.env.CUA_MAX_TOKENS || 6000);
const TEMPERATURE = Number(process.env.CUA_TEMPERATURE || 0.4);

// simple | exhaustive
const HUMAN_NARRATIVE_MODE =
  process.env.CUA_HUMAN_NARRATIVE_MODE || "simple";

const OUTPUT_DIR = path.join(__dirname, "benchmarks");
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// =====================================================
// 🧠 HELPERS
// =====================================================

function generateExecutionId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : crypto.randomBytes(16).toString("hex");
}

function safeISO() {
  return new Date().toISOString();
}

function writeFileSafe(filePath, content) {
  fs.writeFileSync(filePath, content, "utf8");
}

// =====================================================
// 📊 JSONL LOGGER
// =====================================================

function logStep(entry) {
  console.log(JSON.stringify({ ...entry, timestamp: safeISO() }));
}

// =====================================================
// 🧠 PROMPT BUILDERS (MANIFEST-AS-CONTRACT)
// =====================================================

function buildCUASystemPrompt(intent) {
  return `
${CUA_IDENTITY}

${CUA_TAXONOMY}

${G_AI}
${R_AI}
${CP_AI}
${SIM_AI}
${X_AI}

${CUA_UCIS}
${CUA_CMIS}

${CUA_WORKFLOW}

${CUA_RESPONSE_POLICY}

────────────────────────────────────────
INTENT ANCHOR (NON-MUTABLE)
────────────────────────────────────────
"${intent.raw_prompt}"
`.trim();
}

// =====================================================
//  EPISTEMIC STAGE CONTRACT BUILDER
// =====================================================
// This block translates the declarative CUA workflow
// into stage-specific, non-executive epistemic contracts.
// It governs how each workflow stage is expressed to the
// wrapped LLM, enforcing scope, boundaries, and epistemic
// obligations without enabling execution or tool use.


function buildUserMessage(step) {
  const baseHeader = `
STAGE ${step.index}: ${step.id}

OBJECTIVE:
${step.objective}

EPISTEMIC ROLE:
${step.epistemic_role || "epistemic_transformation"}

EXECUTION MODE:
NON_EXECUTIVE — STRICTLY NO execution, simulation, inference, tool use,
data retrieval, or institutional action.
`.trim();

  let contract = "";

  // =====================================================
  // STAGE 1 — EXPLORATION & FRAMING (G-AI)
  // =====================================================
  if (step.index === 1) {
    contract = `
MANDATORY OUTPUT CONTRACT (FRAMING — NON-EXECUTIVE)

You MUST transform the raw intent into an explicit conceptual structure.

REQUIRED:
- Clarify the central phenomenon or problem space.
- Identify candidate concepts, variables, dimensions, and actors.
- State initial assumptions and scope conditions explicitly.
- Identify sources of ambiguity, uncertainty, and under-specification.

PERMITTED:
- High-level illustrative references (conceptual only).

PROHIBITED:
- Instrument selection.
- Method comparison.
- Procedural pathways.
- Claims of evidence or validation.

The output is a STRUCTURAL FRAME, not a solution.
`.trim();
  }

  // =====================================================
  // STAGE 2 — EPISTEMIC ANCHORING (R-AI, NON-RETRIEVAL)
  // =====================================================
  else if (step.index === 2) {
    contract = `
MANDATORY OUTPUT CONTRACT (EPISTEMIC ANCHORING — NON-EXECUTIVE)

You MUST situate the framed problem within existing knowledge landscapes.

REQUIRED:
- Distinguish established knowledge from contested or debated areas.
- Identify relevant theoretical, normative, or institutional frames.
- Explicitly state what would require verification or retrieval.
- Preserve jurisdictional, temporal, and contextual boundaries.

PERMITTED:
- Naming of well-known frameworks, standards, or institutions
  as cartographic reference ONLY.

PROHIBITED:
- Exhaustive instrument mapping.
- Procedural or operational guidance.
- Claims of completeness or empirical confirmation.

The output is an EPISTEMIC ANCHOR, not an evidence review.
`.trim();
  }

  // =====================================================
  // STAGE 3 — INSTRUMENTAL & METHODOLOGICAL MAPPING
  // =====================================================
  else if (step.index === 3) {
    contract = `
MANDATORY OUTPUT CONTRACT (INSTRUMENTAL CARTOGRAPHY — EXHAUSTIVE)

You MUST produce an exhaustive cartographic mapping of the epistemic landscape.

1) UCI CARTOGRAPHY (REQUIRED, EXHAUSTIVE)
- Enumerate Universal Cognitive Instruments (UCIs) across ALL applicable classes:
  conceptual, methodological, computational, experimental, instrumentation,
  organizational, regulatory, geographical, economic, educational, documentation.
- Prefer over-inclusion with explicit uncertainty tags.

2) CMI SUBCLASS (REQUIRED)
- Identify Computational Methodological Instruments (CMIs) explicitly.
- Describe their epistemic role, inputs/outputs (descriptive), constraints,
  and typical failure modes.
- Do NOT execute or benchmark.

3) CTIP SUBCLASS (REQUIRED)
- Identify Contemporary Technical-Industrial Procedures (CTIPs) as stabilized
  procedural archetypes.
- Describe what they enable, constrain, and depend on (descriptive only).
- NO step-by-step instructions or applicability claims.

4) RELATIONAL MAPPING
- Explain how instruments and procedures relate conceptually and sequentially.

5) EPISTEMIC STATUS TAGGING
- Tag elements as established, plausible, contested, or unknown.

BOUNDARY CONDITION:
All content MUST remain non-executive and non-prescriptive.
`.trim();
  }

  // =====================================================
  // STAGE 4 — INTERPRETIVE SYNTHESIS (X-AI)
  // =====================================================
  else {
    contract = `
MANDATORY OUTPUT CONTRACT (INTERPRETIVE SYNTHESIS — NON-EXPANSIVE)

You MUST integrate prior artifacts into a coherent epistemic map.

REQUIRED:
- Synthesize concepts, anchors, and instruments into a unified explanation.
- Preserve uncertainty, heterogeneity, and traceability.
- Make dependencies and tensions explicit.

PROHIBITED:
- Introduction of new UCIs, CMIs, or CTIPs.
- Expansion of the instrumental landscape.
- Prescriptive conclusions.

The output is an INTEGRATED EPISTEMIC MAP, not a decision or recommendation.
`.trim();
  }

  return `
${baseHeader}

${contract}

EXPECTED OUTPUTS:
${step.salidas.join(", ")}

VALIDATION RULES:
${step.validacion}
`.trim();
}

// =====================================================
//  HUMAN NARRATIVE (X-AI) — EXHAUSTIVE VERSION
// =====================================================
async function realizeHumanNarrative({ synthesisText, intent }) {

const prompt = `
CUA WORKFLOW STAGE: Interpretive Synthesis and Cartographic Integration
ACTIVE FUNCTION: X-AI

TASK:
Apply the Explanatory AI (X-AI) interpretive integration function exactly as
declared in the CUA manifest to the provided structured epistemic synthesis.

SCOPE:
- Operate strictly within the epistemic, methodological, and non-executive
  boundaries defined by the CUA framework.
- Use exclusively the supplied research intent and the structured epistemic
  synthesis provided as input.
- Do NOT introduce new epistemic claims, interpretations, evaluations,
  priorities, recommendations, or prescriptive conclusions.
- Representative naming of existing instruments, platforms, methodologies,
  experimental paradigms, datasets, institutions, regulatory bodies, or
  infrastructures is permitted strictly as cartographic reference, provided that:
  • No validation, preference, effectiveness, or superiority is implied.
  • No new claims are attached to their mention.
  • They are presented solely as illustrative elements within an already
    implied instrumental or methodological landscape.
- Preserve uncertainty, scope conditions, and contextual dependencies exactly
  as expressed or implied in the source synthesis.

INPUTS:
- Original research intent (non-modifiable)
- Structured epistemic synthesis (non-modifiable)

FORMAT REQUIREMENT (STRICT):
- Wrap OUTPUT PART A exactly between:
  [STRUCTURED_HUMAN_SYNTHESIS]
  ...
  [/STRUCTURED_HUMAN_SYNTHESIS]

- Wrap OUTPUT PART B exactly between:
  [INTEGRATED_NARRATIVE]
  ...
  [/INTEGRATED_NARRATIVE]

Do not add any other bracketed tags.

OUTPUT PART A — STRUCTURED INTERPRETIVE SYNTHESIS:
Produce exactly the following sections, in the order specified below, and
without introducing additional sections:

1. Conceptual Framework and Precise Definitions
2. Instrumental and Methodological Landscape
   (Mapping Universal Cognitive Instruments, including Computational
    Methodological Instruments as a subclass)
3. Epistemic Status
   (Established knowledge, contested areas, uncertainty zones, and open questions)

Each section must:
- Reflect only information already present or implied in the source synthesis.
- Make explicit the epistemic role and scope of identified UCIs and CMIs.
- Preserve documented tensions and heterogeneities where relevant.

OUTPUT PART B — INTEGRATED NARRATIVE REPORT

After completing Part A, generate a final section titled:

“Integrated Narrative Report”

In this section:

- Re-articulate the full content of Part A as a single, continuous academic text composed exclusively of coherent paragraphs.
- Use coherent paragraphs only.
- Do NOT use headings, bullet points, numbering, or classificatory labels.
- Do NOT introduce any additional sections before or after the narrative.

Epistemic conservation (strict):
- Do NOT add, remove, reinterpret, strengthen, resolve, generalize, or normalize any epistemic claim from Part A.
- Preserve uncertainty, scope conditions, contextual dependencies, heterogeneity, and unresolved tensions exactly as stated or implied in Part A.

Instrumental and institutional visibility (required):
- Maintain explicit references to instruments, methodologies, datasets, infrastructures, institutional actors, and regulatory bodies strictly as properties of the knowledge landscape.
- Institutional and regulatory references must function only as cartographic anchors indicating where knowledge is produced, organized, governed, monitored, or constrained.
- Do NOT attribute validation, authority, effectiveness, superiority, or normative force to any institution, framework, or instrument.

Interpretive discipline:
- The narrative must remain explanatory and cartographic in nature.
- Do NOT resolve debates, rank instruments, privilege methods, or infer policy, strategic, or practical implications.
- Dependencies, limitations, and constraints must be expressed solely as properties of the scientific, methodological, institutional, or data landscape.

Readability target:
- Ensure the text reads as a standalone, technically dense synthesis suitable for a conceptual methods review or a state-of-the-art epistemic mapping.
- The narrative must be descriptive, not prescriptive, and non-executive in character.

CRITICAL CONSTRAINTS (NON-NEGOTIABLE):
- Do NOT reference the Cognitive Universal Agent (CUA), its architecture,
  manifests, workflows, stages, traces, internal constraints, or design principles.
- Do NOT mention internal reasoning processes, orchestration mechanisms,
  enforcement structures, or system-level operations.
- All uncertainty, scope limits, and methodological caveats must be expressed
  as properties of the scientific knowledge, methodologies, instruments,
  institutional frameworks, or data landscapes involved — never as properties
  of the system generating the text.

The report must read as if authored by a domain expert synthesizing the state of
knowledge and its instrumental landscape, not by or about an AI system.

────────────────────────────────────────
ORIGINAL RESEARCH INTENT
────────────────────────────────────────
"${intent.raw_prompt}"

────────────────────────────────────────
STRUCTURED EPISTEMIC SYNTHESIS (REFERENCE ONLY)
────────────────────────────────────────
${synthesisText}
`;



  const completion = await client.responses.create({
    model: MODEL,
    input: prompt,
    max_output_tokens: MAX_TOKENS,
    temperature: 0.4,
    text: { format: { type: "text" } },
  });

  return completion.output_text || "";
}

async function executeCUA({ intent, workflow, sessionId }) {
  const executionId = sessionId || generateExecutionId();

  // =====================================================
  // 🔑 PROMPT ANCHOR (REQUIRED FOR TDS)
  // =====================================================
  const anchorPath = path.join(OUTPUT_DIR, `prompt_${executionId}.txt`);
  writeFileSafe(anchorPath, intent.raw_prompt);

  const systemPrompt = buildCUASystemPrompt(intent);
  const context = {};


  // ---------- STAGES 1–3 ----------
  for (const step of workflow.stages) {
    if (step.functions_activas?.includes("R-AI")) {
      context.references = await planRetrieval({
        intent,
        step,
        currentContext: context,
      });

      logStep({
        execution_id: executionId,
        mode: "cua",
        step_id: step.id,
        stage_index: step.index,
        objective: step.objective,
        model: "R-AI",
        epistemic_role: "retrieval",
        input_tokens: 0,
        output_tokens: 0,
        total_tokens: 0,
      });

      continue;
    }

    const completion = await client.responses.create({
      model: MODEL,
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: buildUserMessage(step) },
      ],
      max_output_tokens: MAX_TOKENS,
      temperature: TEMPERATURE,
      text: { format: { type: "text" } },
    });

    context[step.id] = completion.output_text || "";

    logStep({
      execution_id: executionId,
      mode: "cua",
      step_id: step.id,
      stage_index: step.index,
      objective: step.objective,
      model: completion.model,
      epistemic_role: step.epistemic_role,
      input_tokens: completion.usage?.input_tokens || 0,
      output_tokens: completion.usage?.output_tokens || 0,
      total_tokens: completion.usage?.total_tokens || 0,
    });
  }

// =====================================================
// 🧩 STRUCTURED SYNTHESIS (SOURCE OF TRUTH)
// =====================================================

const synthesis = synthesizeResponse({
  intent,
  workflow,
  executionContext: context,
});

// =====================================================
// 🔎 UCI EXTRACTION (CANONICAL, NON-INFERENTIAL)
// =====================================================
// SOLO lee lo que la síntesis declara.
// No inventa, no infiere.

function extractUciMapFromSynthesis(synthesis) {
  if (!synthesis || typeof synthesis !== "object") return [];

  if (Array.isArray(synthesis.uci_map)) return synthesis.uci_map;
  if (Array.isArray(synthesis.ucis)) return synthesis.ucis;

  if (
    synthesis.metadata &&
    Array.isArray(synthesis.metadata.ucis)
  ) {
    return synthesis.metadata.ucis;
  }

  return [];
}

const raw_uci_map = extractUciMapFromSynthesis(synthesis);




// =====================================================
// 🧭 UCI NORMALIZATION (ICI_n / IES SAFE)
// =====================================================
// 🔹 NO inventa texto
// 🔹 NO fuerza atributos
// 🔹 Conserva UCIs aunque estén poco descritos
// 🔹 Garantiza clases canónicas
// 🔹 Permite que el análisis cuente SOLO evidencia real

const CANONICAL_UCI_CLASSES = new Set([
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

function normalizeUciMapWithIES(rawUciMap) {
  if (!Array.isArray(rawUciMap)) return [];

  return rawUciMap
    .map((uci, index) => {
      if (!uci || typeof uci !== "object") return null;

      const description =
        typeof uci.description === "string" ? uci.description : "";

      const name =
        typeof uci.name === "string" ? uci.name : "";

      const constraints = Array.isArray(uci.constraints)
        ? uci.constraints
        : [];

      const limits = Array.isArray(uci.limits)
        ? uci.limits
        : [];

      const rawClass =
        typeof uci.class === "string"
          ? uci.class.toLowerCase().trim()
          : "";

      const canonicalClass = CANONICAL_UCI_CLASSES.has(rawClass)
        ? rawClass
        : "documentation"; // fallback permitido para ICI_n

      // Señales REALES de identificación (sin inventar)
      const hasIdentificationSignal =
        Boolean(name.trim()) ||
        Boolean(description.trim()) ||
        Boolean(rawClass) ||
        Boolean(uci.role) ||
        Boolean(uci.uci_id) ||
        (Array.isArray(uci.subtypes) && uci.subtypes.length > 0) ||
        Boolean(uci.purpose) ||
        Boolean(uci.context) ||
        constraints.length > 0 ||
        limits.length > 0;

      return {
        // -----------------------------
        // Canonical identity
        // -----------------------------
        uci_id: uci.uci_id || `UCI_${index + 1}`,
        class: canonicalClass,
        role: uci.role || "epistemic_support",
        description,

        // -----------------------------
        // IES attributes (boolean-only)
        // -----------------------------
        attributes: {
          identification: hasIdentificationSignal,
          subtypes:
            Array.isArray(uci.subtypes) && uci.subtypes.length > 0,
          purpose: Boolean(uci.purpose),
          constraints: constraints.length > 0,
          limitations: limits.length > 0,
          context: Boolean(uci.context),
        },

        // -----------------------------
        // Descriptive fields
        // -----------------------------
        constraints,
        limits,
      };
    })
    .filter(Boolean);
}
const uci_map = normalizeUciMapWithIES(raw_uci_map);




// =====================================================
// 🧠 STAGE 4 — INTERPRETATION & SYNTHESIS
// =====================================================

logStep({
  execution_id: executionId,
  mode: "cua",
  step_id: "STAGE_4_INTERPRETATION_SYNTHESIS",
  stage_index: workflow.stages.length,
  objective: "Formal epistemic synthesis and convergence",
  model: "CUA",
  epistemic_role: "interpretive_synthesis",

  input_tokens: 0,
  output_tokens: synthesis?.technical_report?.content?.length || 0,
  total_tokens: synthesis?.technical_report?.content?.length || 0,

  // 🔑 Métrica epistemológica (leída por analysis_script)
  uci_map,

  // Metadatos interpretativos (NO afectan métricas)
  epistemic_summary: {
    uci_count: uci_map.length,
    has_identified_instruments: uci_map.some(
      u => u.attributes?.identification
    ),
    note: "Stage 4 declares epistemic closure",
  },
});

// =====================================================
// 🧠 STAGE 5 — HUMAN NARRATIVE REALIZATION (X-AI)
// =====================================================

const humanNarrative = await realizeHumanNarrative({
  synthesisText: synthesis?.technical_report?.content || "",
  intent,
});

logStep({
  execution_id: executionId,
  mode: "cua",
  step_id: "STAGE_5_NARRATIVE_REALIZATION",
  stage_index: workflow.stages.length + 1,
  objective: "Human-readable epistemic synthesis",
  model: MODEL,
  epistemic_role: "interpretive_synthesis",

  // 🔑 NUEVO — artefacto humano observable
  output_text: humanNarrative,
  output_role: "human",
  is_final_human: true,

  // 🔑 NUEVO — semántica epistemológica
  cognitive_regime: "governed",
  epistemic_mode: "cua",

  input_tokens: 0,
  output_tokens: humanNarrative.length,
  total_tokens: humanNarrative.length,
  uci_map,
});

// =====================================================
// 💾 ARTIFACTS (CANONICAL — SEMANTICALLY SEPARATED)
// =====================================================

const humanPath = path.join(OUTPUT_DIR, `cua_human_${executionId}.txt`);
const technicalPath = path.join(
  OUTPUT_DIR,
  `cua_technical_${executionId}.txt`
);
const jsonPath = path.join(OUTPUT_DIR, `cua_${executionId}.json`);

// -----------------------------------------------------
// Expectation:
// humanNarrative contains TWO HUMAN BLOCKS produced by X-AI:
//
// [STRUCTURED_HUMAN_SYNTHESIS]
// ...
// [/STRUCTURED_HUMAN_SYNTHESIS]
//
// [INTEGRATED_NARRATIVE]
// ...
// [/INTEGRATED_NARRATIVE]
// -----------------------------------------------------

function splitHumanNarrative(text = "") {
  const structuredMatch = text.match(
    /\[STRUCTURED_HUMAN_SYNTHESIS\]([\s\S]*?)\[\/STRUCTURED_HUMAN_SYNTHESIS\]/
  );

  const narrativeMatch = text.match(
    /\[INTEGRATED_NARRATIVE\]([\s\S]*?)\[\/INTEGRATED_NARRATIVE\]/
  );

  let structuredHuman = structuredMatch?.[1]?.trim() || "";
  let narrativeHuman = narrativeMatch?.[1]?.trim() || "";

  // ====================================================
  // 🛡️ FALLBACK SEMÁNTICO CONTROLADO (NO INFERENCIAL)
  // ====================================================
  // Si el modelo no respetó los delimitadores,
  // se preserva TODO el texto como narrativa humana válida
  if (!structuredHuman && !narrativeHuman && text.trim()) {
    narrativeHuman = text.trim();
  }

  // Evita artefactos vacíos y hace explícita la ausencia
  if (!structuredHuman) {
    structuredHuman =
      "(Structured human synthesis not explicitly delimited.)";
  }

  if (!narrativeHuman) {
    narrativeHuman =
      "(Integrated narrative not explicitly delimited.)";
  }

  return {
    structuredHuman,
    narrativeHuman,
  };
}


const { structuredHuman, narrativeHuman } =
  splitHumanNarrative(humanNarrative);

// -----------------------------------------------------
// Assemble TECHNICAL REPORT
// - Part A (CUA technical synthesis)
// - Part Aʹ (human-readable structured synthesis)
// -----------------------------------------------------

const combinedTechnicalReport = [
  "=====================================================\n",
  "STRUCTURED TECHNICAL SYNTHESIS (CUA — AUDITABLE)\n",
  "=====================================================\n\n",
  synthesis?.technical_report?.content || "",
  "\n\n",
  "=====================================================\n",
  "STRUCTURED HUMAN SYNTHESIS (EXPERT-READABLE)\n",
  "=====================================================\n\n",
  structuredHuman || "",
].join("");

// -----------------------------------------------------
// Write Artifacts
// -----------------------------------------------------

// Technical artifact: Part A (technical) + Part Aʹ (human structured)
writeFileSafe(technicalPath, combinedTechnicalReport);

// Human artifact: Part B only (smooth, reader-facing narrative)
writeFileSafe(humanPath, narrativeHuman || "");

// Canonical synthesis JSON (unchanged)
writeFileSafe(jsonPath, JSON.stringify(synthesis, null, 2));

// -----------------------------------------------------
// Return execution metadata
// -----------------------------------------------------

return {
  execution_id: executionId,
  mode: "cua",
  artifacts: {
    human_txt: humanPath,
    technical_txt: technicalPath,
    synthesis_json: jsonPath,
  },
};
}
// =====================================================
// 📤 EXPORTS
// =====================================================

module.exports = { executeCUA };