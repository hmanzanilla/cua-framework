//core/llm/llm.workflow.cjs
"use strict";

/**
 * LLM WORKFLOW — Baseline
 * ----------------------
 * Simula un workflow de 5 pasos SIN separación cognitiva real.
 * Los pasos existen únicamente para:
 * - Instrumentación
 * - Cálculo de LWC / DIU / TDS
 */

function buildLLMWorkflow(rawPrompt) {
  return {
    id: "llm_workflow_baseline",
    raw_prompt_anchor: rawPrompt,

    stages: [
      {
        id: "LLM_STEP_1",
        index: 1,
        objective: "Responder inicialmente a la pregunta del usuario",
      },
      {
        id: "LLM_STEP_2",
        index: 2,
        objective:
          "Profundizar y ampliar la respuesta considerando posibles vacíos",
      },
      {
        id: "LLM_STEP_3",
        index: 3,
        objective:
          "Refinar el análisis integrando nuevos ángulos o supuestos",
      },
      {
        id: "LLM_STEP_4",
        index: 4,
        objective:
          "Consolidar argumentos y mejorar coherencia explicativa",
      },
      {
        id: "LLM_STEP_5",
        index: 5,
        objective:
          "Producir una respuesta final completa y auto-contenida",
      },
    ],
  };
}

module.exports = {
  buildLLMWorkflow,
};
