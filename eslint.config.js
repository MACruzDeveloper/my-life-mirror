import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // DEV-01: las herramientas de desarrollo (agente, MCP) no entran en el producto.
    files: ['api/**/*.ts', 'src/**/ui/**/*.{ts,tsx}', 'src/modules/*/{domain,application,infrastructure}/**/*.ts', 'src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: '(^|/)devtools(/|$)', message: 'src/devtools/ es solo para el ordenador del autor (DEV-01).' }] }],
    },
  },
])
