# Delivery Plan, QA Strategy and AI Development Workflow

**Version:** 1.0

## 1. Delivery strategy

Build the smallest complete learning loop before broadening scope. Do not build every screen, every lesson and payment integration simultaneously.

## 2. Phases

### Phase 0 — Product and academic validation
- Confirm unresolved decisions.
- Review CEFR mapping.
- Produce one pilot unit per level.
- Validate lesson template and exercise types.
- Define content schema and quality rubric.

**Exit gate:** Academic reviewer approves pilot samples and content schema.

### Phase 1 — Project foundation
- Create GitHub repository.
- Configure React, TypeScript, Vite and linting.
- Configure test runner and CI.
- Create design tokens and route structure.
- Establish environments and secrets handling.

**Exit gate:** CI runs lint, typecheck and tests on pull requests.

### Phase 2 — Identity and data foundation
- Supabase project and migrations.
- Auth and profiles.
- RLS policies and tests.
- Seed curriculum catalogue.
- Admin roles.

**Exit gate:** A learner can sign in and cannot access another learner's records or admin content.

### Phase 3 — Content delivery
- Level/unit/lesson catalogue.
- Versioned lesson content.
- Lesson player.
- Content validation.
- Admin draft/review/publish workflow.

**Exit gate:** One published lesson renders from structured content on mobile and desktop.

### Phase 4 — Exercise engine
- Multiple choice.
- Fill in the blank.
- Matching.
- Ordering.
- Reading/listening comprehension.
- Feedback and attempt persistence.

**Exit gate:** Exercises are keyboard accessible, validated and persisted.

### Phase 5 — Progress and assessments
- Lesson completion.
- Unlock rules.
- Unit assessments.
- Attempt history.
- Dashboard.

**Exit gate:** Progress survives logout/login and rules are covered by tests.

### Phase 6 — Smart Review
- Review item model.
- Scheduling rules.
- Due queue.
- Review result update.

**Exit gate:** Due dates are deterministic and testable.

### Phase 7 — Content production
- Expand A1/A2/B1 in parallel.
- Academic and language review.
- Audio production and rights register.
- Content QA and publication.

**Exit gate:** Each released unit passes the academic publication checklist.

### Phase 8 — Subscription and commercial validation
- Model unit economics.
- Select provider and supported markets.
- Implement checkout, webhooks and entitlements.
- Test failed payment, cancellation, refunds and expiry.

**Exit gate:** Payment state and access entitlements reconcile correctly.

### Phase 9 — Launch readiness
- Security review.
- Accessibility audit.
- Performance testing.
- Backup/restore test.
- Support and incident procedures.
- Terms, privacy and cancellation information.

**Exit gate:** All critical issues resolved and launch owner signs off.

## 3. Recommended first vertical slice

Implement:
- one A1 learner account;
- one published A1 unit;
- one lesson with objectives, explanation, examples and exercises;
- at least three exercise types;
- immediate feedback;
- lesson completion;
- progress persistence;
- one review item due later;
- one admin publishing path.

Only after this slice is stable should the team generalize and scale.

## 4. QA strategy

### Automated
- TypeScript typecheck.
- Lint and formatting.
- Unit tests for answer normalization and scoring.
- Unit tests for unlock and review scheduling.
- Integration tests for database operations.
- RLS tests with learner/editor/admin identities.
- End-to-end tests for sign-up → lesson → exercise → progress.
- Content schema validation in CI.

### Manual
- Mobile and desktop layout.
- Slow network and audio playback.
- Keyboard-only journey.
- Screen-reader spot checks.
- Error and empty states.
- Browser compatibility.
- Payment lifecycle in sandbox.
- Backup restoration.

## 5. AI-agent team model

Suggested roles:
- **Orchestrator/Product agent:** breaks work into tasks, checks scope and integrates results.
- **Academic agent:** drafts and audits curriculum/content; cannot self-approve its own work.
- **Frontend agent:** UI components and learner journeys.
- **Backend agent:** schema, RLS, server logic and migrations.
- **QA agent:** tests, edge cases, accessibility and regression review.
- **Security reviewer:** checks authorization, secrets and data exposure.

One agent may perform multiple roles in early development, but responsibilities and review gates should remain explicit.

## 6. Instructions for coding agents

Every task must specify:
- objective;
- files or modules in scope;
- acceptance criteria;
- constraints;
- tests required;
- expected output/report.

Agents must:
- inspect existing code before editing;
- read relevant documentation;
- avoid broad refactors unrelated to the task;
- not add dependencies without explaining why and requesting approval;
- create migrations for DB changes;
- never weaken RLS to make a test pass;
- never expose secrets;
- update docs when contracts change;
- report exact files changed and commands/tests run;
- flag uncertainty rather than inventing requirements.

## 7. Git workflow

- `main` is protected.
- Work in short-lived feature branches.
- Pull requests require typecheck, lint and tests.
- Database migrations are reviewed.
- Do not force-push shared branches.
- Use descriptive commits.
- Tag releases and preserve deployment notes.

## 8. Definition of done

A feature is done only when:
- acceptance criteria are met;
- code is typed and linted;
- tests pass;
- permissions are tested;
- responsive and accessibility requirements are considered;
- errors/loading/empty states exist;
- documentation is updated;
- known limitations are recorded;
- reviewer approves the change.
