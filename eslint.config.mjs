import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "out/**", ".velite/**", "public/**", "next-env.d.ts", ".fixture/**", "test-results/**", "playwright-report/**"] },
  ...next,
  ...typescript,
  { files: ["tests/**"], rules: { "@typescript-eslint/no-explicit-any": "off" } },
];

export default config;
