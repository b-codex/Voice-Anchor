import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
    },
    rules: {
      ...eslintConfigPrettier.rules,
      // Indentation: 4 spaces
      indent: ['error', 4, { SwitchCase: 1 }],
      // Enforce semicolons
      semi: ['error', 'always'],
      // Single quotes
      quotes: ['error', 'single', { avoidEscape: true }],
      // No unused vars (TypeScript strict covers this too)
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // No explicit any
      '@typescript-eslint/no-explicit-any': 'error',
      // No empty function blocks
      '@typescript-eslint/no-empty-function': 'warn',
      // Prefer interface over type for object shapes (optional, stylistic)
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
    },
  },
];
