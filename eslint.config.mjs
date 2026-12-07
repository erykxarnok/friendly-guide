import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const NO_NEXT_LINK = {
  name: "next/link",
  message:
    "Use { Link } from @/components/ui/Link: it prefetches the next page, so a tap swaps pages at once.",
};

const config = [
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    ignores: [
      "scripts/e2e-api/**",
      ".next/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      // Money code must never silently use floats; keep `any` out of money paths.
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.name='parseFloat']",
          message:
            "Do not use parseFloat for money. Keep USDC amounts as exact decimal strings or bigint base units.",
        },
      ],
    },
  },
  {
    // Every in-app link prefetches its page (pages are per-request, so a plain next/link would make each tap wait).
    files: ["app/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { paths: [NO_NEXT_LINK] }],
    },
  },
  {
    // Browser-reachable code must never import server secrets.
    files: ["components/**/*.{ts,tsx}"],
    ignores: ["components/ui/Link.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "@/lib/env", message: "Server env is server-only. Use @/lib/env.public in components." },
            NO_NEXT_LINK,
          ],
        },
      ],
    },
  },
];

export default config;
