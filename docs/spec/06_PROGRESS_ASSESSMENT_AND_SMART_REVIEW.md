# Progress, Assessment and Smart Review

**Version:** 1.0

## 1. Progress model

Track progress at multiple levels:
- programme;
- level;
- unit;
- lesson;
- exercise attempt;
- vocabulary item;
- assessment attempt;
- review item.

Separate **activity completion** from **demonstrated mastery**. Completing a lesson does not mean every target is mastered.

## 2. Suggested unlock rules

- First available lesson in the selected starting level is unlocked.
- Lessons unlock sequentially after the previous lesson is completed.
- A unit assessment unlocks after its required lessons are complete.
- Next unit unlocks after unit assessment pass threshold is met.
- Completed lessons remain accessible for revision.
- Errors do not erase progress.
- Assessments can be repeated; preserve attempt history.
- Admin override must be auditable.

Initial proposed unit threshold: 80%. Initial proposed level threshold: 70%. Both are configurable product hypotheses, not CEFR standards.

## 3. Lesson completion

A lesson can be marked complete when:
- required sections have been viewed or completed according to the lesson design;
- required practice items are submitted;
- the learner reaches the completion checkpoint.

Avoid treating passive page scrolling as proof of learning. Completion logic should be explicit per lesson.

## 4. Assessment design

Unit assessments should sample the unit outcomes. Level assessments should sample cumulative outcomes across the level, not merely the final units.

For each assessment define:
- blueprint and outcome weighting;
- number and type of items;
- difficulty distribution;
- time policy, if any;
- scoring and partial-credit rules;
- pass threshold;
- retake policy;
- secure answer-key handling;
- accessibility accommodations;
- version and review history.

Productive skills need evidence beyond multiple choice. In MVP, use structured prompts, model answers and self-assessment; do not claim validated productive-skill grading.

## 5. Smart Review — deterministic MVP

The review system is rule-based, not AI-powered.

Inputs:
- correctness;
- number of attempts;
- last reviewed timestamp;
- consecutive successful recalls;
- item difficulty;
- historical error frequency.

Illustrative starting schedule:
- incorrect answer → due in next session or within 1 day;
- correct after recent error → 1 day;
- two successful recalls → 3 days;
- repeated successful recall → 7 days;
- stable mastery → 14–30 days, with periodic recycling.

These intervals are starting hypotheses. Tune through pilot data; do not describe them as scientifically validated.

## 6. Review item model

A review item may reference:
- vocabulary item;
- grammar concept;
- functional phrase;
- exercise template;
- lesson objective.

Store:
- `user_id`;
- `review_item_id`;
- `last_result`;
- `consecutive_successes`;
- `due_at`;
- `interval_days`;
- `ease_or_priority` if later needed;
- `last_attempt_id`.

## 7. Dashboard requirements

Show:
- current level and unit;
- next recommended lesson;
- completed lessons/units;
- due review count;
- recent assessment results;
- progress explanation that distinguishes completed content from mastery.

Avoid misleading percentage bars that imply CEFR proficiency from lesson completion alone.

## 8. Analytics

Track only what is necessary:
- lesson started/completed;
- exercise attempted/correct;
- assessment submitted;
- review due/completed;
- subscription entitlement state;
- technical errors.

Use pseudonymous user identifiers in analytics where possible. Define retention and deletion rules.
