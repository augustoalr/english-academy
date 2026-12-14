import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'coverage/**', 'node_modules/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ['src/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message:
                'La capa src/ui no puede importar @supabase/supabase-js directamente. Usa el wrapper en src/services/.',
            },
          ],
          patterns: [
            {
              group: ['@supabase/*'],
              message:
                'La capa src/ui no puede importar módulos de @supabase/* directamente. Usa src/services/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message:
                'La capa src/domain es lógica pura y no puede importar React.',
            },
            {
              name: 'react-dom',
              message:
                'La capa src/domain es lógica pura y no puede importar react-dom.',
            },
            {
              name: '@supabase/supabase-js',
              message:
                'La capa src/domain es lógica pura y no puede importar @supabase/supabase-js.',
            },
          ],
          patterns: [
            {
              group: [
                'react/*',
                'react-dom/*',
                '@supabase/*',
                '../ui',
                '../ui/*',
                '../../ui',
                '../../ui/*',
                '**/src/ui/**',
              ],
              message:
                'La capa src/domain no puede depender de React, Supabase ni de la capa src/ui.',
            },
          ],
        },
      ],
    },
  },
);
