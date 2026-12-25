import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".pw-browsers/**", ".next/**", "out/**", "node_modules/**", "next-env.d.ts", "scripts/**", "docs/**", ".claude/**", ".review/**", ".hallmark/**", "test-results/**", "playwright-report/**"]),
]);
