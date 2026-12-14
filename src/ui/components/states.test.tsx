import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { es } from '../../i18n/es';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';

describe('Estados reutilizables accesibles', () => {
  it('LoadingState expone role="status", aria-live="polite" y textos en español', () => {
    render(<LoadingState />);

    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveAttribute('aria-live', 'polite');
    expect(statusRegion).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(es.states.loading.defaultTitle)).toBeInTheDocument();
    expect(
      screen.getByText(es.states.loading.defaultDescription),
    ).toBeInTheDocument();
  });

  it('ErrorState expone role="alert", etiqueta explícita y ejecuta reintento al hacer clic', () => {
    const handleRetry = vi.fn();
    render(
      <ErrorState
        title={es.statePreview.errorTitle}
        description={es.statePreview.errorDescription}
        onRetry={handleRetry}
      />,
    );

    const alertRegion = screen.getByRole('alert');
    expect(alertRegion).toBeInTheDocument();
    expect(screen.getByText(es.states.error.badge)).toBeInTheDocument();
    expect(screen.getByText(es.statePreview.errorTitle)).toBeInTheDocument();

    const retryButton = screen.getByRole('button', {
      name: es.states.error.defaultRetryLabel,
    });
    fireEvent.click(retryButton);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('EmptyState muestra etiqueta, mensaje claro y acción opcional', () => {
    const handleAction = vi.fn();
    render(
      <EmptyState
        title={es.statePreview.emptyTitle}
        description={es.statePreview.emptyDescription}
        actionLabel={es.statePreview.emptyActionLabel}
        onAction={handleAction}
      />,
    );

    expect(screen.getByText(es.states.empty.badge)).toBeInTheDocument();
    expect(screen.getByText(es.statePreview.emptyTitle)).toBeInTheDocument();

    const actionButton = screen.getByRole('button', {
      name: es.statePreview.emptyActionLabel,
    });
    fireEvent.click(actionButton);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it('protege contra desbordamiento de texto largo con ajuste seguro de palabras', () => {
    const veryLongWord = 'palabra_academica_extremadamente_larga_sin_espacios_para_probar_360px';
    render(<EmptyState title={veryLongWord} />);

    const heading = screen.getByText(veryLongWord);
    expect(heading).toHaveClass('break-words');
  });
});
