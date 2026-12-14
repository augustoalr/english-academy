# Design System and UX Specification

**Version:** 1.0 | **Status:** Visual direction; tokens require design validation

## 1. Design direction

A modern premium academic platform: calm, confident, editorial and clear. Avoid childish mascots, excessive badges, confetti, hearts, noisy gradients and aggressive streak mechanics.

## 2. Provisional palette

| Token | Value | Intended use |
|---|---|---|
| Deep Navy | `#172B4D` | Primary text, navigation, strong surfaces |
| Soft White | `#F7F8FA` | Main background |
| Academic Blue | `#3977D5` | Primary actions and links |
| Learning Green | `#259A76` | Success states only |
| Warm Amber | `#E7A64B` | Caution/highlight sparingly |
| White | `#FFFFFF` | Cards and content surfaces |
| Neutral Gray | `#667085` | Secondary text |

Validate contrast ratios before finalizing. Never rely on colour alone to communicate status.

## 3. Typography

Use a highly legible sans-serif family with clear distinction between headings, body, labels and language examples. Define:
- display/heading scale;
- body scale;
- caption scale;
- line height;
- font weights;
- maximum reading width.

Use consistent typographic treatment to distinguish English target-language examples from Spanish explanations without making the interface visually busy.

## 4. Core information architecture

- Public landing page.
- Sign in / create account.
- Learner dashboard.
- Programme/level overview.
- Unit overview.
- Lesson player.
- Review centre.
- Assessments/results.
- Profile and subscription.
- Admin content workspace.

## 5. Dashboard

Prioritize:
1. Continue learning / next lesson.
2. Current level and unit.
3. Due review.
4. Recent progress.
5. Browse completed content.

Do not use a single percentage to imply language proficiency. Label completion metrics precisely.

## 6. Lesson player

Suggested layout:
- lesson title and objective;
- progress within lesson;
- section content;
- English examples with optional Spanish support;
- exercise interaction;
- clear feedback;
- previous/next navigation;
- save/resume state.

On desktop, use a readable content column with optional section navigation. On mobile, use a single-column flow and persistent, unobtrusive progress cues.

## 7. Exercise interaction patterns

- Multiple choice: large selectable rows, keyboard support.
- Gap fill: clear text input with explicit submit action.
- Matching: provide an accessible alternative to drag-and-drop.
- Word order: support keyboard reordering or selection-based ordering.
- Listening: visible playback controls and transcript policy.
- Writing: show task, length guidance and rubric; avoid false automated grading.

## 8. Feedback states

Use explicit text labels:
- Correct.
- Not quite.
- Review this point.

Show explanation and example. Do not rely on red/green alone. Allow learners to continue without shame-based copy.

## 9. Responsive and accessibility requirements

- Mobile-first layout.
- Touch targets sized for comfortable interaction.
- No horizontal scrolling for core learning tasks.
- Keyboard navigation.
- Screen-reader semantics.
- Reduced motion.
- Captions/transcripts.
- Zoom/reflow testing.

## 10. Design deliverables before implementation

- Figma or equivalent wireframes for dashboard, catalogue, lesson, exercise, review and admin.
- Design tokens.
- Component inventory.
- Responsive breakpoints.
- Accessibility annotations.
- Empty, loading, error, success and locked states.
