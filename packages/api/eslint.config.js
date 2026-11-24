import baseConfig from "@opdex/eslint/base"

/** @type {import('@opdex/eslint').Config} */
export default [
  ...baseConfig,
  {
    rules: {
      // TypeScript already checks undefined identifiers (incl. ambient types).
      "no-undef": "off",
    },
  },
]
