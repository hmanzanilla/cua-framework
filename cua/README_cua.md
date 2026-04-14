# CUA Core

## Overview

This directory implements the **Cognitive Universal Agent (CUA)**, a non-executive orchestration architecture designed to structure epistemic reasoning in AI-assisted inquiry.

Unlike standard LLM pipelines, the CUA separates reasoning into explicit cognitive stages using the principle of **Explicit Cognitive Allocation**. Each stage performs a distinct epistemic function while preserving traceability, uncertainty, and human governance.

The CUA does **not execute computation, simulation, or empirical inference**.  
Instead, it organizes conceptual framing, epistemic anchoring, instrumental mapping, and interpretive synthesis into a structured workflow.

---

# Directory Structure

core/cua/
│
├─ cua.engine.cjs
├─ cua.manifest.cjs
├─ intent.interpreter.cjs
├─ workflow.builder.cjs
├─ retrieval.planner.cjs
├─ synthesis.engine.cjs
│
├─ analysis/
└─ benchmarks/


---

# Architecture

The CUA implements a staged epistemic workflow aligned with the framework described in *Beyond AI Generation*.

Human Prompt
│
▼
Intent Interpreter
│
▼
Workflow Builder
│
▼
CUA Engine
│
├── Stage 1 – Exploration & Framing
├── Stage 2 – Epistemic Anchoring 
├── Stage 3 – Instrumental Mapping 
├── Stage 4 – Interpretive Synthesis 
│
▼
Human Narrative Realization


---

# File Roles

## `cua.engine.cjs`

Main orchestration engine of the CUA.

Responsibilities:

- Executes the epistemic workflow
- Enforces manifest-level epistemic constraints
- Maintains execution context
- Logs epistemic traces
- Produces experimental artifacts

Outputs generated:

- Human narrative synthesis (`.txt`)
- Technical audit report (`.txt`)
- Structured synthesis artifact (`.json`)

---

## `cua.manifest.cjs`

Defines the **normative architecture of the CUA**.

It includes:

- system identity
- cognitive function taxonomy
- Universal Cognitive Instruments (UCIs)
- Computational Methodological Instruments (CMIs)
- epistemic workflow specification
- response policy

This file contains **no executable logic** and acts as a conceptual contract governing the system.

---

## `intent.interpreter.cjs`

Compiles a human prompt into a **structured epistemic intent object**.

The intent object specifies:

- inquiry type
- domain and subdomain
- cognitive mode
- epistemic depth
- instrumental requirements

This artifact acts as the **epistemic anchor of the workflow**.

---

## `workflow.builder.cjs`

Constructs the **AI-assisted epistemic workflow**.

The workflow defines four cognitive stages aligned with the CUA taxonomy:

1. Exploration and Framing  
2. Epistemic Anchoring  
3. Instrumental and Methodological Mapping  
4. Interpretation and Synthesis

Each stage explicitly declares:

- active cognitive functions
- instrumental scope
- epistemic validation rules
- metric contributions

---

## `retrieval.planner.cjs`

Implements **R-AI (Epistemic Anchoring)**.

Despite its historical name, this module **does not perform retrieval**.

Instead it:

- declares relevant instrumental domains
- exposes the epistemic landscape of available instruments
- produces a structured `uci_map`

This artifact supports experimental metrics such as:

- Instrumental Coverage Index (ICI)
- Instrumental Exploration Score (IES)

---

## `synthesis.engine.cjs`

Implements **X-AI (Interpretive Integration)**.

Responsibilities:

- integrates outputs from previous stages
- constructs the final epistemic synthesis
- produces human-readable and technical representations

Outputs include:

- structured technical synthesis
- human narrative synthesis
- instrument cartography (`uci_map`)

---

## `analysis/`

Contains scripts used to compute experimental metrics:

- Length of Workflow to Convergence (LWC)
- Semantic Deviation Rate (TDS)
- Epistemic Alignment Score (EAS)
- Anchored Epistemic Expansion (AEE)
- Instrumental Coverage Index (ICI)
- Instrumental Exploration Score (IES)

---

## `benchmarks/`

Stores execution artifacts generated during experiments.

Typical files include:

cua_human_<id>.txt
cua_technical_<id>.txt
cua_<id>.json
prompt_<id>.txt

These artifacts enable reproducibility and metric analysis.






