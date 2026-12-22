/** Writes a small, clearly fictional site to .fixture/ so browser tests never depend on real content. */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { stringify } from "yaml";
import { CASE_SECTIONS, PLAYBOOK_SECTIONS } from "../../scripts/lib/rules";

const root = ".fixture";
const put = (file: string, text: string) => {
  const full = path.join(root, "content", file);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, text);
};
const page = (data: object, body: string) => `---\n${stringify(data)}---\n\n${body}\n`;
rmSync(root, { recursive: true, force: true });
for (const d of ["cases", "playbooks", "wire", "digests"]) mkdirSync(path.join(root, "content", d), { recursive: true });

const sources = [1, 2, 3, 4].map((n) => ({
  id: `s${n}`, title: `Fictional report ${n}`, url: `https://www.example.com/report-${n}`, publisher: "Example publisher",
  tier: (["T1", "T2", "T3", "primary-doc"] as const)[n - 1], published: "2024-03-01", supports: ["story"],
}));
const tags = { role: ["cloud-security", "iam"], theme: ["identity"], concept: ["identity.workload-role", "logging.audit-trail"], attack: ["T1530"], defend: ["D3-MFA"], csf: ["PR", "DE"] };
const explainBack = { prompt: "Explain why this fictional breach happened.", reference: "The role was too broad.", rubric: ["Names the role", "Names the gap", "Names the fix", "Uses plain words"] };

const extras: Record<string, string> = {
  "The estate before the breach": `<Diagram name="before" title="The estate before the breach" inferred>\n\n1. The web server uses a role.\n2. The role reads the data store.\n\n</Diagram>\n\n| Component | Job | Confidence |\n|---|---|---|\n| Web server | Serves pages | <Confidence level="confirmed" /> |\n| Role | Reads data | <Confidence level="inferred" /> |\n| Feed | Sends updates | <Confidence level="reported" /> |\n| Claim | Is contested | <Confidence level="disputed" /> |`,
  "Detection engineering": `<Evidence caption="Example query, adapt to your log schema">\n\n\`\`\`sql\nSELECT eventname, useridentity.arn FROM cloudtrail_logs WHERE eventname = 'GetObject' AND eventtime > '2024-01-01T00:00:00Z' LIMIT 50;\n\`\`\`\n\n</Evidence>\n\nA long name must fit on a phone: \`UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS\`.`,
  "Root cause analysis": `<GoDeeper title="The five whys">\n\nThe role could read every bucket, because nobody owned it.\n\n</GoDeeper>`,
};
put("cases/fictional-breach/index.mdx", page({
  title: "Fictional breach: a role that could read everything", summary: "A made-up case used only by automated tests.", org: "Example Corp", sector: "tech", region: "eu",
  incident: { firstAccess: "2024-01-02", detected: "2024-02-03", disclosed: "2024-03-01" }, discoveredBy: "internal", platforms: ["AWS"], ...tags, confidence: "partly-inferred",
  layers: (["held", "failed", "absent", "bypassed", "not-monitored"] as const).map((outcome, i) => ({ layer: ["identity", "network", "data", "logging", "detection"][i], outcome, why: "A fictional reason.", sources: ["s1"] })),
  rewind: [0, 1].map((n) => ({ situation: `Fictional log ${n + 1} appears. What do you do?`, choices: ["Check who owns the role", "Ignore it", "Delete the logs"], best: 0, feedback: "Ownership comes first." })),
  explainBack, playbooks: ["fictional-role-review", "second-playbook"], lastVerified: "2024-04-01", sources, status: "published",
}, CASE_SECTIONS.map((t) => `## ${t}\n\n<Simple>\n\nThink of a hotel master key left at the front desk.\n\n</Simple>\n\nThe team ran a small web service [s1]. Its role could read every store [s2, s3].\n\n${extras[t] ?? ""}`).join("\n\n")));

put("playbooks/fictional-role-review/index.mdx", page({
  code: "CS5", title: "Review a fictional role", summary: "A made-up playbook used only by automated tests.", trigger: "Your manager asks for a review.", difficulty: "intern-ready", timeBox: "2 hours", risk: "changes-production",
  tools: ["AWS CLI"], access: ["Read-only role"], ...tags, cases: ["fictional-breach"], interview: { question: "Tell me how you would review a role.", answer: "Start with scope." }, explainBack, lastVerified: "2024-04-01", sources, status: "published",
}, PLAYBOOK_SECTIONS.map((t) => `## ${t}\n\n<Simple>\n\nLike checking which doors a key opens.\n\n</Simple>\n\nWrite down what you see [s1].\n\n${t === "The map" ? '<Diagram name="map" title="Decision map" />' : t === "Steps" ? '<Step id="ask-scope" title="Ask for the scope" time="10 min">\n\nAsk which account is in scope.\n\n</Step>\n\n<Step id="trim-role" title="Trim the role" time="30 min" changesState>\n\nRemove what is unused.\n\n<Rollback>\n\nPut the old policy version back.\n\n</Rollback>\n\n</Step>' : ""}`).join("\n\n")));
const question = (n: number) => ({ id: `q${n}`, question: `Fictional question ${n}?`, section: "Steps", options: [{ text: "Right answer", correct: true, why: "It matches the page." }, { text: "Wrong answer", why: "The page says otherwise." }, { text: "Other answer", why: "Not in the page." }] });
for (const dir of ["cases/fictional-breach", "playbooks/fictional-role-review"]) {
  put(`${dir}/quiz.yaml`, stringify({ questions: [1, 2, 3, 4, 5].map(question) }));
  put(`${dir}/cards.yaml`, stringify({ cards: [1, 2, 3, 4, 5].map((n) => ({ id: `c${n}`, front: `Fictional front ${n}`, back: `Fictional back ${n}`, section: "Steps" })) }));
}
put("playbooks/fictional-role-review/graph.yaml", stringify({
  id: "cs5-fictional-role-review",
  nodes: [{ id: "ask", type: "step", step: "ask-scope" }, { id: "used", type: "decision", label: "Is the access used?" }, { id: "stop", type: "stop", label: "Ask the owner" }, { id: "trim", type: "step", step: "trim-role" }, { id: "done", type: "done" }],
  edges: [{ from: "ask", to: "used" }, { from: "used", to: "stop", when: "yes" }, { from: "used", to: "trim", when: "no" }, { from: "trim", to: "done" }],
  drill: { wrong_moves: [{ at: "ask", move: "Delete the role now", feedback: "You do not know what uses it." }] },
}));
put("cases/fictional-breach/diagrams/before.mmd", 'flowchart LR\n  U["1. Attacker"]:::attacker --> W\n  subgraph VPC["Trust boundary: production"]\n    W["2. Web server ⊗"]:::fail --> R["Broad role"]:::inferred\n  end\n  R --> B[("Data store")]\n');
cpSync("src/styles/tokens.css", path.join(root, "src/styles/tokens.css"));

const story = (over: object, body = "") => page({
  title: "Fictional vendor fixes a login flaw", firstSeen: "2024-03-01T06:00:00Z", published: "2024-03-01T06:00:00Z", trust: "official", relevance: 7,
  role: ["cloud-security"], theme: ["identity"], concept: ["identity.workload-role"], cves: ["CVE-2024-0001"], kev: true, summary: "A made-up story used only by automated tests.",
  whyItMatters: "Because tests need a story.", whatToDo: ["Update the product."], sources: [sources[0]], story: "fictional-login-flaw", ...over,
}, body);
put("wire/2024/03/01-fictional-login-flaw.md", story({ top: true, updates: [{ date: "2024-03-02", note: "The vendor added a second fix." }] }, "Body text with **bold** words."));
put("wire/2024/03/02-fictional-dispute.md", story({ title: "Two fictional accounts disagree", trust: "disputed", stage: "developing", cves: [], kev: false, story: "fictional-dispute", corrections: [{ date: "2024-03-03", note: "An earlier version had the wrong date." }] }));
put("digests/2024-w09.md", page({ week: "2024-w09", published: "2024-03-03", stories: ["fictional-login-flaw", "fictional-dispute"], kevCount: 1, trend: "A quiet fictional week.", questions: [1, 2, 3, 4, 5].map((n) => ({ ...question(n), section: "fictional-login-flaw" })) }, ""));
