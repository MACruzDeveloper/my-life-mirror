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
  {
    // RNF-10: la interfaz nunca enseña el texto de error del servidor (va en un idioma fijo), siempre uno traducido.
    files: ['src/**/ui/**/*.{ts,tsx}', 'src/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', { selector: "LogicalExpression[operator=/^(\\?\\?|\\|\\|)$/] > MemberExpression.left[property.name='error']", message: 'No enseñes el texto del servidor: usa apiErrorMessage (shared/ui/api), que lo traduce por su code (RNF-10).' },
        // Un `//` o `/* */` suelto entre etiquetas JSX no es un comentario: React lo pinta como texto (pasó en «Tu equilibrio»).
        { selector: 'JSXText[value=/^\\s*(\\/\\/|\\/\\*)/m]', message: 'Esto se verá como texto: dentro de JSX, los comentarios van entre llaves, {/* así */}.' },
      ],
    },
  },
])
