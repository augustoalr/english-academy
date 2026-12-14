# Lesson and Content Specification

**Version:** 1.0

## 1. Canonical lesson structure

A lesson is a versioned learning object composed of ordered sections. Suggested section types:

1. `objectives`
2. `context`
3. `vocabulary`
4. `explanation`
5. `examples`
6. `dialogue`
7. `reading`
8. `listening`
9. `practice`
10. `production`
11. `lesson_review`

A lesson may omit or combine sections when pedagogically justified, but must have objectives, input/model, practice and evidence of application.

## 2. Lesson metadata

Required:
- `id` — stable identifier, e.g. `A1-U01-L01`.
- `level_id`, `unit_id`.
- `title_es`, `title_en` (where useful).
- `summary_es`.
- `learning_objectives[]`.
- `prerequisites[]`.
- `estimated_minutes` — editorial estimate, not a promise.
- `skill_tags[]`.
- `grammar_tags[]`, `vocabulary_tags[]`.
- `content_version`.
- `status`: draft, in_review, approved, published, retired.
- `author`, `reviewer`, timestamps.

## 3. Content writing standards

- Spanish explanations should use clear, neutral international Spanish.
- English examples must be natural and grammatically correct.
- Avoid region-specific idioms unless explicitly taught and labelled.
- Explain form, meaning and use; do not provide a grammar rule without context.
- Include affirmative, negative and question forms when relevant.
- Distinguish common learner errors.
- Use realistic names and varied contexts without stereotyping.
- Do not rely on unexplained cultural knowledge.
- Keep instructions concise and level-appropriate.
- Mark UK/US variants when relevant; adopt one default house style and document it.

## 4. Vocabulary record

Recommended fields:
- `lemma`
- `part_of_speech`
- `meaning_es`
- `example_en`
- `example_translation_es`
- `level`
- `unit_id`
- `topic_tags[]`
- `register`
- `uk_form`, `us_form` (nullable)
- `audio_asset_id` (nullable)
- `introduced_at`
- `review_priority`

Do not teach a translation as the only possible meaning where context changes meaning. Include collocations and chunks, not just isolated words.

## 5. Audio and transcript requirements

- Store audio as a media asset with stable ID and version.
- Keep transcript, speaker metadata, accent variety, approximate speech rate and level rationale.
- Transcript must match the audio exactly except for documented non-verbal events.
- Provide controls for play, pause, replay and transcript reveal where pedagogically appropriate.
- Do not autoplay audio.
- Do not claim speech recognition or pronunciation scoring.
- Use properly licensed, commissioned or original audio. Maintain rights/consent records.
- Audio should be compressed appropriately and tested on mobile networks.

## 6. Reading requirements

Each reading must include:
- title and source/author or explicit `original_content` marker;
- target level and rationale;
- word count;
- new vocabulary count;
- comprehension objectives;
- answer key and evidence location;
- rights/license status.

Avoid excessive unknown vocabulary. A reading task should assess comprehension, not obscure background knowledge.

## 7. Content authoring and publication workflow

`draft → automated_validation → academic_review → language_review → approved → published → retired`

Publishing creates an immutable version. A correction creates a new version. Existing learner attempts should retain the version they used for audit and reproducibility.

## 8. Example content object (illustrative only)

```json
{
  "id": "A1-U01-L01",
  "level_id": "A1",
  "unit_id": "A1-U01",
  "title_es": "Saludos y presentaciones",
  "summary_es": "Aprende a saludar y decir tu nombre.",
  "learning_objectives": [
    "Greet someone using an appropriate basic expression.",
    "Introduce yourself using a simple sentence with be."
  ],
  "prerequisites": [],
  "sections": [
    {
      "type": "explanation",
      "title_es": "Presentarte",
      "body_es": "En inglés puedes decir: My name is Ana. También puedes usar I'm Ana."
    },
    {
      "type": "examples",
      "items": [
        {"en": "Hello, I'm Ana.", "es": "Hola, soy Ana."}
      ]
    }
  ],
  "status": "draft",
  "content_version": 1
}
```

This object is a format example, not approved lesson content. Define and validate a formal JSON Schema or equivalent TypeScript schema before implementation.

## 9. Content validation rules

Automated checks should flag:
- missing objectives or required metadata;
- duplicate IDs;
- invalid references;
- missing answer keys;
- answer keys exposed in learner-facing content;
- missing audio/transcript pairing;
- unsupported exercise type;
- broken asset references;
- unlicensed media;
- lesson prerequisites that create cycles;
- unit order gaps;
- content marked published without required reviews.
