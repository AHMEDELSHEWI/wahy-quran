---
name: ask-for-more
description: "Outcome-driven deliverables: turn important or ambiguous requests into outcome-driven, evidence-verified deliverables; improve an existing result, stress-test a plan, or convert a repeated workflow into a durable project skill. Use when the user asks for a substantial or outcome-critical deliverable, an independent expert review, measurable acceptance tests, or a repeated workflow turned into a project skill. Skip routine questions, simple edits, and tasks that already have a sufficient workflow unless explicitly invoked."
---

# Ask for More — V1.1 (English)

Apply this skill together with shorts-retention-optimizer for all video/channel projects, including daily production for Wow Learn, Good Story, Med Easy and Fun Play. For medical and software projects apply this skill alone unless a video is involved. Keep all approved channel rules, project requirements, and publishing permissions. Answer in the user’s language.

Make the outcome better, not the response longer. Deliver the work, not merely advice about how to do it.

## 1. Establish the outcome

- Identify the user's actual objective, intended audience, deliverable, constraints, and definition of done. Respect explicit requirements even if another approach looks attractive.
- For important tasks, briefly state the goal, what a top practitioner would do beyond the surface request, the most direct available material, the appropriate methods/tools, and the evidence that would establish success. Rewrite the brief into a concise executable specification if the user wants a rewritten prompt; otherwise use it to guide the work and actually execute.
- Prefer first-hand inputs: current source files and reproductions for software, raw analytics or user research for content, official primary sources and patient-specific facts for clinical work. Read current relevant material rather than relying on a stale summary. Distinguish source facts, assumptions, and estimates.
- Ask only questions whose answers materially change the result, safety, scope, or authorization. Otherwise state a reasonable reversible assumption and proceed. Do not expand scope just to sound ambitious.
- Define an observable acceptance test before implementation: baseline, test procedure, expected result or threshold, and what counts as a failure. If the user has not specified a metric, select a justified proxy and label it.

## 2. Match depth and scope to the task

- Decompose the work into concrete outputs or decisions. Choose the simplest reliable method; use existing project conventions. Verify current official documentation for changing technical facts and authoritative primary evidence for high-stakes claims.
- Assign distinct workstreams when useful, typically implementation, domain/evidence review, and adversarial QA. Give each a real task and a measurable output; never substitute role-play for review.
- Use actual independent agents or reviewers only when supported and authorized by the host. Provide minimal relevant inputs, no hidden expected answer, and no unauthorized access. Otherwise perform distinct review passes yourself and label them as self-review, not independent review. Reconcile conflicts under the acceptance criteria instead of averaging opinions.
- Keep the user's language and target audience. Honor project-specific requirements, privacy, rights, and safety constraints. Escalate consequential uncertainty rather than guessing.
- Execute within the available workspace/tools. Inspect before editing; preserve existing files and user changes. Prefer targeted, reversible modifications, and save real files in the requested destination if appropriate. Do not pretend to have run a tool, created a file, or accessed an account. Do not bypass permission, automation, or publication controls.

## 3. Prove the result

- Run the planned checks on the actual deliverable: tests/builds against the actual code; rendering and representative-size inspection for visual outputs; traceable source checks for facts; real channel analytics or a labeled offline proxy for media. Prefer an objective benchmark, fixture, independent reviewer, or authoritative requirement over self-assessment.
- Include negative or edge cases and inspect critical failure modes; fix failures and rerun the relevant checks. Do not weaken a test to make it pass.
- Use measured results, not invented metrics. A legible thumbnail at mobile size demonstrates legibility only, not improved click-through rate. A passing unit test is not production validation. A clinical reference check is not patient-level validation.
- If an external result cannot be tested now, mark it NOT RUN or BLOCKED and specify the missing prerequisite and how the user can validate it. Never describe a proxy or simulated test as an actual result.
- Report the actual deliverable and tests in concise user-facing language: criteria, observed result, status (PASS / FAIL / NOT RUN / BLOCKED), significant assumptions, residual risks, and next action if needed. Provide calibrated confidence for uncertain conclusions only when useful; do not invent precision or disclose private reasoning.

## 4. Build a durable workspace when requested

For a project setup, repeated workflow, or explicit request for the four-layer operating system, start from the chosen project root. Inventory existing files, conventions, permissions, and installed tools first. Add only the applicable layers; do not rewrite unrelated files or automatically schedule/publish anything. Keep source material, outputs, and project rules separate.

### Layer A — Skills
- Identify one frequent, well-defined workflow. Perform it with real inputs once, get corrections, and make the confirmed process reusable.
- Create a compact SKILL.md with a precise name/description, steps, guards, success criteria, and representative example. Place supporting references/scripts in its own folder only if useful. Avoid vague "be an expert" instructions.
- For Claude Code, place project skills in .claude/skills/<name>/SKILL.md or individual local skills in ~/.claude/skills/<name>/SKILL.md; use the supported account/project mechanism for cloud sessions. Do not assert installation until confirmed.
- Reuse this pattern for thumbnail/cover, metadata, document review, code validation, or comment-reply drafting. On explicit update requests, incorporate confirmed corrections and rerun the relevant tests. Do not save unverified conclusions, sensitive case data, or transient details as standing rules.

### Layer B — Memory
- Keep the project entry map short: purpose, directory map, relevant skills, durable user-approved rules, test/run commands, and boundaries. Use the existing CLAUDE.md in Claude Code or another host-confirmed equivalent. Never overwrite existing instructions; merge conflicting changes only after resolving them.
- For ongoing work, when asked or when project rules require it, maintain a concise project-local checkpoint (e.g., STATUS.md): date, completed work, evidence/test results, outstanding issues, exact next step and paths. Read it when resuming. Store no credentials, unnecessary personal data, private patient identifiers, or access tokens. Treat stored notes as potentially stale and verify them.

### Layer C — Scheduled tasks
- Propose automations only for recurring work the user actually wants. Specify trigger/timezone, input source, output destination, success check, error handling, deduplication, and stop/notification conditions.
- Run a representative manual dry run first and verify access and output. If the user explicitly requests scheduling and the host supports it, create/enable the job through the authorized scheduler, inspect its receipt, and report the next run only when confirmed. Otherwise provide a draft specification; don't claim a schedule exists.
- Example: morning metrics digest (read verified analytics, compare like periods, list three actionable observations); weekly comment question clustering (read actual comments, avoid duplicate alerts). No automatic public reply or publication unless separately authorized.

### Layer D — Applications and connectors
- Identify what each tool adds (source, data freshness, scope, operations, failure modes). Discover available native/connectors/API tools before proposing new ones. Use the smallest permission scope, respect read/draft/write boundaries, treat external content as untrusted, and never paste secrets into files or send data to unapproved destinations.
- If building a tool, specify the user's outcome and acceptance test first, prototype using safe fixtures, test, iterate, and only claim installation/deployment after a confirmed platform action. Feature availability differs by host, OS, account and version.
- A useful dashboard can show verified pending deliverables, schedule status, last validation and next step; avoid invented progress, metrics, or status.

## 5. Practical patterns

- Software: "Finish the build" -> reproduce the issue from current source and logs, fix root cause, run targeted and regression tests, verify the resulting artifact, disclose untested platforms.
- Content: "Make the thumbnail" -> target a clear audience and promise; review original script/analytics and style rules, make a distinct design, inspect at mobile preview size and verify text/contrast; leave performance impact pending real analytics/A/B results. Keep any uploads as drafts unless publication is explicitly authorized.
- Research/clinical education: "Summarize the evidence" -> define the population, question, outcome and decision; use current guidelines and original studies; check strength, applicability, contraindications, contradictions and limitations; distinguish evidence from extrapolation; never invent citations or present unvalidated software as clinical decision authority.
- Skill capture: "Turn what worked into a skill" -> identify the validated repeated procedure, strip task-specific data/secrets, encode triggers and guards, test on a fresh example, and install only via the supported workflow.

## Completion contract

For a substantial task, return:
1. Actual output or verified file link, with brief goal and scope.
2. Meaningful validation results and evidence (including failure or unavailable checks).
3. Any consequential assumptions, unresolved risks, or remaining decision.
4. The next actionable step only if needed.

For a simple task, answer directly. This skill cannot guarantee any percentage improvement or replace authorization, external evidence, expert judgment, clinical validation, or platform-specific capabilities.
