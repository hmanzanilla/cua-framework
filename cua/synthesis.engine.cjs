"use strict";
/**
 * =====================================================
 * Synthesis Engine — CUA (X-AI)
 * =====================================================
 * Role:
 * - Final epistemic integration (Stage 4)
 * - Separation of HUMAN vs TECHNICAL representations
 *
 * Guarantees:
 * ✔ Non-Executive
 * ✔ No computation / simulation
 * ✔ Cartographic (not prescriptive)
 */

const crypto = require("crypto");

// =====================================================
// 🧠 HELPERS (INFRASTRUCTURAL ONLY)
// =====================================================

function generateSynthesisId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : crypto.randomBytes(16).toString("hex");
}

function normalizeWS(s) {
  return (s || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// =====================================================
// 🧠 UCI MAP — DECLARATIVE NORMALIZATION (SAFE)
// =====================================================

function buildUciMapFromDeclarations(declaredUciList) {
  if (!Array.isArray(declaredUciList)) return [];

  return declaredUciList
    .filter(u => u && typeof u === "object")
    .map((uci, index) => ({
      uci_id: uci.uci_id || `UCI_${index + 1}`,
      class: String(uci.class || "unspecified").toLowerCase(),
      attributes: {
        identification: Boolean(uci.attributes?.identification),
        purpose: Boolean(uci.attributes?.purpose),
        constraints: Boolean(uci.attributes?.constraints),
        limitations: Boolean(uci.attributes?.limitations),
        context: Boolean(uci.attributes?.context),
      },
      description:
        typeof uci.description === "string" ? uci.description : "",
      constraints: Array.isArray(uci.constraints) ? uci.constraints : [],
      limits: Array.isArray(uci.limits) ? uci.limits : [],
      origin: "declared",
    }));
}

// =====================================================
// 🧠 UCI MAP — CARTOGRAPHIC INFERENCE (NON-EXECUTIVE)
// =====================================================

function buildUciMapFromText(text) {
  const t = (text || "").toLowerCase();
  const uci = [];

  const patterns = [
    { key: ["model", "algorithm", "computational"], class: "computational" },
    { key: ["experiment", "measurement", "sampling"], class: "experimental" },
    { key: ["instrument", "sensor", "equipment"], class: "instrumentation" },
    { key: ["method", "framework", "protocol"], class: "design" },
    { key: ["standard", "manual", "guideline"], class: "documentation" },
    { key: ["policy", "regulation", "legal"], class: "regulatory" },
    { key: ["organization", "institution"], class: "organizational" },
    { key: ["economic", "market", "cost"], class: "economic" },
    { key: ["education", "training"], class: "educational" },
    { key: ["region", "territory", "geographical"], class: "geographical" },
  ];

  patterns.forEach(p => {
    if (p.key.some(k => t.includes(k))) {
      uci.push({
        class: p.class,
        attributes: {
          identification: true,
          purpose: true,
          constraints: false,
          limitations: true,
          context: true,
        },
        origin: "inferred",
      });
    }
  });

  return uci;
}

// =====================================================
// 🧭 CARTOGRAPHIC EXPANSION (X-AI)
// =====================================================
// Purely epistemic. No facts added. No instruments invoked.

function buildCartographicExpansion() {
  return normalizeWS(`
CARTOGRAPHIC INTERPRETIVE EXTENSION
----------------------------------
The synthesis above should be read as a cartographic representation of an
epistemic landscape rather than as a solution space or action plan.

This cartography delineates:
• The conceptual topology of the inquiry, including its objects, scopes,
  and descriptive boundaries.
• The instrumental field in which relevant Universal Cognitive Instruments
  (computational, experimental, institutional, regulatory, economic, and
  geographical) may be situated, without invoking or prioritizing them.
• Constraint zones where documented limitations, boundary conditions,
  or institutional mandates shape interpretation.
• Epistemic status surfaces distinguishing between stabilized knowledge,
  contested domains, uncertainty zones, and open questions.
• Dependency relations indicating how knowledge claims, instruments,
  and institutional contexts condition one another.
• Jurisdictional and socio-technical boundaries within which interpretation
  remains context-dependent.

No layer of this cartography implies feasibility, optimality, or prescription.
Tensions, gaps, and under-mapped areas are preserved as visible features
of the epistemic terrain. Where the map appears incomplete, this reflects
the limits of documented knowledge or contextual variability rather than
an omission to be resolved by execution.

This representation is intentionally non-closed. It supports reflective
human judgment by making explicit what is known, what is constrained,
what is instrumentally available, and what remains uncertain or unresolved,
without collapsing these distinctions into actionable directives.
`);
}

// =====================================================
// 🧠 CORE SYNTHESIS
// =====================================================

function synthesizeResponse({ intent, workflow, executionContext }) {
  if (!intent || !workflow || !executionContext) {
    throw new Error("CUA_SYNTHESIS_ERROR: missing execution context.");
  }

  const synthesisId = generateSynthesisId();

  const stages = Object.entries(executionContext)
    .filter(([k]) => k.startsWith("STAGE_"))
    .map(([stage, output]) => ({
      stage,
      output: normalizeWS(
        typeof output === "string"
          ? output
          : JSON.stringify(output)
      ),
    }));

  const stage4 =
    stages.find(s => /STAGE_4/i.test(s.stage)) ||
    stages[stages.length - 1];

  // =====================================================
  // 🔑 UCI MAP — DECLARED + INFERRED
  // =====================================================

  const declaredUcis = buildUciMapFromDeclarations(
    executionContext.uci_map || []
  );

  const inferredUcis = buildUciMapFromText(stage4?.output || "");

  const uci_map = [...declaredUcis];

  inferredUcis.forEach(u => {
    if (!uci_map.some(e => e.class === u.class)) {
      uci_map.push({
        uci_id: `UCI_${uci_map.length + 1}`,
        ...u,
      });
    }
  });

  // =====================================================
  // 👤 HUMAN REPORT — DEEP CARTOGRAPHIC X-AI
  // =====================================================

  const humanText = normalizeWS(`
${stage4?.output || "No se produjo una síntesis interpretativa final."}

${buildCartographicExpansion()}

DECLARATION
-----------
This synthesis constitutes a non-executive epistemic cartography.
It does not validate instruments, prescribe actions, assess feasibility,
or resolve uncertainty. All interpretation, judgment, and subsequent
action remain under explicit human authority.
`);

  // =====================================================
  // 🧠 TECHNICAL REPORT (UNCHANGED)
  // =====================================================

  const technicalText = normalizeWS(`
CUA TECHNICAL REPORT
====================

SYNTHESIS ID:
${synthesisId}

INTENT:
${intent.raw_prompt}

EXECUTION MODE:
NON_EXECUTIVE

WORKFLOW:
- Workflow ID: ${workflow.id}
- Total stages: ${workflow.stages?.length || stages.length}

STAGE TRACE:
${stages.map(s => `- ${s.stage}: ${s.output.length} chars`).join("\n")}

UCI MAP (DECLARED + INFERRED):
${uci_map.map(u => `- ${u.class} [${u.origin}]`).join("\n")}

METRICS COMPATIBILITY:
- ICI: ${new Set(uci_map.map(u => u.class)).size}
- IES: attribute-level signals available

DECLARATION:
This report is epistemic, non-executive, and audit-oriented.

TIMESTAMP:
${new Date().toISOString()}
`);

  return {
    id: synthesisId,
    human_report: {
      filename: `cua_human_${synthesisId}.txt`,
      content: humanText,
    },
    technical_report: {
      filename: `cua_technical_${synthesisId}.txt`,
      content: technicalText,
    },
    uci_map,
    trace: {
      intent_id: intent.id,
      workflow_id: workflow.id,
      synthesis_version: "FINAL-CARTOGRAPHIC-XAI",
      generated_at: new Date().toISOString(),
    },
  };
}

// =====================================================
// 🔁 ENGINE WRAPPER
// =====================================================

async function synthesizeResult(args) {
  return synthesizeResponse(args);
}

// =====================================================
// 📤 EXPORTS
// =====================================================

module.exports = {
  synthesizeResponse,
  synthesizeResult,
};





