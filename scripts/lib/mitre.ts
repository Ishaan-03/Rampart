export const CLOUD_PLATFORMS = ["IaaS", "SaaS", "Identity Provider", "Office Suite", "Containers"];

export interface AttackTechnique {
  id: string;
  name: string;
  tactics: string[];
  platforms: string[];
  cloud: boolean;
}
export interface RetiredTechnique {
  id: string;
  name: string;
  reason: "revoked" | "deprecated";
  replacedBy?: string;
}
export interface AttackData {
  version: string;
  modified: string;
  techniques: AttackTechnique[];
  retired: RetiredTechnique[];
}

interface StixObject {
  type: string;
  id: string;
  name?: string;
  modified?: string;
  revoked?: boolean;
  x_mitre_deprecated?: boolean;
  x_mitre_version?: string;
  x_mitre_shortname?: string;
  x_mitre_platforms?: string[];
  kill_chain_phases?: { phase_name: string }[];
  external_references?: { source_name: string; external_id?: string }[];
  relationship_type?: string;
  source_ref?: string;
  target_ref?: string;
}

const attackId = (o: StixObject) =>
  o.external_references?.find((r) => r.source_name === "mitre-attack")?.external_id;

export function parseAttack(bundle: { objects: StixObject[] }): AttackData {
  const objects = bundle.objects;
  const collection = objects.find((o) => o.type === "x-mitre-collection");
  const tacticName = new Map(
    objects.filter((o) => o.type === "x-mitre-tactic").map((o) => [o.x_mitre_shortname, o.name ?? ""]),
  );
  const patterns = objects.filter((o) => o.type === "attack-pattern");
  const idByRef = new Map(patterns.map((o) => [o.id, attackId(o)]));
  const replacement = new Map(
    objects
      .filter((o) => o.type === "relationship" && o.relationship_type === "revoked-by")
      .map((o) => [o.source_ref, idByRef.get(o.target_ref ?? "")]),
  );

  const techniques: AttackTechnique[] = [];
  const retired: RetiredTechnique[] = [];
  for (const o of patterns) {
    const id = attackId(o);
    if (!id) continue;
    if (o.revoked || o.x_mitre_deprecated) {
      const replacedBy = replacement.get(o.id);
      retired.push({
        id,
        name: o.name ?? "",
        reason: o.revoked ? "revoked" : "deprecated",
        ...(replacedBy ? { replacedBy } : {}),
      });
      continue;
    }
    const platforms = o.x_mitre_platforms ?? [];
    techniques.push({
      id,
      name: o.name ?? "",
      tactics: (o.kill_chain_phases ?? []).map((p) => tacticName.get(p.phase_name) ?? p.phase_name),
      platforms,
      cloud: platforms.some((p) => CLOUD_PLATFORMS.includes(p)),
    });
  }
  // MITRE has reused a few IDs. An ID that is active anywhere is active.
  const active = new Set(techniques.map((t) => t.id));
  const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
  return {
    version: collection?.x_mitre_version ?? "unknown",
    modified: collection?.modified ?? "unknown",
    techniques: techniques.sort(byId),
    retired: retired.filter((t) => !active.has(t.id)).sort(byId),
  };
}

export interface D3fendTechnique {
  id: string;
  name: string;
  parent?: string;
  tactic: string;
}
export interface D3fendData {
  techniques: D3fendTechnique[];
}

interface OwlClass {
  id?: string;
  label: string;
  parents: string[];
  tactic?: string;
}

/** Reads only what Rampart needs from the Turtle source: IDs, labels, parents, tactics. */
export function parseD3fend(ttl: string): D3fendData {
  // Long strings hold blank lines and semicolons that would break block splitting.
  const clean = ttl.replace(/"""[\s\S]*?"""/g, '""');
  const classes = new Map<string, OwlClass>();
  for (const block of clean.split(/\n\s*\n/)) {
    const subject = /^:([\w.-]+)\s+a\s/m.exec(block)?.[1];
    const label = /rdfs:label "([^"]+)"/.exec(block)?.[1];
    if (!subject || !label || /owl:deprecated\s+true/.test(block)) continue;
    const sub = /rdfs:subClassOf\s+([\s\S]*?)(?:;\s*\n\s{4}[:\w]|\.\s*$)/.exec(block)?.[1] ?? "";
    const named = sub.replace(/\[[^\]]*\]/g, "");
    classes.set(subject, {
      id: /:d3fend-id "(D3-[A-Z0-9]+)"/.exec(block)?.[1],
      label,
      parents: [...named.matchAll(/:([\w.-]+)/g)].map((m) => m[1] as string),
      tactic: /:enables\s*;\s*owl:someValuesFrom\s+:(\w+)/.exec(block)?.[1] ?? /\n\s+:enables\s+:(\w+)/.exec(block)?.[1],
    });
  }

  const tacticOf = (key: string, seen = new Set<string>()): string | undefined => {
    if (seen.has(key)) return undefined;
    seen.add(key);
    const c = classes.get(key);
    if (!c) return undefined;
    if (c.tactic) return c.tactic;
    for (const p of c.parents) {
      const found = tacticOf(p, seen);
      if (found) return found;
    }
    return undefined;
  };

  const techniques: D3fendTechnique[] = [];
  for (const [key, c] of classes) {
    if (!c.id) continue;
    const parent = c.parents.map((p) => classes.get(p)?.id).find(Boolean);
    const tactic = tacticOf(key);
    // Entries with no defensive tactic (for example D3-ARMA, a statistics model) are not countermeasures.
    if (!tactic) continue;
    techniques.push({ id: c.id, name: c.label, ...(parent ? { parent } : {}), tactic });
  }
  return { techniques: techniques.sort((a, b) => a.id.localeCompare(b.id)) };
}
