import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Pixel art and sprites are static files in /public; next/image optimization does not apply.
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    // The smoke test drives the API with untyped JSON fixtures; it is a test harness, not game code.
    files: ["scripts/check-game.ts"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
  globalIgnores([
    "dist/**",
    ".vinext/**",
    ".wrangler/**",
    ".sites-runtime/**",
    "outputs/**",
    "work/**",
  ]),
]);

export default eslintConfig;
