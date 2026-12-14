import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypeScript from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  // Check our integration separately from the pinned upstream renderer.
  globalIgnores(['.next/**', '.yarn/**', 'node_modules/**', 'vendor/liquid-glass/**']),
])
