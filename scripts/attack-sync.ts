/**
 * Regenerates the ATT&CK and D3FEND ID subsets used by the validator.
 * Plain code, no Claude. Pass local copies with --attack <file> --d3fend <file>.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parseAttack, parseD3fend } from "./lib/mitre";

const ATTACK_URL =
  "https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack.json";
const D3FEND_URL =
  "https://raw.githubusercontent.com/d3fend/d3fend-ontology/develop/src/ontology/d3fend-protege.ttl";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function load(file: string | undefined, url: string): Promise<string> {
  if (file) return readFile(file, "utf8");
  const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

const [attackRaw, d3fendRaw] = await Promise.all([
  load(arg("attack"), ATTACK_URL),
  load(arg("d3fend"), D3FEND_URL),
]);

const attack = parseAttack(JSON.parse(attackRaw));
const d3fend = parseD3fend(d3fendRaw);

// A parser that silently finds little would make the validator reject good pages.
if (attack.techniques.length < 500) throw new Error(`Only ${attack.techniques.length} ATT&CK techniques parsed`);
if (d3fend.techniques.length < 150) throw new Error(`Only ${d3fend.techniques.length} D3FEND techniques parsed`);

await mkdir("data/attack", { recursive: true });
await mkdir("data/d3fend", { recursive: true });
await writeFile("data/attack/techniques.json", JSON.stringify(attack, null, 1) + "\n");
await writeFile("data/d3fend/techniques.json", JSON.stringify(d3fend, null, 1) + "\n");

console.log(
  `ATT&CK ${attack.version}: ${attack.techniques.length} active, ${attack.retired.length} retired, ` +
    `${attack.techniques.filter((t) => t.cloud).length} on cloud platforms`,
);
console.log(`D3FEND: ${d3fend.techniques.length} techniques`);
