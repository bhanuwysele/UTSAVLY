import ts from "typescript-eslint";
export default [
  {
    ignores: [
      ".venv/**",
      ".cache/**",
      ".agents/**",
      ".{agent,cursor,devin,gemini}/skills/impeccable/**",
      "graft/**",
      "**/dist/**",
      "**/.expo/**",
      "coverage/**",
    ],
  },
  ...ts.configs.recommended,
];
