# Agent Workflow

## Purpose

Standard operating procedure for this repository while implementing the ecommerce microservices system.

## Mandatory rules

1. Create a dedicated file in `tickets/` before each action or feature.
2. Follow TDD:
   - write failing test first,
   - implement the minimum code to pass,
   - refactor without changing behavior,
   - rerun relevant tests.
3. Prefer small, verifiable increments.
4. Preserve service boundaries: one service owns one database.
5. Use Saga choreography with explicit events and compensation handlers.
6. Use Outbox pattern for atomic domain write + event enqueue intent.
7. Enforce idempotency in every event consumer.

## Initial execution order

1. Inspect repository and identify existing code.
2. Research current best-practice agent workflow and adapt it to this repo.
3. Refine this file with the agreed implementation flow.
4. Create/update tests first for the next unit of work.
5. Implement code to satisfy tests.
6. Verify with targeted test runs.

## Best-practice flow

1. Start simple.
   - Default to deterministic workflows and explicit code paths before adding autonomy.
   - Use one agent with clear tools first; split into multiple agents only when branching logic or tool overlap becomes a measurable problem.
2. Make the plan explicit.
   - Keep the current objective, active slice, and stopping condition visible in `ticket.md`.
   - Break work into small vertical slices that can be verified independently.
3. Ground decisions in environment feedback.
   - Do not trust assumptions when test, runtime, database, or queue feedback is available.
   - For coding work, treat failing tests and command output as the primary feedback loop.
4. Design narrow, well-documented tools.
   - Keep interfaces obvious, constrained, and hard to misuse.
   - Prefer formats that are easy for humans and machines to inspect and diff.
5. Add guardrails before high-risk actions.
   - Require explicit review for destructive or irreversible steps.
   - Define failure thresholds and stop conditions instead of allowing open-ended loops.
6. Keep humans in the loop where stakes are high.
   - Escalate when execution is blocked, ambiguous, or risky.
   - Preserve traceability so a reviewer can understand what happened and why.
7. Evaluate continuously.
   - Prototype with the most reliable path first.
   - Measure behavior with targeted tests and only add complexity when it improves outcomes.

## Repo-specific delivery flow

1. Create a new ticket file in `tickets/` for the next concrete action.
2. Write or update tests first for the smallest useful slice.
3. Implement the minimum code to pass those tests.
4. Re-run targeted verification for the slice.
5. Refactor only after behavior is protected by tests.
6. Repeat slice-by-slice in this order:
   - root workspace and local infra,
   - shared events/outbox/idempotency primitives,
   - order/inventory/payment saga core,
   - remaining services,
   - frontend and integration wiring.

## Research basis

- OpenAI, "A practical guide to building agents"
- Anthropic, "Building effective agents"
- AWS Prescriptive Guidance, "Transactional outbox pattern"
