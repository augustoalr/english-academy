# Exercise Engine Specification

**Version:** 1.0

## 1. Purpose

Provide reusable exercise rendering, answer validation, feedback and attempt recording independent of any single lesson. Exercise definitions are content data, not hard-coded UI components.

## 2. Common exercise contract

Each exercise should include:
- stable `exercise_id`;
- `type`;
- `prompt`;
- optional `instruction_es`;
- `stimulus` (text/audio/image where relevant);
- `options` where relevant;
- `answer_spec` stored securely;
- `feedback_correct`;
- `feedback_incorrect`;
- `explanation_es`;
- `example_en` and optional translation;
- `skill_tags`, `grammar_tags`, `vocabulary_tags`;
- `difficulty`;
- `points`;
- `content_version`.

Learner-facing responses must not contain confidential answer keys for high-stakes assessments.

## 3. Supported exercise types

### Multiple choice
- One or more correct choices, explicitly configured.
- Distractors should reflect plausible misconceptions, not arbitrary nonsense.
- Feedback explains the tested distinction.

### Fill in the blank
- Support exact answers and curated accepted variants.
- Normalize whitespace and Unicode consistently.
- Case-insensitive matching may be used where case is not the learning objective.
- Punctuation normalization must not erase meaningful distinctions.
- Avoid accepting broad fuzzy matches that allow incorrect grammar.

### Matching
- One-to-one or one-to-many relationships explicitly declared.
- Randomize presentation without changing pair identity.
- Ensure there is no accidental ambiguity.

### Word ordering
- Store token sequence and accepted alternative sequences if valid.
- Preserve punctuation attachment and contractions.
- Avoid ambiguous tasks with multiple natural orders unless all are accepted.

### Translation
- Use a curated list of accepted translations or a rubric.
- Never imply that one literal translation is the only valid English expression.
- For free translation, use guided self-review unless a human/qualified evaluator is available.

### True/False
- Statements must be unambiguous and answerable from supplied material.
- Avoid testing outside knowledge.

### Listening comprehension
- Audio asset and transcript are version-linked.
- Questions assess gist, detail, sequence, speaker intention or specific language.
- Transcript visibility is configurable by pedagogical stage.

### Reading comprehension
- Questions must be answerable from the text.
- Record evidence span or explanation.
- Include gist and detail tasks; inference only when level-appropriate.

### Sentence building
- Provide target meaning, constraints or prompt.
- Accept validated alternatives where practical.
- Feedback should identify word order, tense or agreement issue.

### Guided writing
- Provide task, target length, required content and simple rubric.
- Do not pretend to automatically grade open writing in MVP.
- Offer self-assessment checklist and a model response after submission.

## 4. Answer normalization

Normalization should be conservative and documented:
1. Unicode normalization (NFC).
2. Trim leading/trailing whitespace.
3. Collapse repeated internal whitespace where safe.
4. Apply case-folding only when case is not being assessed.
5. Normalize typographic apostrophes only if accepted by the exercise.
6. Normalize terminal punctuation only if punctuation is not the target.

Do not strip accents, apostrophes, word boundaries or grammatical markers indiscriminately.

## 5. Feedback contract

A useful response may contain:
- outcome: correct / partially correct / incorrect;
- correct answer or accepted example;
- explanation in Spanish;
- why common distractors fail;
- one additional English example;
- related grammar/vocabulary tags;
- optional link to review material.

Feedback should be specific to the learner's error. Avoid generic “try again” messages as the only explanation.

## 6. Scoring

- Objective exercises: deterministic server- or schema-defined scoring.
- Partial credit: only where explicitly configured.
- Open writing: unscored or self-assessed in MVP.
- Do not use hidden heuristic scoring without transparent validation.
- Store raw response, normalized response, score, feedback version and content version.

## 7. Security

- Separate learner-visible prompt/stimulus from answer key.
- For ordinary practice, server-side validation is preferred where practical; if client validation is used for low-stakes exercises, understand that answers can be inspected and do not treat the result as secure assessment evidence.
- Unit/level assessment answer keys must never be bundled in public content payloads.
- Rate-limit assessment submissions and validate ownership server-side.

## 8. Accessibility and UX

- Keyboard-operable controls.
- Visible focus.
- Screen-reader labels.
- Do not rely on colour alone to indicate correctness.
- Provide text equivalents for audio-dependent instructions where pedagogically appropriate.
- Avoid time limits by default; if used, provide accommodations and clear rationale.
