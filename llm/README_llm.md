# LLM Baseline Core

## Overview

This directory implements the **baseline LLM inference condition** used for experimental comparison with the Cognitive Universal Agent (CUA).

The baseline simulates **standard LLM usage**, where all reasoning occurs implicitly inside the language model without explicit cognitive role separation.

The system performs a **fixed five-step reflective loop**, used only for experimental instrumentation and metric computation.

---

# Directory Structure
core/llm/
│
├─ benchmarks/
├─ llm.engine.cjs
├─ llm.workflow.cjs
├─ llm.manifest.cjs
└─ README.md

---

# File Roles

## `llm.engine.cjs`

Main execution engine for the baseline.

Responsibilities:

- Executes the **5-step LLM inference loop**
- Maintains accumulated reasoning context across steps
- Calls the language model at each step
- Logs execution metadata for metric computation
- Generates experiment artifacts

Outputs produced:

- Human-readable response (`.txt`)
- Technical execution report (`.txt`)
- Structured JSON artifact (`.json`)

---

## `llm.workflow.cjs`

Defines the **experimental workflow structure** used by the baseline.

The workflow consists of **five sequential steps** representing a typical reflective interaction with an LLM:

1. Initial response  
2. Conceptual expansion  
3. Analytical refinement  
4. Critical consolidation  
5. Final synthesis  

These steps exist **only for instrumentation and comparability**, and do not enforce explicit cognitive roles.

---

## `llm.manifest.cjs`

Defines the **epistemic configuration of the baseline system**.

The manifest specifies that:

- cognitive allocation is **implicit**
- reasoning functions remain **collapsed inside the LLM**
- the workflow consists of **five fixed model calls**

This file provides the conceptual description of the baseline used for experimental comparison.

---

## `benchmarks/`

Output directory where execution artifacts are stored.

Typical outputs include:

- final narrative response
- technical execution report
- structured JSON trace

These artifacts are used for **metric computation, reproducibility, and analysis**.

---

# Execution Flow

The baseline operates as follows:

1. The original research prompt is treated as the **epistemic anchor**.
2. The system performs **five sequential LLM calls**.
3. Each step receives the reasoning generated in previous steps.
4. The final synthesis is produced at **step 5**.
5. All steps are logged for metric computation.

---

# Experimental Role

This module represents **Baseline LLM-Orchestrated Inference**, where reasoning emerges entirely from the language model without architectural cognitive governance.

It serves as the **control condition** for evaluating the effects of Explicit Cognitive Allocation implemented by the CUA architecture.

