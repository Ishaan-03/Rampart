/** Gate 1: fails the build on structural or sourcing errors (docs/SPEC.md, section 14). */
import { validateSite } from "./lib/validate-site";

const issues = validateSite();
for (const i of issues) console.log(`${i.level === "error" ? "ERROR" : "warn "} ${i.file} [${i.rule}] ${i.message}`);
const errors = issues.filter((i) => i.level === "error").length;
console.log(`${errors} errors, ${issues.length - errors} warnings`);
process.exit(errors ? 1 : 0);
