// core/cua/workflow.builder.cjs
"use strict";

/**
 * =====================================================
 * Workflow Builder — CUA (Manifest-Aligned, Canonical)
 * =====================================================
 * Implements the AI-Assisted Workflow described in
 * "Beyond AI Generation" (Manzanilla et al., 2025)
 *
 * ✔ Explicit Cognitive Allocation
 * ✔ UCI / CMIs distinction (non-executive)
 * ✔ Epistemic-only workflow
 * ✔ Analysis-compatible (LWC, TDS, EAS, AEE, ICI, IES)
 *
 * ❌ NO execution
 * ❌ NO simulation
 * ❌ NO autonomous action
 */


const crypto = require("crypto");

// =====================================================
// 🧠 COGNITIVE FUNCTION TAXONOMY (Manifest Section 2)
// =====================================================
//
// This taxonomy defines the complete and exclusive set
// of epistemic cognitive functions available to the CUA.
//
// ⚠️ These functions operate strictly at the epistemic
// level. They do NOT execute actions, computations,
// simulations, decisions, or validations.
//
// Any function not listed here is considered external
// to the CUA and must remain under explicit human control.
//

const FUNCTION_SETS = Object.freeze({

  // -------------------------------------------------
  // G-AI — Generative / Conceptual Framing
  // -------------------------------------------------
  // Responsible for conceptual exploration, problem
  // framing, hypothesis articulation, and re-framing
  // during synthesis. Operates at the level of meaning,
  // not action.
  G_AI: "G-AI",

  // -------------------------------------------------
  // R-AI — Epistemic Anchoring
  // -------------------------------------------------
  // Anchors concepts and claims in existing bodies of
  // knowledge. Distinguishes established knowledge,
  // contested findings, and epistemic gaps.
  R_AI: "R-AI",

  // -------------------------------------------------
  // CP-AI — Computational Planning (Non-Executive)
  // -------------------------------------------------
  // Identifies and structures computational paradigms,
  // analytical classes, and formal methods as epistemic
  // resources. Does NOT perform computation, execution,
  // optimization, or algorithmic invocation.
  CP_AI: "CP-AI",

  // -------------------------------------------------
  // SIM-AI — Simulation Awareness (Non-Executive)
  // -------------------------------------------------
  // Describes simulation paradigms, modeling assumptions,
  // and representational limits. No simulation is run,
  // no model is instantiated.
  SIM_AI: "SIM-AI",

  // -------------------------------------------------
  // X-AI — Explanatory Synthesis
  // -------------------------------------------------
  // Produces coherent, human-readable explanations and
  // integrative syntheses. Preserves uncertainty and
  // traceability; does not collapse complexity into
  // decisions or prescriptions.
  X_AI: "X-AI"

});

const ALL_FUNCTIONS = new Set(Object.values(FUNCTION_SETS));


// =====================================================
// 🔐 HELPERS (Structural, Non-Epistemic)
// =====================================================
//
// These helper utilities provide structural guarantees
// for the epistemic workflow. They do not perform
// reasoning, inference, execution, or validation of
// content. Their sole purpose is to ensure:
//
// - structural consistency,
// - epistemic traceability,
// - manifest-level integrity.
//
// All cognitive semantics are handled elsewhere.

function generateId(prefix = "workflow") {
  // Generates a globally unique, non-semantic identifier
  // used exclusively for traceability and auditability.
  //
  // No epistemic meaning is encoded in the identifier.
  return `${prefix}_${crypto.randomUUID
    ? crypto.randomUUID()
    : crypto.randomBytes(8).toString("hex")}`;
}

function asArray(v) {
  // Normalizes inputs to array form to preserve
  // deterministic data-flow contracts between stages.
  //
  // This function does not interpret or transform
  // epistemic content.
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function assertFunctions(list) {
  // Ensures that each workflow stage declares
  // at least one valid epistemic cognitive role
  // from the closed FUNCTION_SETS taxonomy.
  //
  // This enforces Explicit Cognitive Allocation
  // and prevents undeclared or implicit reasoning modes.
  if (!Array.isArray(list) || !list.length) {
    throw new Error(
      "Each workflow stage must explicitly declare one or more epistemic cognitive functions."
    );
  }

  list.forEach(f => {
    if (!ALL_FUNCTIONS.has(f)) {
      throw new Error(
        `Invalid epistemic function '${f}'. Cognitive roles must belong to the declared FUNCTION_SETS taxonomy.`
      );
    }
  });
}


// =====================================================
// 🧩 STEP BUILDER (Manifest-aware, Non-executive Contract)
// =====================================================
//
// This builder constructs a single epistemic stage
// within the AI-assisted workflow.
//
// IMPORTANT:
// - This function DOES NOT perform reasoning.
// - It DOES NOT execute computation or simulation.
// - It DOES NOT transform epistemic content.
//
// Its role is purely declarative and contractual:
// it assembles a structured description of a stage,
// enforcing manifest-level constraints and ensuring
// traceability, auditability, and epistemic governance.

function buildStep({
  id,
  index,
  objective,
  functions,
  entradas,
  salidas,
  validacion,

  // -------------------------------------------------
  // Instrumental awareness (Manifest Section 3)
  // -------------------------------------------------
  // These fields describe which classes of
  // Universal Cognitive Instruments (UCIs) and
  // Computational Planning instruments (CP scope)
  // are epistemically referenced in this stage.
  //
  // No instrument is invoked or executed here.
  uci_scope = [],
  cp_scope = [],

  // -------------------------------------------------
  // Epistemic semantics
  // -------------------------------------------------
  // Descriptive labels used for traceability and
  // post-hoc analysis. They do not alter behavior.
  epistemic_role,
  epistemic_weight,

  // -------------------------------------------------
  // Metrics declaration (Section 5)
  // -------------------------------------------------
  // Declares which epistemic metrics this stage
  // contributes to. Metrics are NOT computed here.
  contributes_to = {}
}) {
  // Enforce Explicit Cognitive Allocation:
  // each stage must declare valid epistemic
  // cognitive functions from the closed taxonomy.
  assertFunctions(functions);

  return {
    // -------------------------------------------------
    // Structural identifiers
    // -------------------------------------------------
    id,
    index,

    // Human-readable epistemic objective of the stage
    objective,

    // -------------------------------------------------
    // Cognitive allocation (epistemic only)
    // -------------------------------------------------
    // Declares which epistemic cognitive roles
    // are active in this stage.
    functions_activas: functions,

    // -------------------------------------------------
    // Explicit non-executive constraint
    // -------------------------------------------------
    // This flag formally prohibits execution,
    // simulation, experimentation, or tool invocation.
    execution_mode: "NON_EXECUTIVE",

    // -------------------------------------------------
    // Epistemic role (descriptive, non-operative)
    // -------------------------------------------------
    // Used for interpretation, auditing, and
    // epistemic classification.
    epistemic_role:
      epistemic_role || "intermediate_epistemic_transformation",

    // -------------------------------------------------
    // Data-flow declaration
    // -------------------------------------------------
    // Describes conceptual inputs and outputs
    // between stages. No data is processed here.
    entradas: asArray(entradas),
    salidas: asArray(salidas),

    // Human-readable validation criterion
    // (epistemic, not empirical validation)
    validacion,

    // -------------------------------------------------
    // Instrumental mapping (epistemic awareness only)
    // -------------------------------------------------
    // Lists categories of instruments relevant
    // to the inquiry, treated strictly as
    // epistemic resources.
    uci_scope: asArray(uci_scope),
    cp_scope: asArray(cp_scope),

    // -------------------------------------------------
    // metrics_contract
    // -------------------------------------------------
    // NOTE:
    // The metrics contract is attached by the
    // calling context (or appended below in the
    // same object) and declares epistemic
    // contributions without computation.

// --- Metrics contract (Section 5: Nature-aligned) ---
//
// This contract declares which epistemic metrics each stage
// contributes to. No metrics are computed here.
//
// The metrics reflect a process-centered evaluation framework
// focused on epistemic organization rather than output accuracy.
metrics_contract: {

  // -------------------------------------------------
  // Structural convergence (workflow-level metric)
  // -------------------------------------------------
  // Length of Workflow to Convergence (LWC)
  //
  // LWC is a global property of the full workflow,
  // not a per-stage metric. Each stage participates
  // structurally, but does not independently
  // contribute to LWC.
  participates_in_LWC: true,

  // -------------------------------------------------
  // Epistemic dynamics (semantic behavior)
  // -------------------------------------------------
  // Semantic Deviation Rate (TDS)
  //
  // Indicates whether this stage may introduce
  // epistemic expansion relative to prior stages.
  contributes_to_TDS: Boolean(contributes_to.TDS),

  // Epistemic Alignment Score (EAS)
  //
  // Indicates whether this stage participates in
  // maintaining alignment with the original
  // epistemic intent.
  contributes_to_EAS: Boolean(contributes_to.EAS),

  // Anchored Epistemic Expansion (AEE)
  //
  // Composite epistemic behavior:
  //   AEE = TDS × EAS
  //
  // Only meaningful for stages that both expand
  // and realign epistemic content.
  contributes_to_AEE:
    Boolean(contributes_to.TDS && contributes_to.EAS),

  // -------------------------------------------------
  // Instrumental awareness
  // -------------------------------------------------
  // Instrumental Coverage Index (ICI)
  //
  // Counts distinct classes of Universal Cognitive
  // Instruments (UCIs) surfaced in this stage.
  contributes_to_ICI: Boolean(contributes_to.ICI),

  // Instrumental Exploration Score (IES)
  //
  // Measures the structural articulation and
  // differentiation of the instrumental landscape.
  contributes_to_IES: Boolean(contributes_to.IES),

  // -------------------------------------------------
  // Epistemic weighting
  // -------------------------------------------------
  // Relative epistemic importance of this stage
  // within the overall workflow.
  //
  // Used for weighted aggregation during
  // post-hoc epistemic analysis.
  epistemic_weight
}
  };
}
// =====================================================
// 🟩 AI-ASSISTED WORKFLOW (Manifest Section 4)
// =====================================================

function buildWorkflow(intent) {
  if (!intent || !intent.id || !intent.raw_prompt) {
    throw new Error("Invalid intent object");
  }

  const steps = [];
// ---------------------------------------------------
// STAGE 1 — Exploration & Framing (G-AI)
// ---------------------------------------------------
steps.push(buildStep({
  id: "STAGE_1_EXPLORATION_FRAMING",
  index: 1,

  objective:
    "Transform ambiguous or under-specified human intentions into explicit conceptual representations, including objectives, assumptions, scope conditions, candidate variables, and provisional hypotheses.",

  // -------------------------------------------------
  // Cognitive function allocation
  // -------------------------------------------------
  functions: [FUNCTION_SETS.G_AI],

  // -------------------------------------------------
  // Inputs / Outputs
  // -------------------------------------------------
  entradas: "raw_prompt",

  salidas: [
    "conceptual_scope",
    "candidate_variables",
    "initial_hypotheses"
  ],

  // -------------------------------------------------
  // Epistemic validation rule
  // -------------------------------------------------
  validacion:
    "Conceptual framing explicit; assumptions, scope conditions, and provisional hypotheses articulated without empirical validation.",

  // -------------------------------------------------
  // Epistemic role
  // -------------------------------------------------
  epistemic_role: "conceptual_framing",

  // -------------------------------------------------
  // Instrumental scope (CANONICAL, declarative only)
  // -------------------------------------------------
  uci_scope: ["THEORETICAL"],

  // -------------------------------------------------
  // Metrics contribution
  // -------------------------------------------------
  epistemic_weight: 0.15,

  contributes_to: {
    TDS: true,
    EAS: true
  }
}));

// ---------------------------------------------------
// STAGE 2 — Epistemic Anchoring & Instrumental Mapping
//            (G-AI + R-AI)
// ---------------------------------------------------
steps.push(buildStep({
  id: "STAGE_2_EPISTEMIC_ANCHORING",
  index: 2,

  objective:
    "Situate the framed inquiry within explicitly referenced bodies of prior knowledge by organizing relevant theoretical frameworks, methodological standards, and institutional instruments, and by declaring epistemic gaps without performing external retrieval or validation.",

  // -------------------------------------------------
  // Cognitive function allocation (explicit, auditable)
  // -------------------------------------------------
  functions: [
    FUNCTION_SETS.G_AI,
    FUNCTION_SETS.R_AI
  ],

  // -------------------------------------------------
  // Inputs (from Stage 1)
  // -------------------------------------------------
  entradas: [
    "conceptual_scope",
    "initial_hypotheses"
  ],

  // -------------------------------------------------
  // Outputs (DECLARATIVE, non-verified)
  // -------------------------------------------------
  salidas: [
    "declared_theoretical_landscape",
    "referenced_precedents",
    "identified_epistemic_gaps"
  ],

  // -------------------------------------------------
  // Epistemic validation rule
  // -------------------------------------------------
  validacion:
    "Bodies of prior knowledge are explicitly referenced and organized at the conceptual level. Distinctions between established, contested, and uncertain elements are declared without external retrieval, empirical validation, or source verification.",

  // -------------------------------------------------
  // Epistemic role
  // -------------------------------------------------
  epistemic_role: "epistemic_anchoring",

  // -------------------------------------------------
  // Instrumental scope (CANONICAL UCI CLASSES)
  // -------------------------------------------------
  uci_scope: [
    "ACADEMIC",       // Scientific literature (conceptual reference)
    "TECHNICAL",      // Technical documentation & tools
    "METHODOLOGICAL"  // Standards, protocols, methodological precedents
  ],

  // -------------------------------------------------
  // Metrics contribution
  // -------------------------------------------------
  epistemic_weight: 0.20,

  contributes_to: {
    EAS: true,  // Epistemic Anchoring Strength
    ICI: true,  // Instrumental Coverage Index
    IES: true   // Instrumental Exploration Score
  }
}));

// ---------------------------------------------------
// STAGE 3 — Instrumental & Methodological Mapping
//            (CP-AI + SIM-AI + X-AI)
// ---------------------------------------------------
steps.push(buildStep({
  id: "STAGE_3_INSTRUMENTAL_MAPPING",
  index: 3,

  objective:
    "Systematically identify and contextualize the instrumental and methodological landscape relevant to the inquiry, treating instruments as epistemic resources without execution.",

  // -------------------------------------------------
  // Cognitive function allocation
  // -------------------------------------------------
  functions: [
    FUNCTION_SETS.CP_AI,
    FUNCTION_SETS.SIM_AI,
    FUNCTION_SETS.X_AI
  ],

  // -------------------------------------------------
  // Inputs (ALIGNED with Stage 2 outputs)
  // -------------------------------------------------
  entradas: [
    "declared_theoretical_landscape",
    "referenced_precedents"
  ],

  // -------------------------------------------------
  // Outputs
  // -------------------------------------------------
  salidas: [
    "uci_landscape",
    "methodological_paths",
    "instrumental_constraints"
  ],

  // -------------------------------------------------
  // Epistemic validation rule
  // -------------------------------------------------
  validacion:
    "Instrumental space rendered explicit; assumptions, scope, and limits of instruments articulated without computation, simulation, or experimentation.",

  // -------------------------------------------------
  // Epistemic role
  // -------------------------------------------------
  epistemic_role: "instrumental_and_methodological_mapping",

  // -------------------------------------------------
  // Instrumental scope (CANONICAL)
  // -------------------------------------------------
  uci_scope: [
    "ACADEMIC",
    "TECHNICAL",
    "METHODOLOGICAL",
    "REGULATORY"
  ],

  // -------------------------------------------------
  // Computational planning awareness (non-executive)
  // -------------------------------------------------
  cp_scope: [
    "Computational Paradigms",
    "Simulation Frameworks",
    "Formal Methodological Languages"
  ],

  // -------------------------------------------------
  // Metrics contribution
  // -------------------------------------------------
  epistemic_weight: 0.25,

  contributes_to: {
    ICI: true,
    IES: true
  }
}));

  // ---------------------------------------------------
  // STAGE 4 — Interpretation & Epistemic Synthesis
  //            (X-AI + G-AI)
  // ---------------------------------------------------
  steps.push(buildStep({
    id: "STAGE_4_INTERPRETATION_SYNTHESIS",
    index: 4,
    objective:
      "Integrate conceptual framings, epistemic anchors, and mapped instruments into coherent, human-interpretable explanatory representations that preserve uncertainty and traceability.",
    functions: [
      FUNCTION_SETS.X_AI,
      FUNCTION_SETS.G_AI
    ],

    entradas: [
      "conceptual_scope",
      "declared_theoretical_landscape",
      "methodological_paths",
      "uci_landscape"
    ],
    salidas: [
      "structured_synthesis",
      "uncertainty_map",
      "decision_scaffolding"
    ],
validacion:
  "Synthesis is epistemically transparent, non-empirical, and preserves provisionality.",
epistemic_role: "epistemic_synthesis",
uci_scope: [
  "Explanatory Narratives",
  "Decision Frameworks"
],
epistemic_weight: 0.40,
contributes_to: {
  EAS: true,
  AEE: true
}
}));
  // =====================================================
  // WORKFLOW OBJECT (Frozen for Epistemic Integrity)
  // =====================================================

  const workflow = {
    id: generateId(),
    execution_id: intent.id,
    timestamp: new Date().toISOString(),
    stages: steps,
    metadata: {
      framework: "CUA-Beyond-AI-Generation-2025",
      manifesto_version: "CUA-Manifest-v2",
      taxonomy: "Epistemic Functional Roles",
      total_stages: steps.length,
      intent_anchor: intent.raw_prompt
    }
  };

  return Object.freeze(workflow);
}
// =====================================================
// 📤 EXPORTS
// =====================================================

module.exports = {
  buildWorkflow,
  FUNCTION_SETS
};

















