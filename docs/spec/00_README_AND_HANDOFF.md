# English Academy — Documentation & AI Handoff Pack

**Version:** 1.0  
**Status:** Initial product and implementation baseline  
**Audience:** Product owner, academic designer, software engineers, AI coding agents

## 1. What we are building

An international online English-learning academy with a structured, sequential curriculum for **A1, A2 and B1**, using Spanish to explain concepts and English as the language being learned. The product is self-guided: it does not depend on live teachers and should not require paid AI or speech-recognition services for its core learning loop.

The product must feel like a serious, modern, premium academy—not a children's game, not a superficial vocabulary app, and not a Duolingo clone.

The initial commercial target is an exceptionally affordable subscription, with **USD 1/month as an aspiration, not a validated sustainable price**. Do not hard-code this price or assume unit economics work until payment fees, taxes, hosting, support, refunds, churn and regional payment methods have been modelled.

## 2. Confirmed product decisions

- International brand. Do not use Venezuela, Venezuelan flags, regional slang or country-specific branding as the identity.
- Broad audience: adults and younger learners. This does **not** mean one identical UX or unrestricted access for minors; child safety, privacy and age-appropriate experience require explicit product decisions before public launch.
- All learning content is behind a subscription in the intended commercial model.
- Explanations are in Spanish; learning examples, readings, dialogues and target-language practice are in English.
- Guided, sequential progression, with completed content and revision available again.
- Balanced methodology: explicit explanation, examples, controlled practice and meaningful application.
- Develop A1, A2 and B1 content in parallel, while releasing only after each level meets its quality gate.
- No live teachers.
- No dependency on paid speech recognition for the MVP. Pronunciation can initially use listen-and-repeat, phoneme/word audio, stress marking and self-assessment; do not claim automated pronunciation scoring.
- Do not claim official certification or CEFR accreditation. Certificates, if offered, are internal completion certificates unless an external accreditation is secured.

## 3. Initial scope

| Area | Initial target |
|---|---|
| Levels | A1, A2, B1 |
| Units | 12 per level (36 total) |
| Core lessons | 5 per unit (180 total) |
| Learning flow | Understand → Observe → Practice → Apply |
| Exercise types | Multiple choice, gap fill, matching, ordering, translation, T/F, listening, reading, sentence building, guided writing |
| Progress | Sequential unlocks, review access, attempts and completion history |
| Revision | Rule-based spaced review |
| Platform | Responsive web application |
| Administration | Internal content-management workflow |
| Payments | Integrate after learning experience and content are validated |

**Important:** 36 units and 180 lessons are a content architecture, not proof that the platform delivers the total guided-learning hours or performance expected at CEFR A1–B1. The curriculum must be validated against CEFR descriptors and measurable receptive/productive outcomes.

## 4. Documentation index

1. `01_PRODUCT_VISION_AND_PRD.md` — product vision, users, scope, requirements and success measures.
2. `02_ACADEMIC_FRAMEWORK_AND_CEFR.md` — teaching principles, CEFR alignment, assessment and quality standards.
3. `03_DETAILED_CURRICULUM_A1_B1.md` — the complete initial 36-unit curriculum map.
4. `04_LESSON_AND_CONTENT_SPECIFICATION.md` — lesson template, content schema, media and editorial workflow.
5. `05_EXERCISE_ENGINE_SPECIFICATION.md` — exercise formats, answer validation and feedback.
6. `06_PROGRESS_ASSESSMENT_AND_SMART_REVIEW.md` — unlock rules, progress, tests and revision scheduling.
7. `07_TECHNICAL_ARCHITECTURE_AND_DATA_MODEL.md` — proposed stack, architecture, entities and API boundaries.
8. `08_SECURITY_PRIVACY_AND_ACCESSIBILITY.md` — security, minors, privacy, accessibility and operational safeguards.
9. `09_DESIGN_SYSTEM_AND_UX.md` — visual direction, navigation and interface principles.
10. `10_DELIVERY_PLAN_QA_AND_AI_WORKFLOW.md` — implementation sequence, tests, AI-agent rules and definition of done.
11. `11_DECISIONS_AND_OPEN_QUESTIONS.md` — assumptions and decisions still required.

## 5. Instructions to the next AI

Treat this documentation as the product baseline, not as permission to invent missing decisions.

Before coding:
1. Read all files in numerical order.
2. Identify contradictions, unresolved decisions and implementation risks.
3. Propose a short implementation plan and wait for approval before broad architectural changes.
4. Build a thin vertical slice first: authentication, one published unit, one lesson, a few exercise types, progress persistence and review.
5. Keep academic content separate from application code and store it in a versionable structured format.
6. Do not fabricate CEFR claims, learning outcomes, answer keys, audio transcripts or assessments.
7. Do not expose answer keys or privileged assessment logic in client payloads.
8. Do not add AI APIs, speech recognition, paid media services, microservices, Kubernetes or unnecessary dependencies without explicit approval.
9. Every database change must be a migration. Every authorization-sensitive table must have tested access policies.
10. Report files changed, commands run, tests passed/failed, assumptions and known limitations. Never say a task is complete if it was not tested.

## 6. Working principles

- Correctness and learning value before gamification.
- Mobile-first responsive design, without sacrificing desktop usability.
- No dark patterns, misleading progress indicators or fake AI feedback.
- Keep the first release operationally simple.
- Use analytics only where they support product improvement and are privacy-conscious.
- Content must be reviewed by a qualified English-language educator before it is represented as a complete CEFR level.
