import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { es } from './i18n/es';

describe('Pantalla base de English Academy', () => {
  it('renderiza landmarks semánticos, textos en español y estado honesto sin configurar', () => {
    render(
      <App
        readiness={{
          status: 'unconfigured',
          isConfigured: false,
          missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
          hasInvalidUrl: false,
        }}
      />,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: es.brand.skipToContent }),
    ).toHaveAttribute('href', '#main-content');

    expect(
      screen.getByRole('heading', { level: 1, name: es.hero.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(es.connection.unconfiguredBadge)).toBeInTheDocument();
    expect(screen.getByText(es.connection.unconfiguredTitle)).toBeInTheDocument();
    expect(screen.getByText('VITE_SUPABASE_URL')).toBeInTheDocument();
    expect(screen.getByText('VITE_SUPABASE_ANON_KEY')).toBeInTheDocument();
    expect(
      screen.getByText(es.typographySample.englishPhrase),
    ).toHaveAttribute('lang', 'en');
  });

  it('muestra el estado configurado cuando Supabase cuenta con credenciales públicas válidas', () => {
    render(
      <App
        readiness={{
          status: 'configured',
          isConfigured: true,
          missingVariables: [],
          hasInvalidUrl: false,
        }}
      />,
    );

    expect(screen.getByText(es.connection.configuredBadge)).toBeInTheDocument();
    expect(screen.getByText(es.connection.configuredTitle)).toBeInTheDocument();
  });

  it('permite previsualizar de forma accesible los estados loading, error y empty', () => {
    render(
      <App
        readiness={{
          status: 'unconfigured',
          isConfigured: false,
          missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
          hasInvalidUrl: false,
        }}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: es.statePreview.options.loading }),
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      es.statePreview.loadingTitle,
    );

    fireEvent.click(
      screen.getByRole('button', { name: es.statePreview.options.error }),
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      es.statePreview.errorTitle,
    );
    fireEvent.click(
      screen.getByRole('button', { name: es.states.error.defaultRetryLabel }),
    );
    expect(
      screen.getByText(`${es.statePreview.errorRetryCountLabel} 1`),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.statePreview.options.empty }),
    );
    expect(screen.getByText(es.statePreview.emptyTitle)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: es.statePreview.emptyActionLabel }),
    );
    expect(screen.getByText(es.statePreview.readyTitle)).toBeInTheDocument();
  });
});
