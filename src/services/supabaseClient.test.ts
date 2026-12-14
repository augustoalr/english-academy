import { describe, expect, it } from 'vitest';
import {
  createBackendClient,
  readSupabaseConfig,
  type SupabaseEnvSource,
} from './supabaseClient';

describe('supabaseClient wrapper', () => {
  it('marca isConfigured como false y no falla cuando faltan ambas variables', () => {
    const client = createBackendClient({});

    expect(client.isConfigured).toBe(false);
    expect(client.getReadiness()).toEqual({
      status: 'unconfigured',
      isConfigured: false,
      missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
      hasInvalidUrl: false,
    });

    const result = client.getClient();
    expect(result).toEqual({
      ok: false,
      error: {
        code: 'BACKEND_NOT_CONFIGURED',
        retryable: false,
      },
    });
  });

  it('marca isConfigured como false cuando falta una de las variables o son espacios', () => {
    const onlyUrl = createBackendClient({
      VITE_SUPABASE_URL: 'https://example.supabase.co',
      VITE_SUPABASE_ANON_KEY: '   ',
    });

    expect(onlyUrl.isConfigured).toBe(false);
    expect(onlyUrl.getReadiness().missingVariables).toEqual([
      'VITE_SUPABASE_ANON_KEY',
    ]);

    const onlyKey = createBackendClient({
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: 'public-anon-key-sample',
    });

    expect(onlyKey.isConfigured).toBe(false);
    expect(onlyKey.getReadiness().missingVariables).toEqual([
      'VITE_SUPABASE_URL',
    ]);
  });

  it('devuelve error controlado INVALID_CONFIG cuando la URL tiene formato inválido', () => {
    const client = createBackendClient({
      VITE_SUPABASE_URL: 'no-es-una-url',
      VITE_SUPABASE_ANON_KEY: 'public-anon-key-sample',
    });

    expect(client.isConfigured).toBe(false);
    expect(client.getReadiness()).toEqual({
      status: 'unconfigured',
      isConfigured: false,
      missingVariables: [],
      hasInvalidUrl: true,
    });

    const result = client.getClient();
    expect(result).toEqual({
      ok: false,
      error: {
        code: 'INVALID_CONFIG',
        retryable: false,
      },
    });
  });

  it('marca isConfigured como true y crea cliente reutilizable con credenciales públicas válidas', () => {
    const client = createBackendClient({
      VITE_SUPABASE_URL: 'https://example.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'public-anon-key-sample',
    });

    expect(client.isConfigured).toBe(true);
    expect(client.getReadiness()).toEqual({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    });

    const firstResult = client.getClient();
    const secondResult = client.getClient();

    expect(firstResult.ok).toBe(true);
    expect(secondResult.ok).toBe(true);
    if (firstResult.ok && secondResult.ok) {
      expect(firstResult.data).toBe(secondResult.data);
    }
  });

  it('lee únicamente VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY e ignora otras claves', () => {
    const envWithExtraKeys = {
      VITE_SUPABASE_URL: 'https://example.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'public-anon-key-sample',
      OTHER_PRIVATE_KEY: 'should-never-be-read',
    } as SupabaseEnvSource;

    const config = readSupabaseConfig(envWithExtraKeys);

    expect(config).toEqual({
      isConfigured: true,
      url: 'https://example.supabase.co',
      anonKey: 'public-anon-key-sample',
      missingVariables: [],
      hasInvalidUrl: false,
    });
    expect(Object.keys(config)).not.toContain('OTHER_PRIVATE_KEY');
  });
});
