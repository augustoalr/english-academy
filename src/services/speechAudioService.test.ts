import { describe, expect, it, vi } from 'vitest';
import type { SpeechVoiceDescriptor } from '../domain/speechAudio';
import {
  createSpeechAudioService,
  type SpeechSynthesisHost,
  type SpeechSynthesisUtteranceLike,
} from './speechAudioService';

function createFakeSpeechHost(voices: readonly SpeechVoiceDescriptor[] = []) {
  const spokenUtterances: SpeechSynthesisUtteranceLike[] = [];
  const cancel = vi.fn();
  const pause = vi.fn();
  const resume = vi.fn();
  const speak = vi.fn((utterance: SpeechSynthesisUtteranceLike) => {
    spokenUtterances.push(utterance);
  });

  const host: SpeechSynthesisHost = {
    speechSynthesis: {
      getVoices: () => voices,
      speak,
      cancel,
      pause,
      resume,
    },
    createUtterance: (text: string) => ({
      text,
      lang: '',
      rate: 1,
      voice: null,
      onend: null,
      onerror: null,
    }),
  };

  return {
    host,
    spokenUtterances,
    speak,
    cancel,
    pause,
    resume,
  };
}

describe('speechAudioService', () => {
  it('behaves safely as unsupported when speechSynthesis is missing (e.g. jsdom)', () => {
    const service = createSpeechAudioService({});

    expect(service.isSupported()).toBe(false);
    expect(
      service.speakSegments([{ id: 's1', text: 'Hello' }], {
        accent: 'en-US',
        rate: 1,
      }),
    ).toBe(false);
    expect(() => service.pause()).not.toThrow();
    expect(() => service.resume()).not.toThrow();
    expect(() => service.stop()).not.toThrow();
  });

  it('plays multiple segments sequentially, notifies onSegmentStart and onEnd, and ignores empty segments', () => {
    const voices: readonly SpeechVoiceDescriptor[] = [
      { name: 'Monica', lang: 'es-ES' },
      { name: 'Samantha', lang: 'en-US', localService: true },
    ];
    const fake = createFakeSpeechHost(voices);
    const service = createSpeechAudioService(fake.host);

    const onSegmentStart = vi.fn();
    const onEnd = vi.fn();
    const onError = vi.fn();

    expect(service.isSupported()).toBe(true);

    const started = service.speakSegments(
      [
        { id: 'line-1', text: '  Good morning!  ' },
        { id: 'line-empty', text: '   ' },
        { id: 'line-2', text: 'Nice to meet you.' },
      ],
      { accent: 'en-US', rate: 0.75 },
      { onSegmentStart, onEnd, onError },
    );

    expect(started).toBe(true);
    expect(fake.cancel).toHaveBeenCalledTimes(1);
    expect(fake.spokenUtterances).toHaveLength(1);
    expect(fake.spokenUtterances[0]?.text).toBe('Good morning!');
    expect(fake.spokenUtterances[0]?.lang).toBe('en-US');
    expect(fake.spokenUtterances[0]?.rate).toBe(0.75);
    expect(fake.spokenUtterances[0]?.voice?.name).toBe('Samantha');
    expect(onSegmentStart).toHaveBeenNthCalledWith(1, 0, 'line-1');
    expect(onEnd).not.toHaveBeenCalled();

    // Finish first segment -> triggers second segment
    fake.spokenUtterances[0]?.onend?.();
    expect(fake.spokenUtterances).toHaveLength(2);
    expect(fake.spokenUtterances[1]?.text).toBe('Nice to meet you.');
    expect(onSegmentStart).toHaveBeenNthCalledWith(2, 1, 'line-2');
    expect(onEnd).not.toHaveBeenCalled();

    // Finish second segment -> triggers onEnd
    fake.spokenUtterances[1]?.onend?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it('cancels previous playback and ignores stale callbacks after stop() or restart', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    const onSegmentStart = vi.fn();
    const onEnd = vi.fn();
    const onError = vi.fn();

    service.speakSegments(
      [
        { id: 'l1', text: 'First sentence.' },
        { id: 'l2', text: 'Second sentence.' },
      ],
      { accent: 'en-US', rate: 1 },
      { onSegmentStart, onEnd, onError },
    );

    const firstUtterance = fake.spokenUtterances[0]!;
    service.stop();
    expect(fake.cancel).toHaveBeenCalledTimes(2);

    // Late onend and onerror from stopped utterance must be ignored
    firstUtterance.onend?.();
    firstUtterance.onerror?.({ error: 'synthesis-failed' });

    expect(fake.spokenUtterances).toHaveLength(1);
    expect(onSegmentStart).toHaveBeenCalledTimes(1);
    expect(onEnd).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('delegates pause and resume cleanly when supported', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    service.pause();
    service.resume();

    expect(fake.pause).toHaveBeenCalledTimes(1);
    expect(fake.resume).toHaveBeenCalledTimes(1);
  });

  it('selects en-US vs en-GB voice according to options and per-segment accent override', () => {
    const voices: readonly SpeechVoiceDescriptor[] = [
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Daniel', lang: 'en-GB' },
    ];
    const fake = createFakeSpeechHost(voices);
    const service = createSpeechAudioService(fake.host);

    service.speakSegments(
      [
        { id: 'us-line', text: 'Apartment.' },
        { id: 'uk-line', text: 'Flat.', accent: 'en-GB' },
      ],
      { accent: 'en-US', rate: 1.15 },
    );

    expect(fake.spokenUtterances[0]?.lang).toBe('en-US');
    expect(fake.spokenUtterances[0]?.voice?.name).toBe('Samantha');
    expect(fake.spokenUtterances[0]?.rate).toBe(1.15);

    fake.spokenUtterances[0]?.onend?.();
    expect(fake.spokenUtterances[1]?.lang).toBe('en-GB');
    expect(fake.spokenUtterances[1]?.voice?.name).toBe('Daniel');
  });

  it('ignores interrupted/canceled errors but notifies onError on real synthesis failures', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    const onError = vi.fn();
    const onEnd = vi.fn();

    service.speakSegments(
      [
        { id: 's1', text: 'Line one.' },
        { id: 's2', text: 'Line two.' },
      ],
      { accent: 'en-US', rate: 1 },
      { onError, onEnd },
    );

    fake.spokenUtterances[0]?.onerror?.({ error: 'interrupted' });
    fake.spokenUtterances[0]?.onerror?.({ error: 'canceled' });
    expect(onError).not.toHaveBeenCalled();

    fake.spokenUtterances[0]?.onerror?.({ error: 'audio-busy' });
    expect(onError).toHaveBeenCalledTimes(1);

    // Subsequent stale onend after real error should not advance playback
    fake.spokenUtterances[0]?.onend?.();
    expect(fake.spokenUtterances).toHaveLength(1);
    expect(onEnd).not.toHaveBeenCalled();
  });

  it('returns false when all segments are empty', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    const started = service.speakSegments(
      [{ id: 'empty', text: '   ' }],
      { accent: 'en-US', rate: 1 },
    );

    expect(started).toBe(false);
    expect(fake.speak).not.toHaveBeenCalled();
  });

  it('invokes onCancel when stop() interrupts active playback and only once', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    const onCancel = vi.fn();
    const onEnd = vi.fn();

    service.speakSegments(
      [{ id: 'w1', text: 'Hello' }],
      { accent: 'en-US', rate: 1 },
      { onCancel, onEnd },
    );

    service.stop();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onEnd).not.toHaveBeenCalled();

    // A second stop() must not re-fire onCancel
    service.stop();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('invokes previous session onCancel when a second speakSegments() replaces playback', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    const onCancelFirst = vi.fn();
    const onEndFirst = vi.fn();
    const onCancelSecond = vi.fn();
    const onEndSecond = vi.fn();

    service.speakSegments(
      [{ id: 'us', text: 'apartment', accent: 'en-US' }],
      { accent: 'en-US', rate: 1 },
      { onCancel: onCancelFirst, onEnd: onEndFirst },
    );

    service.speakSegments(
      [{ id: 'uk', text: 'flat', accent: 'en-GB' }],
      { accent: 'en-GB', rate: 1 },
      { onCancel: onCancelSecond, onEnd: onEndSecond },
    );

    expect(onCancelFirst).toHaveBeenCalledTimes(1);
    expect(onEndFirst).not.toHaveBeenCalled();
    expect(onCancelSecond).not.toHaveBeenCalled();

    // Complete second utterance normally -> onEnd fires and subsequent stop() does NOT fire onCancelSecond
    fake.spokenUtterances[1]?.onend?.();
    expect(onEndSecond).toHaveBeenCalledTimes(1);
    service.stop();
    expect(onCancelSecond).not.toHaveBeenCalled();
  });

  it('does not invoke onCancel after normal onEnd or real onError', () => {
    const fake = createFakeSpeechHost();
    const service = createSpeechAudioService(fake.host);

    const onCancelEnd = vi.fn();
    const onEnd = vi.fn();

    service.speakSegments(
      [{ id: 's1', text: 'Good morning' }],
      { accent: 'en-US', rate: 1 },
      { onCancel: onCancelEnd, onEnd },
    );

    fake.spokenUtterances[0]?.onend?.();
    expect(onEnd).toHaveBeenCalledTimes(1);

    service.stop();
    expect(onCancelEnd).not.toHaveBeenCalled();

    const onCancelErr = vi.fn();
    const onError = vi.fn();

    service.speakSegments(
      [{ id: 's2', text: 'Good evening' }],
      { accent: 'en-US', rate: 1 },
      { onCancel: onCancelErr, onError },
    );

    fake.spokenUtterances[1]?.onerror?.({ error: 'audio-busy' });
    expect(onError).toHaveBeenCalledTimes(1);

    service.stop();
    expect(onCancelErr).not.toHaveBeenCalled();
  });
});
