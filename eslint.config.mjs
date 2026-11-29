import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    ".cloudflare/**",
    ".wrangler/**",
    "build/**",
    "next-env.d.ts",
    // Traces contêm dependências empacotadas que não pertencem ao código-fonte.
    "test-results/**",
    "playwright-report/**",
    ".playwright-mcp/**",
  ]),
])

export default eslintConfig
