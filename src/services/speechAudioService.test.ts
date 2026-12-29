import { describe, expect, it, vi } from 'vitest';
import {
  computeSpeechAudioClipId,
  type SpeechAccent,
  type SpeechVoiceDescriptor,
  type SpeechVoiceVariant,
} from '../domain/speechAudio';
import {
  createSpeechAudioService,
  speechAudioService as defaultSpeechAudioService,
  type MediaAudioElementLike,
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

  describe('hybrid neural MP3 engine with Web Speech fallback (T-32)', () => {
    interface FakeMediaAudioInstance extends MediaAudioElementLike {
      readonly playMock: ReturnType<typeof vi.fn>;
      readonly pauseMock: ReturnType<typeof vi.fn>;
    }

    function createFakeMediaHost(options?: {
      readonly playImplementation?: (
        url: string,
        instanceIndex: number,
      ) => Promise<void> | void;
      readonly resolveAudioUrl?: (
        text: string,
        accent: SpeechAccent,
        voiceVariant: SpeechVoiceVariant,
      ) => string | null;
    }) {
      const createdAudios: FakeMediaAudioInstance[] = [];

      const createMediaAudio = vi.fn((url: string): MediaAudioElementLike => {
        const instanceIndex = createdAudios.length;
        const playMock = vi.fn(() =>
          options?.playImplementation
            ? options.playImplementation(url, instanceIndex)
            : Promise.resolve(),
        );
        const pauseMock = vi.fn();

        const instance: FakeMediaAudioInstance = {
          src: url,
          playbackRate: 1,
          currentTime: 0,
          onended: null,
          onerror: null,
          play: playMock,
          pause: pauseMock,
          playMock,
          pauseMock,
        };
        createdAudios.push(instance);
        return instance;
      });

      return {
        createdAudios,
        createMediaAudio,
        resolveAudioUrl: options?.resolveAudioUrl,
      };
    }

    it('keeps defaultSpeechAudioService unsupported in jsdom where Audio.canPlayType returns empty string', () => {
      expect(typeof window.Audio).toBe('function');
      expect(new window.Audio().canPlayType('audio/mpeg')).toBe('');
      expect(defaultSpeechAudioService.isSupported()).toBe(false);
    });

    it('plays neural MP3 segments sequentially with playbackRate, pause, resume, stop and onCancel', () => {
      const media = createFakeMediaHost({
        resolveAudioUrl: (text, accent, variant) =>
          `/audio/${accent}-${variant}-${text.toLowerCase().replace(/\W+/g, '_')}.mp3`,
      });
      const service = createSpeechAudioService({
        createMediaAudio: media.createMediaAudio,
        resolveAudioUrl: media.resolveAudioUrl,
      });

      expect(service.isSupported()).toBe(true);

      const onSegmentStart = vi.fn();
      const onEnd = vi.fn();
      const onError = vi.fn();
      const onCancel = vi.fn();

      const started = service.speakSegments(
        [
          { id: 't1', text: 'Good morning!', voiceVariant: 'default' },
          { id: 't2', text: 'Nice to meet you.', voiceVariant: 'alt' },
        ],
        { accent: 'en-US', rate: 0.75 },
        { onSegmentStart, onEnd, onError, onCancel },
      );

      expect(started).toBe(true);
      expect(media.createdAudios).toHaveLength(1);
      expect(media.createdAudios[0]?.src).toBe(
        '/audio/en-US-default-good_morning_.mp3',
      );
      expect(media.createdAudios[0]?.playbackRate).toBe(0.75);
      expect(media.createdAudios[0]?.playMock).toHaveBeenCalledTimes(1);
      expect(onSegmentStart).toHaveBeenNthCalledWith(1, 0, 't1');

      // Pause and resume act on the active media audio element
      service.pause();
      expect(media.createdAudios[0]?.pauseMock).toHaveBeenCalledTimes(1);
      service.resume();
      expect(media.createdAudios[0]?.playMock).toHaveBeenCalledTimes(2);

      // Finish segment 0 -> starts segment 1 with alt voice variant
      media.createdAudios[0]?.onended?.();
      expect(media.createdAudios).toHaveLength(2);
      expect(media.createdAudios[1]?.src).toBe(
        '/audio/en-US-alt-nice_to_meet_you_.mp3',
      );
      expect(media.createdAudios[1]?.playbackRate).toBe(0.75);
      expect(onSegmentStart).toHaveBeenNthCalledWith(2, 1, 't2');

      // Finish segment 1 -> onEnd fires
      media.createdAudios[1]?.onended?.();
      expect(onEnd).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();
      expect(onCancel).not.toHaveBeenCalled();

      // New playback at 1.15x interrupted by stop() -> pauses, resets currentTime, invokes onCancel once
      const onCancelSecond = vi.fn();
      service.speakSegments(
        [{ id: 't3', text: 'See you tomorrow.' }],
        { accent: 'en-US', rate: 1.15 },
        { onCancel: onCancelSecond },
      );
      const thirdAudio = media.createdAudios[2]!;
      expect(thirdAudio.playbackRate).toBe(1.15);
      thirdAudio.currentTime = 1.4;

      service.stop();
      expect(thirdAudio.pauseMock).toHaveBeenCalledTimes(1);
      expect(thirdAudio.currentTime).toBe(0);
      expect(thirdAudio.onended).toBeNull();
      expect(thirdAudio.onerror).toBeNull();
      expect(onCancelSecond).toHaveBeenCalledTimes(1);

      // Second stop() must not re-fire onCancel
      service.stop();
      expect(onCancelSecond).toHaveBeenCalledTimes(1);
    });

    it('resolves distinct real manifest URLs for voiceVariant alt and en-GB accent', () => {
      const media = createFakeMediaHost();
      const service = createSpeechAudioService({
        createMediaAudio: media.createMediaAudio,
      });

      const defaultLine = 'Good morning! My name is Elena.';
      const altLine = "Hi, Elena! My name is Kenji. I'm from Japan.";
      const ukLine = 'exciting / boring (film)';

      const started = service.speakSegments(
        [
          {
            id: 'us-default',
            text: defaultLine,
            accent: 'en-US',
            voiceVariant: 'default',
          },
          {
            id: 'us-alt',
            text: altLine,
            accent: 'en-US',
            voiceVariant: 'alt',
          },
          {
            id: 'uk-word',
            text: ukLine,
            accent: 'en-GB',
            voiceVariant: 'default',
          },
        ],
        { accent: 'en-US', rate: 1 },
      );

      expect(started).toBe(true);
      expect(media.createdAudios[0]?.src).toBe(
        `/audio/${computeSpeechAudioClipId(defaultLine, 'en-US', 'default')}.mp3`,
      );

      media.createdAudios[0]?.onended?.();
      expect(media.createdAudios[1]?.src).toBe(
        `/audio/${computeSpeechAudioClipId(altLine, 'en-US', 'alt')}.mp3`,
      );
      expect(media.createdAudios[1]?.src).not.toBe(media.createdAudios[0]?.src);

      media.createdAudios[1]?.onended?.();
      expect(media.createdAudios[2]?.src).toBe(
        `/audio/${computeSpeechAudioClipId(ukLine, 'en-GB', 'default')}.mp3`,
      );
      expect(media.createdAudios[2]?.src).not.toBe(media.createdAudios[0]?.src);
      expect(media.createdAudios[2]?.src).not.toBe(media.createdAudios[1]?.src);
    });

    it('falls back automatically to Web Speech API on media audio.onerror without duplicating onSegmentStart', () => {
      const fakeSpeech = createFakeSpeechHost([
        { name: 'Samantha', lang: 'en-US', localService: true },
      ]);
      const media = createFakeMediaHost({
        resolveAudioUrl: (text) => `/audio/${text.length}.mp3`,
      });
      const service = createSpeechAudioService({
        ...fakeSpeech.host,
        createMediaAudio: media.createMediaAudio,
        resolveAudioUrl: media.resolveAudioUrl,
      });

      const onSegmentStart = vi.fn();
      const onEnd = vi.fn();
      const onError = vi.fn();

      service.speakSegments(
        [
          { id: 'seg-1', text: 'First line.' },
          { id: 'seg-2', text: 'Second line.' },
        ],
        { accent: 'en-US', rate: 1 },
        { onSegmentStart, onEnd, onError },
      );

      expect(media.createdAudios).toHaveLength(1);
      expect(fakeSpeech.spokenUtterances).toHaveLength(0);
      expect(onSegmentStart).toHaveBeenCalledTimes(1);

      // Simulate MP3 network/decode error -> falls back to Web Speech for seg-1
      media.createdAudios[0]?.onerror?.();
      expect(fakeSpeech.spokenUtterances).toHaveLength(1);
      expect(fakeSpeech.spokenUtterances[0]?.text).toBe('First line.');
      expect(onSegmentStart).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();

      // Completing Web Speech fallback advances to seg-2 (which tries MP3 again)
      fakeSpeech.spokenUtterances[0]?.onend?.();
      expect(media.createdAudios).toHaveLength(2);
      expect(onSegmentStart).toHaveBeenNthCalledWith(2, 1, 'seg-2');

      media.createdAudios[1]?.onended?.();
      expect(onEnd).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();
    });

    it('falls back automatically to Web Speech API when audio.play() rejects and avoids double fallback', async () => {
      const fakeSpeech = createFakeSpeechHost();
      const media = createFakeMediaHost({
        playImplementation: () => Promise.reject(new Error('Autoplay blocked')),
        resolveAudioUrl: () => '/audio/blocked.mp3',
      });
      const service = createSpeechAudioService({
        ...fakeSpeech.host,
        createMediaAudio: media.createMediaAudio,
        resolveAudioUrl: media.resolveAudioUrl,
      });

      const onSegmentStart = vi.fn();
      const onEnd = vi.fn();
      const onError = vi.fn();

      service.speakSegments(
        [{ id: 'seg-1', text: 'Hello there.' }],
        { accent: 'en-US', rate: 1 },
        { onSegmentStart, onEnd, onError },
      );

      // Wait for rejected play() microtask to run
      await Promise.resolve();
      await Promise.resolve();

      expect(fakeSpeech.spokenUtterances).toHaveLength(1);
      expect(fakeSpeech.spokenUtterances[0]?.text).toBe('Hello there.');
      expect(onSegmentStart).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();

      // Even if a late onerror fired on the detached audio, no second utterance is created
      media.createdAudios[0]?.onerror?.();
      expect(fakeSpeech.spokenUtterances).toHaveLength(1);

      fakeSpeech.spokenUtterances[0]?.onend?.();
      expect(onEnd).toHaveBeenCalledTimes(1);
    });

    it('falls back automatically to Web Speech API when resolveAudioUrl returns null', () => {
      const fakeSpeech = createFakeSpeechHost([
        { name: 'Daniel', lang: 'en-GB' },
      ]);
      const media = createFakeMediaHost({
        resolveAudioUrl: () => null,
      });
      const service = createSpeechAudioService({
        ...fakeSpeech.host,
        createMediaAudio: media.createMediaAudio,
        resolveAudioUrl: media.resolveAudioUrl,
      });

      const onSegmentStart = vi.fn();
      const onEnd = vi.fn();

      const started = service.speakSegments(
        [{ id: 'dyn', text: 'Dynamic feedback example.', accent: 'en-GB' }],
        { accent: 'en-US', rate: 1 },
        { onSegmentStart, onEnd },
      );

      expect(started).toBe(true);
      expect(media.createMediaAudio).not.toHaveBeenCalled();
      expect(fakeSpeech.spokenUtterances).toHaveLength(1);
      expect(fakeSpeech.spokenUtterances[0]?.text).toBe(
        'Dynamic feedback example.',
      );
      expect(fakeSpeech.spokenUtterances[0]?.lang).toBe('en-GB');
      expect(onSegmentStart).toHaveBeenCalledTimes(1);

      fakeSpeech.spokenUtterances[0]?.onend?.();
      expect(onEnd).toHaveBeenCalledTimes(1);
    });

    it('reports onError cleanly when MP3 fails or is missing and Web Speech API is unavailable', async () => {
      const media = createFakeMediaHost({
        playImplementation: (_url, index) =>
          index === 1 ? Promise.reject(new Error('Decode failed')) : Promise.resolve(),
        resolveAudioUrl: (text) =>
          text === 'Missing clip' ? null : '/audio/ok.mp3',
      });
      const service = createSpeechAudioService({
        createMediaAudio: media.createMediaAudio,
        resolveAudioUrl: media.resolveAudioUrl,
      });

      expect(service.isSupported()).toBe(true);

      // 1) onerror without Web Speech
      const onError1 = vi.fn();
      const onCancel1 = vi.fn();
      service.speakSegments(
        [{ id: 'e1', text: 'Clip one' }],
        { accent: 'en-US', rate: 1 },
        { onError: onError1, onCancel: onCancel1 },
      );
      media.createdAudios[0]?.onerror?.();
      expect(onError1).toHaveBeenCalledTimes(1);
      service.stop();
      expect(onCancel1).not.toHaveBeenCalled();

      // 2) play() rejection without Web Speech
      const onError2 = vi.fn();
      service.speakSegments(
        [{ id: 'e2', text: 'Clip two' }],
        { accent: 'en-US', rate: 1 },
        { onError: onError2 },
      );
      await Promise.resolve();
      await Promise.resolve();
      expect(onError2).toHaveBeenCalledTimes(1);

      // 3) resolveAudioUrl === null without Web Speech
      const onError3 = vi.fn();
      const started3 = service.speakSegments(
        [{ id: 'e3', text: 'Missing clip' }],
        { accent: 'en-US', rate: 1 },
        { onError: onError3 },
      );
      expect(started3).toBe(false);
      expect(onError3).toHaveBeenCalledTimes(1);
    });
  });
});
