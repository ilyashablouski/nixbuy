import nextPlugin from "@next/eslint-plugin"; // 👈 Импортируем ESLint-плагин Next.js
import importPlugin from "eslint-plugin-import";
import unusedImportsPlugin from "eslint-plugin-unused-imports";

export default [
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.js"],
    ignores: ["node_modules", ".next", "dist", "build"],
    plugins: {
      "@next/next": nextPlugin, // 👈 Добавляем Next.js ESLint-плагин
      import: importPlugin,
      "unused-imports": unusedImportsPlugin,
    },
    rules: {
      "prettier/prettier": "error",
      "import/order": [
        "error",
        {
          groups: [
            ["builtin", "external"],
            ["internal", "parent", "sibling", "index"],
            ["type"],
            ["unknown"],
            ["object"],
          ],
          pathGroups: [
            { pattern: "**/*.png", group: "unknown", position: "before" },
            { pattern: "**/*.jpg", group: "unknown", position: "before" },
            { pattern: "**/*.svg", group: "unknown", position: "before" },
            { pattern: "**/*.scss", group: "object", position: "after" },
            { pattern: "**/*.css", group: "object", position: "after" },
          ],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
    },
  },
];
