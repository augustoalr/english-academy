import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '../../i18n/es';
import {
  createSpeechAudioService,
  type SpeechAudioService,
  type SpeechPlaybackCallbacks,
  type SpeechSynthesisHost,
  type SpeechSynthesisUtteranceLike,
} from '../../services/speechAudioService';
import { SpeakButton } from './SpeakButton';

afterEach(() => {
  cleanup();
});

function createControlledSpeechService() {
  let latestCallbacks: SpeechPlaybackCallbacks | undefined;

  const speakSegments = vi.fn<SpeechAudioService['speakSegments']>(
    (_segments, _options, callbacks) => {
      const prevCancel = latestCallbacks?.onCancel;
      latestCallbacks = callbacks;
      prevCancel?.();
      return true;
    },
  );
  const stop = vi.fn(() => {
    const prevCancel = latestCallbacks?.onCancel;
    latestCallbacks = undefined;
    prevCancel?.();
  });

  const service: SpeechAudioService = {
    isSupported: () => true,
    speakSegments,
    pause: vi.fn(),
    resume: vi.fn(),
    stop,
  };

  return {
    service,
    speakSegments,
    stop,
    triggerEnd: () => {
      const cbs = latestCallbacks;
      latestCallbacks = undefined;
      cbs?.onEnd?.();
    },
    triggerError: () => {
      const cbs = latestCallbacks;
      latestCallbacks = undefined;
      cbs?.onError?.();
    },
    triggerCancel: () => {
      const cbs = latestCallbacks;
      latestCallbacks = undefined;
      cbs?.onCancel?.();
    },
  };
}

function createFakeBrowserSpeechService() {
  const utterances: SpeechSynthesisUtteranceLike[] = [];
  const cancel = vi.fn();
  const host: SpeechSynthesisHost = {
    speechSynthesis: {
      getVoices: () => [
        { name: 'Samantha', lang: 'en-US' },
        { name: 'Daniel', lang: 'en-GB' },
      ],
      speak: (u) => {
        utterances.push(u);
      },
      cancel,
      pause: vi.fn(),
      resume: vi.fn(),
    },
    createUtterance: (text) => ({
      text,
      lang: '',
      rate: 1,
      voice: null,
      onend: null,
      onerror: null,
    }),
  };

  return {
    service: createSpeechAudioService(host),
    utterances,
    cancel,
  };
}

describe('SpeakButton', () => {
  it('renders null when speechAudioService is not supported or text is blank', () => {
    const unsupportedService: SpeechAudioService = {
      isSupported: () => false,
      speakSegments: vi.fn(() => false),
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    const { container: c1 } = render(
      <SpeakButton
        text="hello"
        label={es.audio.speakUsLabel}
        ariaLabel="Escuchar pronunciación estadounidense de hello"
        speechAudioService={unsupportedService}
      />,
    );
    expect(c1.firstChild).toBeNull();

    const supported = createControlledSpeechService();
    const { container: c2 } = render(
      <SpeakButton
        text="   "
        label={es.audio.speakUsLabel}
        ariaLabel="Escuchar pronunciación estadounidense"
        speechAudioService={supported.service}
      />,
    );
    expect(c2.firstChild).toBeNull();
  });

  it('plays with en-US and en-GB accents and toggles aria-pressed and stop label', () => {
    const controlled = createControlledSpeechService();

    render(
      <div>
        <SpeakButton
          text="apartment"
          accent="en-US"
          label={es.audio.speakUsLabel}
          ariaLabel={`${es.audio.speakUsAriaPrefix} apartment`}
          speechAudioService={controlled.service}
        />
        <SpeakButton
          text="flat"
          accent="en-GB"
          label={es.audio.speakUkLabel}
          ariaLabel={`${es.audio.speakUkAriaPrefix} flat`}
          speechAudioService={controlled.service}
        />
      </div>,
    );

    const usButton = screen.getByRole('button', {
      name: `${es.audio.speakUsAriaPrefix} apartment`,
    });
    const ukButton = screen.getByRole('button', {
      name: `${es.audio.speakUkAriaPrefix} flat`,
    });

    expect(usButton).toHaveAttribute('aria-pressed', 'false');
    expect(ukButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(usButton);
    expect(controlled.speakSegments).toHaveBeenNthCalledWith(
      1,
      [{ id: 'speak-en-US-apartment', text: 'apartment', accent: 'en-US' }],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(usButton).toHaveAttribute('aria-pressed', 'true');
    expect(usButton).toHaveAttribute(
      'aria-label',
      `${es.audio.stopSpeakingAriaPrefix} apartment`,
    );
    expect(usButton).toHaveTextContent(es.audio.stopSpeakingLabel);

    // Clicking again stops playback and restores idle state
    fireEvent.click(usButton);
    expect(controlled.stop).toHaveBeenCalledTimes(1);
    expect(usButton).toHaveAttribute('aria-pressed', 'false');
    expect(usButton).toHaveTextContent(es.audio.speakUsLabel);

    // Clicking UK button plays en-GB
    fireEvent.click(ukButton);
    expect(controlled.speakSegments).toHaveBeenNthCalledWith(
      2,
      [{ id: 'speak-en-GB-flat', text: 'flat', accent: 'en-GB' }],
      { accent: 'en-GB', rate: 1 },
      expect.any(Object),
    );
    expect(ukButton).toHaveAttribute('aria-pressed', 'true');

    // Completing playback via onEnd resets aria-pressed to false
    act(() => {
      controlled.triggerEnd();
    });
    expect(ukButton).toHaveAttribute('aria-pressed', 'false');

    // Error callback resets aria-pressed to false
    fireEvent.click(ukButton);
    expect(ukButton).toHaveAttribute('aria-pressed', 'true');
    act(() => {
      controlled.triggerError();
    });
    expect(ukButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('resets the first button via onCancel when another SpeakButton takes focus', () => {
    const { service, utterances } = createFakeBrowserSpeechService();

    render(
      <div>
        <SpeakButton
          text="apartment"
          accent="en-US"
          label={es.audio.speakUsLabel}
          ariaLabel={`${es.audio.speakUsAriaPrefix} apartment`}
          speechAudioService={service}
        />
        <SpeakButton
          text="flat"
          accent="en-GB"
          label={es.audio.speakUkLabel}
          ariaLabel={`${es.audio.speakUkAriaPrefix} flat`}
          speechAudioService={service}
        />
      </div>,
    );

    const usButton = screen.getByRole('button', {
      name: `${es.audio.speakUsAriaPrefix} apartment`,
    });
    const ukButton = screen.getByRole('button', {
      name: `${es.audio.speakUkAriaPrefix} flat`,
    });

    fireEvent.click(usButton);
    expect(usButton).toHaveAttribute('aria-pressed', 'true');
    expect(ukButton).toHaveAttribute('aria-pressed', 'false');
    expect(utterances[0]?.lang).toBe('en-US');

    fireEvent.click(ukButton);
    expect(usButton).toHaveAttribute('aria-pressed', 'false');
    expect(ukButton).toHaveAttribute('aria-pressed', 'true');
    expect(utterances[1]?.lang).toBe('en-GB');

    act(() => {
      utterances[1]?.onend?.();
    });
    expect(ukButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls stop() on unmount only when this button was actively playing', () => {
    const controlled = createControlledSpeechService();

    const { unmount: unmountIdle } = render(
      <SpeakButton
        text="hello"
        label={es.audio.speakUsLabel}
        ariaLabel="Escuchar pronunciación estadounidense de hello"
        speechAudioService={controlled.service}
      />,
    );

    unmountIdle();
    expect(controlled.stop).not.toHaveBeenCalled();

    const { unmount: unmountActive } = render(
      <SpeakButton
        text="hello"
        label={es.audio.speakUsLabel}
        ariaLabel="Escuchar pronunciación estadounidense de hello"
        speechAudioService={controlled.service}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Escuchar pronunciación estadounidense de hello',
      }),
    );
    unmountActive();
    expect(controlled.stop).toHaveBeenCalledTimes(1);
  });
});
