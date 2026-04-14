// =====================================================
// cua/intent.interpreter.cjs
// =====================================================
"use strict";

/**
 * ==========================================================
 * Intent Interpreter — Cognitive Universal Agent (CUA)
 * ==========================================================
 * Stage 1 of the AI-Assisted Epistemic Workflow:
 *   → Exploration & Framing (NON-EXECUTIVE, DETERMINISTIC)
 *
 * ----------------------------------------------------------
 * EPISTEMIC ROLE
 * ----------------------------------------------------------
 * Compiles under-specified human prompts into a structured,
 * auditable epistemic intent object prior to any model
 * invocation, retrieval, execution, or planning.
 *
 * ----------------------------------------------------------
 * DESIGN AXIOM (CRITICAL)
 * ----------------------------------------------------------
 * Absence of explicit UCIs ≠ absence of epistemic field.
 * Mature scientific domains imply a baseline instrumental
 * landscape even when no instruments are requested.
 *
 * This axiom is enforced explicitly and transparently.
 */

const crypto = require("crypto");

// =====================================================
// 🔐 CLOSED ENUMS — STABLE EPISTEMIC CONTRACT
// =====================================================

const INTENT_TYPES = Object.freeze([
  "chat_exploratory",
  "research_document",
  "research_question",
  "comparative_analysis",
  "decision_support",
  "conceptual_framework",
  "technical_design",
  "unknown",
]);

const COGNITIVE_MODES = Object.freeze([
  "exploration",
  "analysis",
  "synthesis",
  "evaluation",
]);

const DEPTH_LEVELS = Object.freeze([
  "shallow",
  "medium",
  "deep",
]);

const OUTPUT_FORMATS = Object.freeze([
  "plain_text",
  "structured_text",
  "academic_article",
  "technical_report",
  "workflow_spec",
]);

// =====================================================
// 🧭 UNIVERSAL COGNITIVE INSTRUMENTS (UCI)
// =====================================================

const INSTRUMENTAL_NEEDS = Object.freeze([
  // Computational / analytical
  "COMPUTATIONAL_ANALYSIS",
  "OPTIMIZATION",
  "MACHINE_LEARNING",
  "DATA_PIPELINE",
  "VISUALIZATION",

  // Simulation paradigms
  "SIMULATION_PARADIGM",
  "AGENT_BASED_MODELING",
  "MECHANISTIC_MODELING",
  "MOLECULAR_DYNAMICS",

  // Empirical / experimental
  "EMPIRICAL_METHODOLOGY",
  "FIELDWORK",
  "LAB_PROTOCOLS",
  "MEASUREMENT_INSTRUMENTATION",

  // Institutional / governance
  "INSTITUTIONAL_POLICY",
  "REGULATORY_COMPLIANCE",
  "ETHICS_REVIEW",
  "RISK_GOVERNANCE",
  "COST_MODELING",

  // Knowledge & education
  "TECHNICAL_DOCUMENTATION",
  "DOMAIN_STANDARDS",
  "TRAINING_RESOURCES",
]);

const UCI_TARGET_GROUPS = Object.freeze([
  "Scientific Literature",
  "Theoretical Frameworks",
  "Methodological Precedents",
  "Domain Standards",
  "Technical Documentation",
  "Computational Ecosystems",
  "Simulation Paradigms",
  "Experimental Methodologies",
  "Physical Instrumentation",
  "Institutional & Regulatory Instruments",
  "Ethics & Governance Instruments",
  "Educational & Training Resources",
  "Cost & Decision Frameworks",
]);

// =====================================================
// 🛡️ LOW-RISK UTILITIES (DETERMINISTIC)
// =====================================================

function safeStr(x) {
  return typeof x === "string" ? x.replace(/\0/g, "").trim() : "";
}

function normalizePrompt(prompt) {
  return safeStr(prompt).replace(/\s+/g, " ");
}

function lower(prompt) {
  return normalizePrompt(prompt).toLowerCase();
}

function uniq(arr) {
  return Array.isArray(arr) ? [...new Set(arr)] : [];
}

function ensureEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

// =====================================================
// 🧠 INTENT TYPE DETECTION (BILINGUAL)
// =====================================================

function detectIntentType(prompt) {
  const p = lower(prompt);

  if (/(art[ií]culo|paper|manuscript|tesis|thesis|report|informe|estudio|study|dictamen|review)/i.test(p))
    return "research_document";

  if (/(compar(ar|e)|comparison|vs\b|versus|diferencias|similarities)/i.test(p))
    return "comparative_analysis";

  if (/(decidir|decision|recommend|recomendar|should i|mejor opci[oó]n|trade[- ]?off)/i.test(p))
    return "decision_support";

  if (/(framework|marco conceptual|conceptual model|taxonomy|ontolog[ií]a|methodology|metodolog[ií]a)/i.test(p))
    return "conceptual_framework";

  if (/(design|diseñ(ar|o)|implement|c[oó]digo|backend|frontend|api|docker|pipeline|workflow|engine)/i.test(p))
    return "technical_design";

  if (/(what is|explain|describe|tell me about|qu[eé] es|expl[ií]came|c[oó]mo funciona|por qu[eé])/i.test(p))
    return "research_question";

  return "chat_exploratory";
}

// =====================================================
// 🧠 DEPTH DETECTION
// =====================================================

function detectDepth(prompt) {
  const p = lower(prompt);

  if (/(profundo|exhaustive|comprehensive|estado del arte|systematic review|meta-analysis)/i.test(p))
    return "deep";

  if (/(resumen|brief|short|tl;dr|en pocas palabras)/i.test(p))
    return "shallow";

  return "medium";
}

// =====================================================
// 🧠 OUTPUT FORMAT DETECTION
// =====================================================

function detectOutputFormat(intentType, prompt) {
  const p = lower(prompt);

  if (/(workflow_spec|json|yaml|diagram|formal)/i.test(p))
    return "workflow_spec";

  if (intentType === "research_document") return "academic_article";
  if (intentType === "technical_design") return "technical_report";
  if (intentType === "conceptual_framework") return "structured_text";

  return "plain_text";
}

// =====================================================
// 🧠 DOMAIN HEURISTICS (BILINGUAL)
// =====================================================

function detectDomain(prompt) {
  const p = lower(prompt);

  if (/(climate|cambio clim[aá]tico|agriculture|agricultura|ecosystem|sustainability)/i.test(p))
    return { domain: "environmental_science", subdomain: "agro_environmental_systems" };

  if (/(ai|artificial intelligence|llm|machine learning|inteligencia artificial)/i.test(p))
    return { domain: "computer_science", subdomain: "artificial_intelligence" };

  if (/(education|educaci[oó]n|pedagog[ií]a|curr[ií]culo)/i.test(p))
    return { domain: "education", subdomain: "educational_research" };

  return { domain: "general", subdomain: "unspecified" };
}

// =====================================================
// 🧠 EXPLICIT UCI DETECTION (CONSERVATIVE)
// =====================================================

function detectInstrumentalNeeds(prompt) {
  const p = lower(prompt);
  const needs = [];

  if (/(model|modelo|analysis|an[aá]lisis|dataset|estad[ií]stic)/i.test(p))
    needs.push("COMPUTATIONAL_ANALYSIS");

  if (/(simulation|simulaci[oó]n|scenario)/i.test(p))
    needs.push("SIMULATION_PARADIGM");

  if (/(experiment|experimento|field study|campo)/i.test(p))
    needs.push("EMPIRICAL_METHODOLOGY");

  if (/(policy|pol[ií]tica|law|ley|regulation)/i.test(p))
    needs.push("REGULATORY_COMPLIANCE");

  return uniq(needs).filter(n => INSTRUMENTAL_NEEDS.includes(n));
}

// =====================================================
// 🧠 BASELINE INSTRUMENTAL CARTOGRAPHY (KEY ADDITION)
// =====================================================

function applyBaselineDomainUCIs({ intent_type, depth, domain, explicit }) {
  if (explicit.length > 0) return { baseline: [], final: explicit };

  if (
    intent_type === "chat_exploratory" ||
    depth === "shallow" ||
    domain === "general"
  ) {
    return { baseline: [], final: [] };
  }

  const BASELINE_BY_DOMAIN = {
    environmental_science: [
      "COMPUTATIONAL_ANALYSIS",
      "SIMULATION_PARADIGM",
      "EMPIRICAL_METHODOLOGY",
    ],
    education: [
      "EMPIRICAL_METHODOLOGY",
      "DOMAIN_STANDARDS",
    ],
    computer_science: [
      "COMPUTATIONAL_ANALYSIS",
      "MACHINE_LEARNING",
    ],
  };

  const baseline = BASELINE_BY_DOMAIN[domain] || [];
  return { baseline, final: baseline };
}

// =====================================================
// 🧠 UCI TARGET GROUP MAPPING
// =====================================================

function mapNeedsToUCITargetGroups(instrumentalNeeds, intentType) {
  const groups = new Set();

  if (intentType !== "chat_exploratory") {
    groups.add("Scientific Literature");
    groups.add("Theoretical Frameworks");
    groups.add("Methodological Precedents");
  }

  for (const n of instrumentalNeeds) {
    if (n === "COMPUTATIONAL_ANALYSIS")
      groups.add("Computational Ecosystems");
    if (n === "SIMULATION_PARADIGM")
      groups.add("Simulation Paradigms");
    if (n === "EMPIRICAL_METHODOLOGY")
      groups.add("Experimental Methodologies");
    if (n === "REGULATORY_COMPLIANCE")
      groups.add("Institutional & Regulatory Instruments");
  }

  return [...groups].filter(g => UCI_TARGET_GROUPS.includes(g));
}

// =====================================================
// 🧠 MAIN COMPILER — STAGE 1 ARTIFACT
// =====================================================

function compileIntent({ prompt, history = [], sessionId } = {}) {
  const normalized = normalizePrompt(prompt);

  const intent_type = ensureEnum(detectIntentType(normalized), INTENT_TYPES, "unknown");
  const depth = ensureEnum(detectDepth(normalized), DEPTH_LEVELS, "medium");
  const output_format = ensureEnum(detectOutputFormat(intent_type, normalized), OUTPUT_FORMATS, "plain_text");
  const domainInfo = detectDomain(normalized);

  const explicit_ucis = detectInstrumentalNeeds(normalized);
  const { baseline, final } = applyBaselineDomainUCIs({
    intent_type,
    depth,
    domain: domainInfo.domain,
    explicit: explicit_ucis,
  });

  const uci_target_groups = mapNeedsToUCITargetGroups(final, intent_type);

  const intentObject = {
    id: crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex"),
    session_id: sessionId || null,

    raw_prompt: safeStr(prompt),
    normalized_prompt: normalized,

    intent_type,
    domain: domainInfo.domain,
    subdomain: domainInfo.subdomain,

    cognitive_mode:
      intent_type === "chat_exploratory"
        ? "exploration"
        : depth === "deep"
          ? "synthesis"
          : "analysis",

    depth,
    output_format,

    epistemic_mediation: {
      requires_instrument_mapping: final.length > 0,
      target_instruments: final,
      baseline_instruments: baseline,
      uci_target_groups,
      is_non_executive_enforced: true,
    },

    trace: {
      history_length: Array.isArray(history) ? history.length : 0,
      compiled_at: new Date().toISOString(),
      interpreter_version: "3.2.0",
      deterministic: true,
    },
  };

  return Object.freeze(intentObject);
}

// =====================================================
// 📤 EXPORTS
// =====================================================

module.exports = {
  compileIntent,
  INTENT_TYPES,
  DEPTH_LEVELS,
  COGNITIVE_MODES,
  OUTPUT_FORMATS,
  INSTRUMENTAL_NEEDS,
  UCI_TARGET_GROUPS,
};













