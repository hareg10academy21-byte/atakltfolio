import { FlatCompat } from "@eslint/eslintrc";
import { defineConfig, globalIgnores } from "eslint/config";
const compat = new FlatCompat({ baseDirectory: import.meta.dirname });
const appFiles = ["src/**/*.{js,jsx,ts,tsx}", "scripts/**/*.ts", "next.config.ts", "eslint.config.mjs", "postcss.config.mjs"];
export default defineConfig([
  ...compat.extends("next/core-web-vitals", "next/typescript").map((config) => ({ ...config, files: appFiles })),
  globalIgnores([".next/**", "legacy-manus/**", "client/**", "server/**", "shared/**", "vite.config.ts", "vite.config.ts.bak", "vitest.config.ts", "node_modules/**"]),
]);
