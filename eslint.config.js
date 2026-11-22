import fs from 'node:fs'
import path from 'node:path'
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const featuresDir = path.resolve(import.meta.dirname, 'src/features')
const featureNames = fs.existsSync(featuresDir)
  ? fs
      .readdirSync(featuresDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : []

const crossFeatureRules = featureNames.map((featureName) => {
  const otherFeaturePatterns = featureNames
    .filter((other) => other !== featureName)
    .map((other) => `@/features/${other}/**`)

  return {
    files: [`src/features/${featureName}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...otherFeaturePatterns.map((group) => ({
              group: [group, group.replace('/**', '')],
              message:
                'Кросс-фичевые импорты запрещены (Bulletproof React). Выносите общую логику в @/components, @/hooks или @/stores.',
            })),
            {
              group: [
                '@/components/ui/dialog',
                '@/components/ui/sheet',
                '@/components/ui/table',
              ],
              message:
                'Используйте готовые shared-примитивы (FormModal, FormDrawer, DataTable, ColumnActions, Popconfirm) из @/components вместо сырых UI-компонентов.',
            },
          ],
        },
      ],
    },
  }
})

export default defineConfig([
  globalIgnores(['dist', 'src/lib/api/generated']),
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
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  ...crossFeatureRules,
  {
    files: ['src/app/routes/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/components/ui/dialog',
                '@/components/ui/sheet',
                '@/components/ui/table',
              ],
              message:
                'В роутах используйте PageHeader, DataTable, FormModal и FormDrawer из @/components.',
            },
          ],
        },
      ],
    },
  },
])
