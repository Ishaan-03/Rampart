import { describe, expect, it } from "vitest";
import { parseAttack, parseD3fend } from "../../scripts/lib/mitre";

const ref = (id: string) => [{ source_name: "mitre-attack", external_id: id }];

describe("parseAttack", () => {
  const data = parseAttack({
    objects: [
      { type: "x-mitre-tactic", id: "t", name: "Stealth", x_mitre_shortname: "stealth" },
      { type: "attack-pattern", id: "a1", name: "Old", revoked: true, external_references: ref("T1000") },
      {
        type: "attack-pattern", id: "a2", name: "New", external_references: ref("T2000"),
        x_mitre_platforms: ["IaaS"], kill_chain_phases: [{ phase_name: "stealth" }],
      },
      { type: "relationship", id: "r", relationship_type: "revoked-by", source_ref: "a1", target_ref: "a2" },
    ],
  });
  it("keeps active techniques with tactic names and the cloud flag", () => {
    expect(data.techniques).toEqual([
      { id: "T2000", name: "New", tactics: ["Stealth"], platforms: ["IaaS"], cloud: true },
    ]);
  });
  it("records what replaced a revoked technique", () => {
    expect(data.retired).toEqual([{ id: "T1000", name: "Old", reason: "revoked", replacedBy: "T2000" }]);
  });
});

describe("parseD3fend", () => {
  const ttl = `
:Harden a owl:Class ;
    rdfs:label "Harden" .

:Auth a owl:Class ;
    rdfs:label "Authentication" ;
    rdfs:subClassOf :Technique,
        [ a owl:Restriction ;
            owl:onProperty :enables ;
            owl:someValuesFrom :Harden ] ;
    :d3fend-id "D3-AU" .

:Mfa a owl:Class ;
    rdfs:label "MFA" ;
    rdfs:subClassOf :Auth ;
    :d3fend-id "D3-MFA" ;
    :kb-article """## Text

:Fake a owl:Class ; :d3fend-id "D3-FAKE" """ .

:Stats a owl:Class ;
    rdfs:label "Stats" ;
    :d3fend-id "D3-STAT" .
`;
  it("inherits tactics, ignores long text and drops entries without a tactic", () => {
    expect(parseD3fend(ttl).techniques).toEqual([
      { id: "D3-AU", name: "Authentication", tactic: "Harden" },
      { id: "D3-MFA", name: "MFA", parent: "D3-AU", tactic: "Harden" },
    ]);
  });
});
