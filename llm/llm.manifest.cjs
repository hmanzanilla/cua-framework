//core/llm/llm.manifest.cjs
"use strict";

/**
 * LLM MANIFEST — Baseline LLM-Orchestrated Inference
 * -------------------------------------------------
 * Este manifest define el comportamiento epistemológico
 * del baseline experimental (NO CUA).
 *
 * Principio:
 * - El LLM realiza TODAS las funciones cognitivas implícitamente
 * - El sistema solo instrumenta pasos para medición
 */

const LLM_MANIFEST = {
  id: "llm_baseline_v1",

  description:
    "Baseline LLM-orchestrated inference with implicit cognitive allocation",

  cognitive_model: {
    explicit_allocation: false,
    functions_collapsed: [
      "G-AI",
      "R-AI (implicit)",
      "CE-AI (implicit reasoning)",
      "SIM-AI (hypothetical)",
      "X-AI",
    ],
  },

  execution_policy: {
    fixed_steps: 5,
    step_generation_rule:
      "Each step infers the next likely human query given prior context",
    termination: "after_step_5",
  },

  metrics_contract: {
    LWC: "number_of_llm_calls",
    DIU: "final_step_tokens / total_tokens",
    TDS: "anchor-objective semantic deviation",
  },

  traceability: {
    workflow_traceable: true,
    epistemic_roles_explicit: false,
    reproducible_steps: true,
  },

  version: "1.0.0",
};

module.exports = {
  LLM_MANIFEST,
};
