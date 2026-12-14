# Product Vision and Product Requirements Document

**Version:** 1.0 | **Status:** Baseline for MVP planning

## 1. Product vision

Build an affordable, structured online English academy that helps Spanish-speaking learners progress from beginner to independent intermediate use through a coherent sequence of lessons, practice, listening, reading, guided writing and assessments.

The experience should combine the clarity of a well-designed coursebook, the feedback loop of interactive practice and the convenience of a modern web platform.

## 2. Problem statement

Many low-cost language products optimize for short engagement loops, isolated vocabulary or game mechanics. Learners who want a coherent course need:
- a transparent syllabus and learning objectives;
- grammar and vocabulary explained in their strongest language;
- repeated practice in context;
- listening and reading that progress in difficulty;
- meaningful evidence of progress;
- revision that targets weak areas.

## 3. Primary audience

Spanish-speaking learners at A1, A2 or B1 who want a self-paced, affordable course. The first product language is Spanish, but the brand and technical architecture must remain internationalizable.

Potential learner segments:
- adults studying for personal development;
- students supplementing formal education;
- workers improving everyday and workplace English;
- younger learners, subject to age-appropriate design and safeguarding.

Do not assume all segments have identical needs. Validate segment priorities with research.

## 4. Value proposition

A complete, guided English-learning pathway with clear explanations in Spanish, substantial practice and measurable progression—at a price intended to be accessible.

## 5. Product principles

1. **Structured progression:** lessons have prerequisites and a deliberate sequence.
2. **Comprehensible input:** examples, audio and reading are understandable at the learner's current level.
3. **Retrieval and practice:** learners actively recall and produce language.
4. **Useful feedback:** explain why an answer is correct, not merely whether it is correct.
5. **Revisitable learning:** completed content remains available for revision.
6. **Honest capability:** no fake pronunciation scoring, AI assessment or certification claims.
7. **Accessible design:** keyboard, screen-reader, contrast and responsive considerations are built in.
8. **Low operating cost:** avoid expensive third-party dependencies until validated.

## 6. MVP scope

### In scope
- Responsive web app.
- Account registration, login, logout and password recovery.
- Learner profile and level placement/onboarding.
- A1, A2 and B1 programme structure.
- Units, lessons and lesson sections.
- Content rendering from structured content records.
- Initial exercise engine: multiple choice, fill-in-the-blank, matching, word ordering, true/false, translation with accepted variants, listening comprehension and reading comprehension.
- Immediate explanatory feedback for objective exercises.
- Lesson completion and persistent progress.
- Unit assessments and level assessments.
- Rule-based Smart Review.
- Basic learner dashboard.
- Admin-only content publishing and versioning workflow.
- Subscription entitlement model, initially test-mode or feature-flagged until commercial terms are approved.

### Out of scope for first MVP
- Live classes or teacher marketplace.
- Social network, chat or public leaderboards.
- AI tutor or generative answer evaluation.
- Automated speech recognition or pronunciation scoring.
- Native iOS/Android apps.
- Official CEFR certification or externally accredited exams.
- Complex adaptive learning models.
- Offline-first synchronization.
- Corporate/teacher management portal.

## 7. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | A learner can create and securely access an account. | Must |
| FR-002 | A learner can view available levels, units and lesson objectives. | Must |
| FR-003 | The platform enforces sequential unlock rules while allowing revision of completed content. | Must |
| FR-004 | A lesson displays structured sections in a consistent order. | Must |
| FR-005 | Objective exercises validate answers and provide explanatory feedback. | Must |
| FR-006 | Exercise attempts are saved with timestamps and outcomes. | Must |
| FR-007 | Lesson and unit progress persists across sessions and devices. | Must |
| FR-008 | Learners can repeat lessons and assessments. | Must |
| FR-009 | Smart Review schedules revision items using deterministic rules. | Should |
| FR-010 | Admins can draft, review, publish and retire content. | Must |
| FR-011 | Published content is immutable by version; edits create a new version. | Must |
| FR-012 | Subscription entitlements can grant or revoke access. | Must before paid launch |
| FR-013 | The app is usable on mobile, tablet and desktop. | Must |
| FR-014 | Admin and learner permissions are enforced server-side. | Must |

## 8. Non-functional requirements

- Security: server-side authorization and least privilege.
- Reliability: progress writes should be idempotent where possible.
- Performance: initial route and lesson content should load quickly on ordinary mobile connections; establish measurable budgets during implementation.
- Accessibility: target WCAG 2.2 AA as an engineering objective, subject to audit.
- Maintainability: strict TypeScript, migrations, documented contracts and automated tests.
- Observability: error logging and basic operational metrics without collecting unnecessary personal data.
- Portability: content must be exportable and not trapped in proprietary page-builder formats.
- Localization: UI strings separated from content; initial UI language Spanish.

## 9. Core user journeys

### First-time learner
1. Visits landing page.
2. Understands what A1–B1 includes and what the subscription provides.
3. Creates an account.
4. Completes a short onboarding/placement flow or chooses a starting level with a clear warning that placement is provisional.
5. Opens dashboard.
6. Starts the next available lesson.

### Returning learner
1. Logs in.
2. Sees current level, unit and next lesson.
3. Sees due review items.
4. Continues the course.
5. Reviews feedback and progress.

### Learner revising
1. Opens completed unit or Smart Review.
2. Repeats selected exercises.
3. Receives feedback.
4. Review schedule updates based on performance.

### Content administrator
1. Creates or imports a draft lesson.
2. Completes required fields and answer keys.
3. Runs validation.
4. Sends content for academic review.
5. Publishes an immutable version.
6. Monitors reported content issues and retires/replaces defective versions.

## 10. Success measures

Do not optimize solely for daily streaks. Track:
- onboarding completion;
- lesson start-to-completion rate;
- exercise accuracy by skill and objective;
- unit assessment outcomes;
- return to due review;
- learner retention by cohort;
- course progression and drop-off;
- content error reports;
- support burden;
- subscription conversion, churn and refund rate;
- contribution margin per active subscriber.

Define event names, retention windows and privacy controls before analytics implementation.

## 11. Commercial constraint

USD 1/month is a target hypothesis. Validate:
- payment processor fixed and percentage fees;
- taxes/VAT and local compliance;
- chargebacks, refunds and fraud;
- hosting, database, storage, bandwidth and audio delivery;
- support and content production costs;
- currency conversion and regional payment availability;
- annual/trimestral payment options and minimum charge amounts.

Do not make a launch commitment based on gross subscription price alone.
