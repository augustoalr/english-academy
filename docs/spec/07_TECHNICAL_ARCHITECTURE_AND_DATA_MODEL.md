# Technical Architecture and Data Model

**Version:** 1.0 | **Status:** Proposed baseline; validate before implementation

## 1. Proposed stack

- Frontend: React + TypeScript + Vite.
- Styling: Tailwind CSS with a documented design-token layer.
- Backend platform: Supabase (PostgreSQL, Auth, Row Level Security, Storage where suitable).
- Hosting: Cloudflare Pages for frontend.
- Source control: GitHub.
- Data fetching/cache: TanStack Query only where it provides clear value.
- Optional server logic: Supabase Edge Functions or Cloudflare Workers, chosen per use case.
- Media: object storage/CDN selected after estimating audio/image bandwidth and costs.

Official documentation:
- React: https://react.dev/
- TypeScript: https://www.typescriptlang.org/docs/
- Vite: https://vite.dev/guide/
- Tailwind CSS: https://tailwindcss.com/docs
- Supabase: https://supabase.com/docs
- Cloudflare Pages: https://developers.cloudflare.com/pages/
- GitHub: https://docs.github.com/

## 2. Architecture principles

- Start as a modular monolith, not microservices.
- Keep content data separate from UI components.
- Use migrations for all schema changes.
- Enforce authorization in the database/server, not only in the UI.
- Use immutable published content versions.
- Keep assessment answer keys server-side.
- Avoid Redux unless real shared-state complexity appears.
- Avoid AI APIs and speech recognition in the MVP.
- Add background jobs only when a real asynchronous requirement exists.

## 3. Logical modules

1. Identity and profiles.
2. Programme/curriculum catalogue.
3. Content delivery.
4. Exercise rendering and validation.
5. Progress and attempts.
6. Assessment.
7. Smart Review.
8. Subscription entitlements.
9. Admin/content publishing.
10. Analytics and audit.

## 4. Proposed data entities

| Entity | Purpose |
|---|---|
| `profiles` | User-facing profile linked to auth identity. |
| `roles` | Role definitions, e.g. learner, editor, reviewer, admin. |
| `user_roles` | User-role assignments with controlled administration. |
| `programs` | English programme metadata. |
| `levels` | A1, A2, B1 metadata and ordering. |
| `units` | Ordered curriculum units. |
| `lessons` | Stable lesson identity and current published version pointer. |
| `lesson_versions` | Immutable content versions and publication status. |
| `lesson_sections` | Ordered sections, if normalized separately from JSON content. |
| `exercises` | Exercise identity and metadata. |
| `exercise_versions` | Versioned prompt/stimulus/answer configuration. |
| `exercise_attempts` | Learner responses, score and feedback reference. |
| `lesson_progress` | Per-user lesson status and completion timestamp. |
| `unit_assessments` | Assessment definitions/blueprints. |
| `assessment_versions` | Immutable assessment versions. |
| `assessment_attempts` | Attempt history and score. |
| `vocabulary_items` | Canonical vocabulary records. |
| `user_vocabulary_progress` | Learner familiarity/review state. |
| `review_items` | Reviewable learning-object definitions. |
| `user_review_schedule` | Due date and recall history per learner. |
| `subscriptions` | Subscription lifecycle and provider references. |
| `entitlements` | Access grants and expiry state. |
| `media_assets` | Audio/image metadata, rights and storage key. |
| `content_reports` | Learner-reported content issues. |
| `audit_logs` | Sensitive administrative actions. |

## 5. Key relationship outline

- `programs 1—many levels`
- `levels 1—many units`
- `units 1—many lessons`
- `lessons 1—many lesson_versions`
- `lesson_versions 1—many sections/exercise references`
- `exercises 1—many exercise_versions`
- `auth.users 1—1 profiles`
- `profiles 1—many lesson_progress`
- `profiles 1—many exercise_attempts`
- `profiles 1—many assessment_attempts`
- `profiles 1—many user_review_schedule`
- `profiles 1—many subscriptions/entitlements`

Before migration, define all foreign keys, unique constraints, cascade rules, indexes, nullable fields and retention rules.

## 6. API and service boundaries

Prefer typed service functions and database access policies over a large custom API in the first release.

Potential server-side operations:
- `get_learning_catalogue()`
- `get_next_available_lesson(user_id)`
- `start_lesson_attempt(lesson_version_id)`
- `submit_exercise_attempt(exercise_version_id, response)`
- `complete_lesson(lesson_version_id)`
- `submit_assessment(assessment_version_id, responses)`
- `get_due_review_items(user_id)`
- `record_review_result(review_item_id, result)`
- `publish_content_version(content_version_id)`
- `get_user_entitlements(user_id)`

These are conceptual names, not finalized SQL or RPC contracts.

## 7. Security and RLS baseline

- Learners can read their own profile and progress.
- Learners cannot assign themselves roles.
- Learners cannot read admin-only drafts or answer-key tables.
- Learners cannot modify subscription entitlements.
- Admin functions require server-side role verification.
- Content publication requires explicit reviewer/admin authority.
- Assessment answer keys are isolated from public content queries.
- Storage buckets use private/public access policies intentionally.
- Service-role secrets never ship to the browser.
- Test RLS using multiple user identities and unauthorized access attempts.

## 8. Content representation decision

Use structured JSON (validated by JSON Schema or Zod) for lesson section payloads where flexible content blocks are useful. Use relational tables for entities requiring querying, permissions, reporting or user-specific state. Do not store the entire application as one opaque JSON document.

## 9. Environment and secrets

Maintain separate development, staging and production environments. Store secrets in provider-managed secret storage. Commit `.env.example` with variable names only, never credentials. Document database reset and seed procedures.

## 10. Cost control

Estimate:
- database compute and egress;
- audio storage and delivery;
- image storage and delivery;
- authentication/email costs;
- monitoring;
- payment processor fees;
- backup and recovery;
- support.

Do not choose a media provider based solely on free-tier marketing. Model expected active learners, average audio minutes and monthly egress.
