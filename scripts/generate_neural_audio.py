#!/usr/bin/env python3
"""
Generador reproducible del corpus de audios MP3 neurales (Kokoro-82M, Apache 2.0)
y del manifiesto estático `src/domain/neuralAudioManifest.ts` para English Academy.

Reglas de seguridad y arquitectura:
- Lee EXCLUSIVAMENTE campos públicos en inglés de los archivos de currículo piloto.
- Descarta explícitamente `server_only_answer_keys` en memoria al cargar cada JSON y
  nunca extrae claves de respuesta (`expected_answer`, `accepted_answers`,
  `correct_option_id`, `expected_pairs`, `expected_token_order`, `evidence_span`).
- Descarga los modelos ONNX en una carpeta de caché FUERA del repositorio
  (`%TEMP%/english_academy_kokoro_cache` o `KOKORO_CACHE_DIR`).
- Escribe los WAV intermedios en un directorio temporal del sistema (nunca en el repo)
  y genera únicamente archivos MP3 ligeros (mono, 24 kHz, 48 kbps) fuera del repositorio
  (por defecto `%TEMP%/english_academy_audio_out`, listos para subir a Cloudflare R2).

Uso típico (usando un virtualenv temporal fuera del repositorio):
    python scripts/generate_neural_audio.py
    python scripts/generate_neural_audio.py --only-new --skip-existing
    python scripts/generate_neural_audio.py --output-dir C:\temp\audio_out --skip-existing
    python scripts/generate_neural_audio.py --dry-run
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
CURRICULUM_DIR = REPO_ROOT / "docs" / "curriculum"
CURRICULUM_FILES = (
    "pilot_A1_U01.json",
    "pilot_A1_U02.json",
    "pilot_A1_U03.json",
    "pilot_A2_U01.json",
    "pilot_A2_U02.json",
    "pilot_A2_U03.json",
    "pilot_B1_U01.json",
    "pilot_B1_U02.json",
    "pilot_B1_U03.json",
)
DEFAULT_OUTPUT_AUDIO_DIR = (
    Path(tempfile.gettempdir()) / "english_academy_audio_out"
)
MANIFEST_TS_PATH = REPO_ROOT / "src" / "domain" / "neuralAudioManifest.ts"

MODEL_RELEASE_BASE_URL = (
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
)
MODEL_ONNX_FILENAME = "kokoro-v1.0.onnx"
MODEL_VOICES_FILENAME = "voices-v1.0.bin"

FNV1A_64_OFFSET_BASIS = 0xCBF29CE484222325
FNV1A_64_PRIME = 0x100000001B3
FNV1A_64_MASK = 0xFFFFFFFFFFFFFFFF

WHITESPACE_RE = re.compile(r"[ \t\n\r\f\v\u00A0]+")
SPEAKER_LINE_RE = re.compile(r"^([^:]{1,40}):\s+(.+)$")
PARAGRAPH_SPLIT_RE = re.compile(r"\r?\n\s*\r?\n")
LINE_SPLIT_RE = re.compile(r"\r?\n")
BLANK_RUN_RE = re.compile(r"_{2,}")
IPA_PAREN_RE = re.compile(r"\s*\(/[^)]+/\)")
SPANISH_EDITORIAL_PAREN_RE = re.compile(
    r"\s*\([^)]*(?:variante|propio|común|ambos|pasado|ambas|suele|educación|estándar|válidas|regiones|frecuente|contexto)[^)]*\)",
    re.IGNORECASE,
)

# Voces naturales Apache 2.0 de Kokoro-82M v1.0
VOICE_CONFIG_BY_KEY: dict[tuple[str, str], tuple[str, str]] = {
    ("en-US", "default"): ("af_heart", "en-us"),
    ("en-US", "alt"): ("am_michael", "en-us"),
    ("en-GB", "default"): ("bf_emma", "en-gb"),
    ("en-GB", "alt"): ("bm_george", "en-gb"),
}

# Vectores dorados idénticos a src/domain/speechAudio.test.ts
GOLDEN_CLIP_ID_VECTORS: tuple[tuple[str, str, str, str], ...] = (
    ("Good morning! My name is Elena.", "en-US", "default", "c93b494ec68accf4"),
    ("Good morning! My name is Elena.", "en-US", "alt", "fbbcd1ab12bd910e"),
    ("Good morning! My name is Elena.", "en-GB", "default", "cbff977d76164b45"),
    (
        "  Good\u00A0\n  morning!   My name is Elena.  ",
        "en-US",
        "default",
        "c93b494ec68accf4",
    ),
    (
        "Isabel still works in corporate logistics in Bogotá.",
        "en-US",
        "default",
        "287b866938bb160f",
    ),
    (
        "They spent two hours in a cozy café.",
        "en-US",
        "default",
        "97f32a2c2360f808",
    ),
    ("   \u00A0\t\n  ", "en-US", "default", ""),
)

# Reescrituras mínimas para notas descriptivas de pronunciación UK (solo para TTS,
# jamás altera el clipId que se calcula sobre el texto exacto mostrado en pantalla).
UK_DESCRIPTIVE_TTS_OVERRIDES: dict[str, str] = {
    "ate también suena /et/ en algunas regiones de UK": "ate",
    "been suele sonar /biːn/ o /bɪn/ en UK": "been",
    "learnt o learned (ambas válidas en UK)": "learnt, learned",
}


@dataclass(frozen=True)
class AudioClipSpec:
    clip_id: str
    accent: str
    voice_variant: str
    raw_text: str
    tts_text: str


def normalize_speech_clip_text(text: str) -> str:
    """Colapsa espacios ASCII y NBSP en un espacio simple y recorta extremos."""
    return WHITESPACE_RE.sub(" ", text).strip()


def compute_speech_audio_clip_id(
    text: str,
    accent: str = "en-US",
    voice_variant: str = "default",
) -> str:
    """Calcula FNV-1a 64-bit sobre UTF-8 de `${accent}|${voiceVariant}|${normalizedText}`."""
    normalized_text = normalize_speech_clip_text(text)
    if not normalized_text:
        return ""

    payload = f"{accent}|{voice_variant}|{normalized_text}".encode("utf-8")
    digest = FNV1A_64_OFFSET_BASIS
    for byte in payload:
        digest ^= byte
        digest = (digest * FNV1A_64_PRIME) & FNV1A_64_MASK

    return f"{digest:016x}"


def verify_golden_hash_vectors() -> None:
    """Verifica paridad 100 % exacta con `src/domain/speechAudio.ts` antes de continuar."""
    for text, accent, voice_variant, expected in GOLDEN_CLIP_ID_VECTORS:
        actual = compute_speech_audio_clip_id(text, accent, voice_variant)
        if actual != expected:
            raise RuntimeError(
                f"Paridad FNV-1a rota para ({text!r}, {accent!r}, {voice_variant!r}): "
                f"esperado {expected!r}, obtenido {actual!r}"
            )


def resolve_speaker_voice_variant(speaker_index: int) -> str:
    return "alt" if speaker_index % 2 == 1 else "default"


def prepare_tts_text(raw_text: str) -> str:
    """Prepara el texto para síntesis natural en Kokoro sin alterar jamás el clipId."""
    normalized = normalize_speech_clip_text(raw_text)
    if normalized in UK_DESCRIPTIVE_TTS_OVERRIDES:
        return UK_DESCRIPTIVE_TTS_OVERRIDES[normalized]

    spoken = normalized
    spoken = SPANISH_EDITORIAL_PAREN_RE.sub("", spoken)
    spoken = IPA_PAREN_RE.sub("", spoken)
    spoken = spoken.replace("[↗]", "").replace("[↘]", "")
    spoken = BLANK_RUN_RE.sub(", ... ", spoken)
    spoken = spoken.replace("—", ", ")
    spoken = spoken.replace("→", ", ")
    spoken = spoken.replace(" / ", ", ")
    spoken = spoken.replace("…", "...")
    spoken = spoken.replace("[year]", "year")
    spoken = re.sub(r"\s+,", ",", spoken)
    spoken = re.sub(r"(,\s*){2,}", ", ", spoken)
    spoken = normalize_speech_clip_text(spoken)
    return spoken if spoken else normalized


def _extract_exercise_public_texts(
    exercises: list[dict[str, Any]],
    add_clip: Any,
) -> None:
    for exercise in exercises:
        if not isinstance(exercise, dict):
            continue

        add_clip(exercise.get("stimulus"), "en-US", "default")
        exercise_type = exercise.get("type")

        if exercise_type == "true_false":
            add_clip(exercise.get("prompt"), "en-US", "default")
        elif exercise_type in ("multiple_choice", "reading_comprehension"):
            prompt_text = exercise.get("prompt")
            if (
                exercise_type == "multiple_choice"
                and isinstance(prompt_text, str)
                and "___" in prompt_text
            ):
                add_clip(prompt_text, "en-US", "default")
            for option in exercise.get("options", []):
                if isinstance(option, dict):
                    add_clip(option.get("text"), "en-US", "default")
        elif exercise_type == "matching":
            for item in exercise.get("left_items", []):
                if isinstance(item, dict):
                    add_clip(item.get("text"), "en-US", "default")
            for item in exercise.get("right_items", []):
                if isinstance(item, dict):
                    add_clip(item.get("text"), "en-US", "default")


def collect_public_curriculum_clips() -> dict[str, AudioClipSpec]:
    """Extrae todos los textos públicos en inglés de los 9 paquetes piloto."""
    clips_by_id: dict[str, AudioClipSpec] = {}

    def add_clip(
        raw_text: Any,
        accent: str = "en-US",
        voice_variant: str = "default",
    ) -> None:
        if not isinstance(raw_text, str):
            return
        normalized = normalize_speech_clip_text(raw_text)
        if not normalized:
            return
        clip_id = compute_speech_audio_clip_id(normalized, accent, voice_variant)
        if not clip_id:
            return
        existing = clips_by_id.get(clip_id)
        if existing is not None:
            if (
                existing.accent != accent
                or existing.voice_variant != voice_variant
                or existing.raw_text != normalized
            ):
                raise RuntimeError(
                    f"Colisión FNV-1a 64-bit detectada para {clip_id}: "
                    f"{existing.raw_text!r} vs {normalized!r}"
                )
            return
        clips_by_id[clip_id] = AudioClipSpec(
            clip_id=clip_id,
            accent=accent,
            voice_variant=voice_variant,
            raw_text=normalized,
            tts_text=prepare_tts_text(normalized),
        )

    for filename in CURRICULUM_FILES:
        file_path = CURRICULUM_DIR / filename
        if not file_path.is_file():
            raise FileNotFoundError(f"No se encontró el currículo piloto: {file_path}")

        data = json.loads(file_path.read_text(encoding="utf-8"))
        # Defensa en profundidad: jamás conservar ni inspeccionar claves de respuesta
        data.pop("server_only_answer_keys", None)

        unit = data.get("unit") or {}
        add_clip(unit.get("title_en"), "en-US", "default")

        for outcome in unit.get("learning_outcomes", []):
            if isinstance(outcome, dict):
                add_clip(outcome.get("statement_en"), "en-US", "default")

        for vocab in unit.get("unit_vocabulary_bank", []):
            if not isinstance(vocab, dict):
                continue
            add_clip(vocab.get("us_form"), "en-US", "default")
            if vocab.get("uk_form"):
                add_clip(vocab.get("uk_form"), "en-GB", "default")
            add_clip(vocab.get("example_en"), "en-US", "default")

        for lesson in data.get("lessons", []):
            if not isinstance(lesson, dict):
                continue
            add_clip(lesson.get("title_en"), "en-US", "default")

            for section in lesson.get("sections", []):
                if not isinstance(section, dict):
                    continue
                section_type = section.get("type")

                if section_type == "examples":
                    for item in section.get("items", []):
                        if isinstance(item, dict):
                            add_clip(item.get("en"), "en-US", "default")

                elif section_type == "dialogue":
                    speaker_order: dict[str, int] = {}
                    for turn in section.get("turns", []):
                        if not isinstance(turn, dict):
                            continue
                        speaker = normalize_speech_clip_text(
                            str(turn.get("speaker") or "")
                        )
                        if speaker not in speaker_order:
                            speaker_order[speaker] = len(speaker_order)
                        voice_variant = resolve_speaker_voice_variant(
                            speaker_order[speaker]
                        )
                        add_clip(turn.get("en"), "en-US", voice_variant)

                elif section_type == "reading":
                    add_clip(section.get("passage_title_en"), "en-US", "default")
                    passage = section.get("passage_en") or ""
                    if isinstance(passage, str):
                        for paragraph in PARAGRAPH_SPLIT_RE.split(passage):
                            add_clip(paragraph, "en-US", "default")
                    for entry in section.get("glossary_es", []):
                        if isinstance(entry, dict):
                            add_clip(
                                entry.get("en") or entry.get("term"),
                                "en-US",
                                "default",
                            )
                    for entry in section.get("glossary", []):
                        if isinstance(entry, dict):
                            add_clip(
                                entry.get("term") or entry.get("en"),
                                "en-US",
                                "default",
                            )

                elif section_type == "listening":
                    speaker_order = {}
                    transcript = section.get("transcript_en") or ""
                    if isinstance(transcript, str):
                        for raw_line in LINE_SPLIT_RE.split(transcript):
                            line = raw_line.strip()
                            if not line:
                                continue
                            match = SPEAKER_LINE_RE.match(line)
                            if match:
                                speaker = normalize_speech_clip_text(match.group(1))
                                spoken_line = match.group(2).strip()
                                if speaker not in speaker_order:
                                    speaker_order[speaker] = len(speaker_order)
                                voice_variant = resolve_speaker_voice_variant(
                                    speaker_order[speaker]
                                )
                                add_clip(spoken_line, "en-US", voice_variant)
                            else:
                                add_clip(line, "en-US", "default")

                elif section_type == "practice":
                    _extract_exercise_public_texts(
                        section.get("exercises", []),
                        add_clip,
                    )

                elif section_type == "production":
                    add_clip(section.get("model_response_en"), "en-US", "default")

        assessment = data.get("unit_assessment") or {}
        if isinstance(assessment, dict):
            reading_stimulus = assessment.get("reading_stimulus") or {}
            if isinstance(reading_stimulus, dict):
                add_clip(reading_stimulus.get("title_en"), "en-US", "default")
                passage = reading_stimulus.get("passage_en") or ""
                if isinstance(passage, str):
                    for paragraph in PARAGRAPH_SPLIT_RE.split(passage):
                        add_clip(paragraph, "en-US", "default")

            _extract_exercise_public_texts(assessment.get("items", []), add_clip)

            productive_task = assessment.get("guided_productive_task") or {}
            if isinstance(productive_task, dict):
                add_clip(productive_task.get("model_answer_en"), "en-US", "default")

    return clips_by_id


def resolve_cache_dir() -> Path:
    env_cache = os.environ.get("KOKORO_CACHE_DIR")
    if env_cache:
        cache_dir = Path(env_cache).expanduser().resolve()
    else:
        cache_dir = Path(tempfile.gettempdir()) / "english_academy_kokoro_cache"

    # Garantizar que el caché de modelos nunca viva dentro del repositorio
    try:
        cache_dir.relative_to(REPO_ROOT)
    except ValueError:
        return cache_dir
    raise RuntimeError(
        f"KOKORO_CACHE_DIR ({cache_dir}) no puede estar dentro del repositorio ({REPO_ROOT})."
    )


def ensure_model_file(cache_dir: Path, filename: str) -> Path:
    cache_dir.mkdir(parents=True, exist_ok=True)
    target = cache_dir / filename
    if target.is_file() and target.stat().st_size > 1_000_000:
        return target

    url = f"{MODEL_RELEASE_BASE_URL}/{filename}"
    part_file = cache_dir / f"{filename}.part"
    print(f"[kokoro] Descargando {filename} en {cache_dir} ...")
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "english-academy-neural-audio-generator/1.0"},
    )
    with urllib.request.urlopen(req, timeout=300) as response, part_file.open("wb") as out:
        shutil.copyfileobj(response, out, length=1024 * 1024)
    part_file.replace(target)
    size_mb = target.stat().st_size / (1024 * 1024)
    print(f"[kokoro] Descargado {filename} ({size_mb:.1f} MB).")
    return target


def write_manifest_ts(sorted_clip_ids: list[str]) -> None:
    lines = [
        "// Archivo autogenerado por `python scripts/generate_neural_audio.py`.",
        "// Contiene exclusivamente hashes FNV-1a 64-bit de clips públicos en inglés",
        "// (0 textos curriculares en claro, 0 claves de respuesta).",
        "import {",
        "  computeSpeechAudioClipId,",
        "  type SpeechAccent,",
        "  type SpeechVoiceVariant,",
        "} from './speechAudio';",
        "",
        "export const NEURAL_AUDIO_BASE_PATH = '/audio';",
        "",
        "export const NEURAL_AUDIO_CLIP_IDS: ReadonlySet<string> = new Set([",
    ]
    for clip_id in sorted_clip_ids:
        lines.append(f"  '{clip_id}',")
    lines.extend(
        [
            "]);",
            "",
            "function hasUnsafeBasePathChars(value: string): boolean {",
            "  for (let index = 0; index < value.length; index += 1) {",
            "    const code = value.charCodeAt(index);",
            "    if (code <= 0x20 || code === 0x7f) {",
            "      return true;",
            "    }",
            "  }",
            "  return /[\\s\\\\?#]/.test(value);",
            "}",
            "",
            "function stripTrailingSlashes(value: string): string {",
            "  let end = value.length;",
            "  while (end > 0 && value.charCodeAt(end - 1) === 0x2f) {",
            "    end -= 1;",
            "  }",
            "  return value.slice(0, end);",
            "}",
            "",
            "export function resolveConfiguredNeuralAudioBasePath(",
            "  rawBaseUrl?: string,",
            "): string {",
            "  const candidate =",
            "    rawBaseUrl !== undefined ? rawBaseUrl : import.meta.env?.VITE_AUDIO_BASE_URL;",
            "  if (typeof candidate !== 'string') {",
            "    return NEURAL_AUDIO_BASE_PATH;",
            "  }",
            "",
            "  const trimmed = candidate.trim();",
            "  if (trimmed.length === 0 || hasUnsafeBasePathChars(trimmed)) {",
            "    return NEURAL_AUDIO_BASE_PATH;",
            "  }",
            "",
            "  if (trimmed.startsWith('/')) {",
            "    if (trimmed.startsWith('//')) {",
            "      return NEURAL_AUDIO_BASE_PATH;",
            "    }",
            "    const withoutTrailing = stripTrailingSlashes(trimmed);",
            "    return withoutTrailing.length === 0 ? '/' : withoutTrailing;",
            "  }",
            "",
            "  let parsed: URL;",
            "  try {",
            "    parsed = new URL(trimmed);",
            "  } catch {",
            "    return NEURAL_AUDIO_BASE_PATH;",
            "  }",
            "",
            "  if (",
            "    parsed.username.length > 0 ||",
            "    parsed.password.length > 0 ||",
            "    parsed.search.length > 0 ||",
            "    parsed.hash.length > 0",
            "  ) {",
            "    return NEURAL_AUDIO_BASE_PATH;",
            "  }",
            "",
            "  const isAllowedHttps = parsed.protocol === 'https:';",
            "  const isAllowedLocalHttp =",
            "    parsed.protocol === 'http:' &&",
            "    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');",
            "",
            "  if (!isAllowedHttps && !isAllowedLocalHttp) {",
            "    return NEURAL_AUDIO_BASE_PATH;",
            "  }",
            "",
            "  return stripTrailingSlashes(parsed.toString());",
            "}",
            "",
            "function normalizeBasePath(basePath: string): string {",
            "  const trimmed = basePath.trim();",
            "  if (trimmed.length === 0) {",
            "    return NEURAL_AUDIO_BASE_PATH;",
            "  }",
            "  return stripTrailingSlashes(trimmed);",
            "}",
            "",
            "export function resolveNeuralAudioUrl(",
            "  text: string,",
            "  accent: SpeechAccent = 'en-US',",
            "  voiceVariant: SpeechVoiceVariant = 'default',",
            "  basePath: string = resolveConfiguredNeuralAudioBasePath(),",
            "): string | null {",
            "  const clipId = computeSpeechAudioClipId(text, accent, voiceVariant);",
            "  if (clipId.length === 0) {",
            "    return null;",
            "  }",
            "",
            "  const normalizedBasePath = normalizeBasePath(basePath);",
            "  if (NEURAL_AUDIO_CLIP_IDS.has(clipId)) {",
            "    return `${normalizedBasePath}/${clipId}.mp3`;",
            "  }",
            "",
            "  if (voiceVariant === 'alt') {",
            "    const defaultClipId = computeSpeechAudioClipId(text, accent, 'default');",
            "    if (defaultClipId.length > 0 && NEURAL_AUDIO_CLIP_IDS.has(defaultClipId)) {",
            "      return `${normalizedBasePath}/${defaultClipId}.mp3`;",
            "    }",
            "  }",
            "",
            "  return null;",
            "}",
            "",
        ]
    )
    MANIFEST_TS_PATH.write_text("\n".join(lines), encoding="utf-8", newline="\n")


def cleanup_orphan_mp3s(output_dir: Path, valid_clip_ids: set[str]) -> int:
    removed = 0
    if not output_dir.is_dir():
        return 0
    for mp3_path in output_dir.glob("*.mp3"):
        if mp3_path.stem not in valid_clip_ids:
            mp3_path.unlink()
            removed += 1
    return removed


def encode_wav_to_mp3(wav_path: Path, mp3_path: Path) -> None:
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(wav_path),
        "-ac",
        "1",
        "-ar",
        "24000",
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "48k",
        str(mp3_path),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise RuntimeError(
            f"ffmpeg falló al codificar {mp3_path.name}: {result.stderr.strip()}"
        )


def synthesize_corpus(
    clips: list[AudioClipSpec],
    *,
    output_dir: Path,
    skip_existing: bool,
) -> tuple[int, int]:
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("No se encontró `ffmpeg` en el PATH del sistema.")

    try:
        import soundfile as sf  # type: ignore[import-not-found]
        from kokoro_onnx import Kokoro  # type: ignore[import-not-found]
    except ImportError as exc:
        raise RuntimeError(
            "Faltan dependencias Python (`kokoro-onnx`, `soundfile`). "
            "Instálalas en un virtualenv temporal fuera del repositorio "
            "(ej. %TEMP%\\english_academy_kokoro_venv)."
        ) from exc

    cache_dir = resolve_cache_dir()
    model_path = ensure_model_file(cache_dir, MODEL_ONNX_FILENAME)
    voices_path = ensure_model_file(cache_dir, MODEL_VOICES_FILENAME)

    print("[kokoro] Cargando modelo Kokoro-82M ONNX ...")
    kokoro = Kokoro(str(model_path), str(voices_path))

    output_dir.mkdir(parents=True, exist_ok=True)
    generated = 0
    skipped = 0
    total = len(clips)

    with tempfile.TemporaryDirectory(prefix="english_academy_wav_") as temp_wav_dir:
        temp_dir_path = Path(temp_wav_dir)
        for index, clip in enumerate(clips, start=1):
            mp3_path = output_dir / f"{clip.clip_id}.mp3"
            if skip_existing and mp3_path.is_file() and mp3_path.stat().st_size > 500:
                skipped += 1
                continue

            voice_name, lang_code = VOICE_CONFIG_BY_KEY[(clip.accent, clip.voice_variant)]
            samples, sample_rate = kokoro.create(
                clip.tts_text,
                voice=voice_name,
                speed=1.0,
                lang=lang_code,
            )

            wav_path = temp_dir_path / f"{clip.clip_id}.wav"
            sf.write(str(wav_path), samples, sample_rate)
            encode_wav_to_mp3(wav_path, mp3_path)
            wav_path.unlink(missing_ok=True)

            if not mp3_path.is_file() or mp3_path.stat().st_size <= 500:
                raise RuntimeError(
                    f"MP3 inválido o demasiado pequeño: {mp3_path.name}"
                )

            generated += 1
            if index % 50 == 0 or index == total:
                print(
                    f"[kokoro] Progreso: {index}/{total} "
                    f"(generados={generated}, omitidos={skipped})"
                )

    return generated, skipped


MANIFEST_CLIP_ID_RE = re.compile(r"^\s*'([0-9a-f]{16})',?\s*$")


def load_existing_manifest_clip_ids(
    manifest_path: Path = MANIFEST_TS_PATH,
) -> set[str]:
    """Lee los hashes FNV-1a 64-bit ya presentes en `src/domain/neuralAudioManifest.ts`."""
    if not manifest_path.is_file():
        return set()

    existing_ids: set[str] = set()
    in_clip_set = False
    for line in manifest_path.read_text(encoding="utf-8").splitlines():
        if "NEURAL_AUDIO_CLIP_IDS" in line and "new Set([" in line:
            in_clip_set = True
            continue
        if in_clip_set:
            if line.strip().startswith("]);"):
                break
            match = MANIFEST_CLIP_ID_RE.match(line)
            if match:
                existing_ids.add(match.group(1))
    return existing_ids


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Genera el corpus de audios MP3 neurales (Kokoro-82M) y el manifiesto estático."
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_AUDIO_DIR,
        help=(
            "Directorio de salida para los archivos MP3 generados "
            f"(por defecto fuera del repositorio: {DEFAULT_OUTPUT_AUDIO_DIR})."
        ),
    )
    parser.add_argument(
        "--only-new",
        action="store_true",
        help=(
            "Lee los hashes ya presentes en src/domain/neuralAudioManifest.ts y sintetiza "
            "únicamente los clips nuevos que no existan en el manifiesto previo."
        ),
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Omite la síntesis para archivos MP3 ya existentes (> 500 bytes).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Extrae textos y valida hashes sin sintetizar audio ni escribir archivos.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(sys.argv[1:] if argv is None else argv)
    verify_golden_hash_vectors()

    output_dir = args.output_dir.expanduser().resolve()

    clips_by_id = collect_public_curriculum_clips()
    sorted_clip_ids = sorted(clips_by_id.keys())
    sorted_clips = [clips_by_id[clip_id] for clip_id in sorted_clip_ids]

    if args.only_new:
        existing_manifest_ids = load_existing_manifest_clip_ids()
        clips_to_synthesize = [
            clip for clip in sorted_clips if clip.clip_id not in existing_manifest_ids
        ]
    else:
        existing_manifest_ids = set()
        clips_to_synthesize = sorted_clips

    breakdown: dict[tuple[str, str], int] = {}
    for clip in sorted_clips:
        key = (clip.accent, clip.voice_variant)
        breakdown[key] = breakdown.get(key, 0) + 1

    print(f"[corpus] Total de clips únicos públicos: {len(sorted_clips)}")
    for (accent, variant), count in sorted(breakdown.items()):
        print(f"  - {accent} / {variant}: {count}")
    if args.only_new:
        print(
            f"[corpus] Modo --only-new: {len(existing_manifest_ids)} hashes previos en manifiesto, "
            f"{len(clips_to_synthesize)} clips nuevos por sintetizar."
        )
    print(f"[corpus] Directorio de salida MP3: {output_dir}")

    if args.dry_run:
        print("[corpus] Dry-run completado sin generar archivos.")
        return 0

    generated, skipped = synthesize_corpus(
        clips_to_synthesize,
        output_dir=output_dir,
        skip_existing=args.skip_existing,
    )
    removed = cleanup_orphan_mp3s(output_dir, set(sorted_clip_ids))
    write_manifest_ts(sorted_clip_ids)

    target_clip_ids = (
        [clip.clip_id for clip in clips_to_synthesize]
        if args.only_new
        else sorted_clip_ids
    )
    total_bytes = sum(
        (output_dir / f"{clip_id}.mp3").stat().st_size
        for clip_id in target_clip_ids
    )
    total_mb = total_bytes / (1024 * 1024)

    print(
        f"[corpus] Listo: {len(target_clip_ids)} MP3 válidos verificados en {output_dir} "
        f"(manifiesto total={len(sorted_clips)}, generados={generated}, omitidos={skipped}, "
        f"huérfanos eliminados={removed}), "
        f"tamaño={total_mb:.2f} MB ({total_bytes} bytes)."
    )
    print(f"[corpus] Manifiesto actualizado: {MANIFEST_TS_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
