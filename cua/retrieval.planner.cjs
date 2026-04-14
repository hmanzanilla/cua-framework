
// core/cua/retrieval.planner.cjs
"use strict";

/**
 * =====================================================
 * Instrumental Planner — CUA (R-AI) (Manifest v2, Aligned)
 * =====================================================
 *
 * Epistemic role:
 * - Design and declare the instrumental landscape of an inquiry
 *   in a STEP-driven, non-global manner.
 * - Aggregate and normalize explicitly declared Universal Cognitive
 *   Instruments (UCIs) without executing, validating, or retrieving them.
 *
 * What this module DOES:
 * - Collects UCIs explicitly declared by the workflow or intent manifest.
 * - Organizes instrumental domains for epistemic visibility.
 * - Produces a structured uci_map used exclusively for
 *   Instrumental Coverage Index (ICI) and Instrumental Exploration Score (IES).
 *
 * Epistemic guarantees:
 * Non-executive
 * Non-generative
 * Declarative-only
 * Fully auditable and reproducible
 * 
 *  * What this module DOES NOT do:
 * No information retrieval (no RAG, no databases).
 * No embeddings or vector search.
 * No evidence validation or factual grounding.
 * No semantic inference or heuristic discovery.
 * No execution of instruments or methods.
 *
 * Activation rule:
 * - This planner is activated exclusively when
 *   step.functions_activas.includes("R-AI") is true.
 *
 * Compatibility:
 * - Preserves the existing API:
 *     planRetrieval({ intent, step, currentContext })
 *     buildRetrievalPlan()
 * - Supports both legacy and manifest-aligned declarations:
 *     • step.uci_discovery_target   (legacy)
 *     • step.uci_scope              (manifest-aligned)
 *     • intent.epistemic_mediation.uci_target_groups (optional)
 *
 * Conceptual note:
 * - Despite the historical name "Retrieval Planner", this module
 *   implements *instrumental mapping*, not retrieval.
 * - The name is retained solely for backward compatibility.
 */


const crypto = require("crypto");

// =====================================================
// 🧩 INSTRUMENTAL DOMAIN TAXONOMY (NON-COGNITIVE)
// =====================================================
/**
 * This block defines a taxonomy of INSTRUMENTAL DOMAINS,
 * NOT a taxonomy of AI cognitive functions.
 *
 * Its purpose is to classify the types of epistemic artifacts,
 * knowledge sources, or institutional instruments that may be
 * *surfaced, mapped, or referenced* during an inquiry.
 *
 * Crucially:
 * - This taxonomy does NOT define what the AI "does".
 * - It defines WHAT KIND of external knowledge or instruments
 *   an inquiry may involve.
 *
 * In the CUA framework:
 * - Cognitive functions (e.g., exploration, anchoring, synthesis)
 *   are defined in the CUA_TAXONOMY (manifest).
 * - Instrumental domains classify epistemic objects, not behavior.
 *
 * This separation is essential to avoid conflating:
 *   epistemic assistance ≠ epistemic authority.
 */

// ------------------------------------------------------------------
// Instrumental domains represent classes of epistemic artifacts
// that may be identified as relevant during inference.
// ------------------------------------------------------------------

const RETRIEVAL_SCOPES = Object.freeze({
  /**
   * Peer-reviewed academic literature:
   * journals, conference papers, formal scientific publications.
   */
  ACADEMIC: "Peer-reviewed Scientific Literature",

  /**
   * High-level consensus artifacts:
   * review reports, assessments, white papers,
   * intergovernmental or institutional syntheses.
   */
  CONSENSUS: "Consensus Reports & Reviews",

  /**
   * Conceptual or theoretical constructs:
   * frameworks, models, epistemic lenses,
   * non-empirical explanatory structures.
   */
  THEORETICAL: "Theoretical Frameworks",

  /**
   * Methodological instruments:
   * protocols, standards, experimental designs,
   * measurement procedures, evaluation frameworks.
   */
  METHODOLOGICAL: "Methodological Precedents & Standards",

  /**
   * Normative and institutional instruments:
   * laws, policies, regulations, governance frameworks,
   * formal institutional constraints.
   */
  REGULATORY: "Institutional & Regulatory Instruments",

  /**
   * Technical and operational documentation:
   * software documentation, engineering specifications,
   * tool descriptions, computational infrastructures.
   */
  TECHNICAL: "Technical Documentation & Tools",
});


// =====================================================
// ⚠️ LEGACY RETRIEVAL MODES (DEPRECATED)
// =====================================================
/**
 * This legacy block is intentionally retained ONLY for
 * backward compatibility with older artifacts or logs.
 *
 * It is NOT used in:
 * - metric computation (LWC, TDS, EAS, AEE, ICI, IES)
 * - epistemic role assignment
 * - experimental evaluation
 *
 * These modes predate the Explicit Cognitive Allocation framework
 * and rely on coarse, content-oriented labels that conflate
 * instrumental domains with cognitive behavior.
 *
 * They are theoretically obsolete.
 * They should NOT be used in new code.
 * They do NOT align with the current CUA manifest.
 */

const RETRIEVAL_MODES_LEGACY = Object.freeze([
  "academic",
  "technical",
  "institutional",
  "general_knowledge",
]);

// ===============================
// 🧠 HELPERS (CUA — DECLARATIVE ONLY)
// ===============================
// IMPORTANT:
// - NO retrieval execution
// - NO embeddings
// - NO vector databases
// - NO semantic inference
// - UCIs are EXPLICITLY DECLARED, never inferred
// - Fully aligned with CUA Manifest & Nature-style auditability

/**
 * Generates a stable, auditable identifier for a retrieval / instrumental plan.
 * Used exclusively for traceability in technical reports.
 */
function generatePlanId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : crypto.randomBytes(16).toString("hex");
}

/**
 * Returns an ISO 8601 timestamp.
 * Used for audit logs and technical reports.
 */
function safeISO() {
  return new Date().toISOString();
}

/**
 * Returns a de-duplicated array.
 * Pure utility function, no semantic meaning.
 */
function uniq(arr) {
  return Array.from(new Set((arr || []).filter(Boolean)));
}

/**
 * Collects explicitly declared UCI targets.
 *
 * IMPORTANT:
 * - This function does NOT infer instruments.
 * - It ONLY aggregates UCIs that are explicitly declared
 *   by the workflow configuration or intent manifest.
 *
 * Sources:
 * - step.uci_scope (manifest-aligned)
 * - step.uci_discovery_target (legacy compatibility)
 * - intent.epistemic_mediation.uci_target_groups (if provided)
 *
 * This function supports ICI / IES computation
 * by exposing the declared instrumental landscape.
 */
function getUCITargets(intent, step) {
  const stepTargetsLegacy = Array.isArray(step?.uci_discovery_target)
    ? step.uci_discovery_target
    : [];

  const stepTargetsManifest = Array.isArray(step?.uci_scope)
    ? step.uci_scope
    : [];

  const intentTargets =
    intent?.epistemic_mediation &&
    Array.isArray(intent.epistemic_mediation.uci_target_groups)
      ? intent.epistemic_mediation.uci_target_groups
      : [];

  return uniq([
    ...stepTargetsLegacy,
    ...stepTargetsManifest,
    ...intentTargets,
  ]);
}
// ===============================
// 🧠 INSTRUMENTAL PLANNER (STEP-DRIVEN, DECLARATIVE)
// ===============================
/**
 * This component implements the R-AI role under the CUA framework
 * as a strictly declarative instrumental planner.
 *
 * Its sole function is to expose, normalize, and record the
 * instrumental landscape explicitly declared by the workflow.
 *
 * Critically, this planner does not retrieve, validate, rank,
 * or infer information. It operates entirely at the level of
 * epistemic declaration, not epistemic execution.
 */

function buildRetrievalPlan({ intent, step }) {
  // Defensive check to guarantee that planning is always
  // grounded in a well-defined epistemic intent and workflow step.
  if (!intent || !step) {
    throw new Error("Invalid intent or step for Instrumental Planner");
  }

  /**
   * Core CUA constraint:
   * R-AI is activated exclusively at the STEP level.
   *
   * This prevents global or implicit activation of instrumental
   * processes and ensures that instrumental visibility is
   * explicitly governed by the workflow design.
   */
  if (!step.functions_activas?.includes("R-AI")) {
    return null;
  }

  /**
   * Collects Universal Cognitive Instruments (UCIs)
   * that are explicitly declared by:
   * - the current workflow step,
   * - legacy configurations (for backward compatibility),
   * - or the intent manifest.
   *
   * No inference, discovery, or heuristic expansion occurs here.
   */
  const uci_targets = getUCITargets(intent, step);

  /**
   * The resulting plan is a purely declarative artifact.
   * It specifies *what instrumental references exist*,
   * not how they should be executed or evaluated.
   */
  return {
    id: generatePlanId(),

    // Epistemic role explicitly declared for auditability
    epistemic_role: "R-AI",

    // Explicitly marks this planner as instrumental mapping,
    // not retrieval, reasoning, or validation.
    planner_type: "instrumental_mapping",

    /**
     * Intent anchor:
     * Provides a stable epistemic reference to the
     * original human inquiry for traceability and audit.
     */
    intent_anchor: {
      intent_id: intent.id,
      raw_prompt: intent.raw_prompt,
      domain: intent.domain,
      subdomain: intent.subdomain,
      intent_type: intent.intent_type,
    },

    /**
     * Step anchor:
     * Ties the instrumental declaration to a specific
     * stage in the externally governed workflow.
     */
    step_anchor: {
      step_id: step.id,
      stage_index: step.index,
      objective: step.objective,
    },

    /**
     * Explicit declaration of instrumental targets.
     * These identifiers constitute the sole input
     * for instrumental awareness metrics (ICI, IES).
     */
    uci_targets,

    // Timestamp ensures full reproducibility and traceability
    built_at: safeISO(),
  };
}

// ===============================
// 🧠 DECLARATIVE EXECUTION (NO RETRIEVAL)
// ===============================
/**
 * Despite the historical name, this function performs
 * no retrieval, search, or grounding.
 *
 * Its purpose is to materialize the declarative plan
 * into a normalized uci_map suitable for metric analysis.
 */

function executeRetrieval({ plan }) {
  // If R-AI was not activated for this step,
  // return a structurally valid but empty artifact.
  if (!plan) {
    return {
      epistemic_role: "R-AI",
      plan_id: null,
      uci_map: [],
      declared_domains: [],
      generated_at: safeISO(),
    };
  }

  /**
   * Constructs a declarative UCI map.
   *
   * Each entry represents an explicitly referenced
   * instrumental class, without asserting correctness,
   * feasibility, or authority.
   */
  const uci_map = plan.uci_targets.map((uci) => ({
    class: "Declared Instrument",
    attributes: {
      identifier: String(uci),

      // Indicates that the instrument was surfaced
      // through explicit workflow configuration,
      // not inferred by the model.
      declared_by: "workflow_manifest",

      // Reinforces the non-executive epistemic role
      epistemic_role: "instrumental_reference",
    },
  }));

  /**
   * The returned object constitutes the sole contribution
   * of R-AI to the global epistemic trace.
   *
   * It is consumed exclusively by metric computation
   * (ICI, IES) and auditing tools.
   */
  return {
    epistemic_role: "R-AI",
    plan_id: plan.id,

    // 🔑 Core artifact used for instrumental awareness metrics
    uci_map,

    // Optional contextual transparency (non-operational)
    declared_domains: [plan.intent_anchor?.domain].filter(Boolean),

    generated_at: safeISO(),
  };
}

// ===============================
// 🧠 ENGINE INTERFACE (API-STABLE)
// ===============================
/**
 * Stable interface preserved for backward compatibility.
 *
 * This function does not introduce additional logic;
 * it simply orchestrates declarative planning and execution
 * under strict CUA constraints.
 */
async function planRetrieval({ intent, step, currentContext }) {
  const plan = buildRetrievalPlan({ intent, step });
  return executeRetrieval({ plan });
}

// ===============================
// 📤 EXPORTS
// ===============================
/**
 * Exported symbols are intentionally minimal.
 * No retrieval engines, no model calls, no side effects.
 */
module.exports = {
  RETRIEVAL_SCOPES,
  RETRIEVAL_MODES_LEGACY, // retained solely for backward compatibility
  buildRetrievalPlan,
  executeRetrieval,
  planRetrieval,
};
