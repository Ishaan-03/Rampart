/**
 * Content shapes shared by Velite, the validator and the Wire scripts.
 * Rules that need other files (ATT&CK data, cross-links, citations) live in scripts/validate.ts.
 */
import { z } from "velite";

export const ROLES = ["cloud-security", "devsecops", "iam", "cloud-platform", "consulting"] as const;
export const THEME_TAGS = [
  "supply-chain", "identity", "misconfiguration", "ci-cd", "saas-oauth", "kubernetes",
  "ransomware-resilience", "edge-devices", "ai-workloads", "data-exposure", "insider",
] as const;
export const SECTORS = ["finance", "health", "public-sector", "tech", "retail", "telecom"] as const;
export const REGIONS = ["france", "eu", "us", "global"] as const;
export const CSF = ["GV", "ID", "PR", "DE", "RS", "RC"] as const;
export const OUTCOMES = ["held", "failed", "absent", "bypassed", "not-monitored"] as const;
export const TRUST = ["official", "reported", "research", "disputed", "summary-pending"] as const;

// Velite stores content as JSON, so dates are ISO strings from the start: 2024-01-31.
const day = z.coerce.date().transform((d) => d.toISOString().slice(0, 10));
const instant = z.coerce.date().transform((d) => d.toISOString());
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const conceptId = z.string().regex(/^[a-z0-9]+\.[a-z0-9-]+$/);

export const source = z.object({
  id: z.string().regex(/^s\d+$/),
  title: z.string().min(1),
  url: z.string().url().startsWith("https://"),
  publisher: z.string().min(1),
  tier: z.enum(["T1", "T2", "T3", "primary-doc"]),
  published: day.optional(),
  /** For living pages without a publication date: the day the writer read them. */
  opened: day.optional(),
  supports: z.array(z.string()).min(1),
}).refine((s) => s.published || s.opened, "needs published, or opened for a page without a date");

const tags = {
  role: z.array(z.enum(ROLES)).min(1),
  theme: z.array(z.enum(THEME_TAGS)).min(1),
  concept: z.array(conceptId).min(2),
  attack: z.array(z.string().regex(/^T\d{4}(\.\d{3})?$/)),
  defend: z.array(z.string().regex(/^D3-[A-Z0-9]+$/)),
  csf: z.array(z.enum(CSF)).min(1),
};
const explainBack = z.object({
  prompt: z.string().min(1),
  reference: z.string().min(1),
  rubric: z.array(z.string()).min(4).max(6),
});
const review = z.object({ score: z.number().min(0).max(100), date: day });
const corrections = z.array(z.object({ date: day, note: z.string() })).default([]);
const status = z.enum(["draft", "published", "parked"]);

export const caseStudy = z.object({
  title: z.string().min(1),
  summary: z.string().max(260),
  org: z.string().min(1),
  sector: z.enum(SECTORS),
  region: z.enum(REGIONS),
  incident: z.object({ firstAccess: day.optional(), detected: day.optional(), disclosed: day }),
  discoveredBy: z.enum(["internal", "third-party", "attacker-extortion", "researcher", "unknown"]),
  platforms: z.array(z.string()).min(1),
  ...tags,
  attack: tags.attack.min(1),
  defend: tags.defend.min(1),
  confidence: z.enum(["confirmed", "mostly-confirmed", "partly-inferred"]),
  layers: z
    .array(
      z.object({
        layer: z.enum(["identity", "network", "data", "logging", "detection", "response", "process", "supplier"]),
        outcome: z.enum(OUTCOMES),
        why: z.string().min(1),
        sources: z.array(z.string()).min(1),
      }),
    )
    .min(3),
  rewind: z
    .array(
      z
        .object({
          situation: z.string(),
          choices: z.array(z.string()).min(3),
          best: z.number().int().min(0),
          feedback: z.string(),
        })
        .refine((r) => r.best < r.choices.length, "best must point at one of the choices"),
    )
    .min(2),
  explainBack,
  interview: z.array(z.string()).default([]),
  playbooks: z.array(slug).min(2),
  lastVerified: day,
  sources: z.array(source).min(4),
  corrections,
  review: review.optional(),
  status,
});

export const playbook = z.object({
  code: z.string().regex(/^(CS|DS|IA|CP|CO)\d{1,2}$/),
  title: z.string().min(1),
  summary: z.string().max(260),
  trigger: z.string().min(1),
  difficulty: z.enum(["intern-ready", "needs-support"]),
  timeBox: z.string().min(1),
  risk: z.enum(["read-only", "changes-production"]),
  tools: z.array(z.string()).min(1),
  access: z.array(z.string()).min(1),
  ...tags,
  detours: z.array(slug).default([]),
  cases: z.array(slug).min(1),
  interview: z.object({ question: z.string(), answer: z.string() }),
  explainBack,
  lastVerified: day,
  sources: z.array(source).min(3),
  corrections,
  review: review.optional(),
  status,
});

export const wireItem = z.object({
  title: z.string().max(110),
  firstSeen: instant,
  published: instant,
  trust: z.enum(TRUST),
  stage: z.enum(["developing", "confirmed"]).default("confirmed"),
  relevance: z.number().min(0).max(10),
  top: z.boolean().default(false),
  role: tags.role,
  theme: tags.theme,
  concept: z.array(conceptId).min(1),
  cves: z.array(z.string().regex(/^CVE-\d{4}-\d{4,}$/)).default([]),
  kev: z.boolean().default(false),
  summary: z.string().max(600),
  whyItMatters: z.string().max(300),
  whatToDo: z.array(z.string()).default([]),
  sources: z.array(source).min(1),
  story: slug,
  updates: z.array(z.object({ date: day, note: z.string() })).default([]),
  corrections,
});

const option = z.object({ text: z.string().min(1), correct: z.boolean().default(false), why: z.string().min(1) });
const question = z.object({
  id: slug,
  question: z.string().min(1),
  section: z.string().min(1),
  options: z
    .array(option)
    .min(3)
    .max(5)
    .refine((o) => o.filter((x) => x.correct).length === 1, "exactly one option must be correct"),
});
export const quiz = z.object({ questions: z.array(question).min(5).max(8) });
export const digest = z.object({
  week: z.string().regex(/^\d{4}-w\d{2}$/),
  published: day,
  stories: z.array(slug).max(5),
  kevCount: z.number().int().min(0),
  trend: z.string().min(1),
  /** The optional five-question quiz on the week. A question's `section` is the slug of the story it is about. */
  questions: z.array(question).length(5).optional(),
});

export const cards = z.object({
  cards: z
    .array(z.object({ id: slug, front: z.string().min(1), back: z.string().min(1), section: z.string().min(1) }))
    .min(5)
    .max(12),
});

export const graph = z.object({
  id: slug,
  nodes: z
    .array(
      z.object({
        id: slug,
        type: z.enum(["step", "decision", "stop", "done"]),
        label: z.string().optional(),
        step: slug.optional(),
      }),
    )
    .min(3),
  edges: z.array(z.object({ from: slug, to: slug, when: z.string().optional() })).min(2),
  drill: z.object({
    wrong_moves: z.array(z.object({ at: slug, move: z.string(), feedback: z.string() })).min(1),
  }),
});

export type Graph = z.infer<typeof graph>;
export type Quiz = z.infer<typeof quiz>;
export type Cards = z.infer<typeof cards>;
export type CaseStudy = z.infer<typeof caseStudy>;
export type Playbook = z.infer<typeof playbook>;
export type WireItem = z.infer<typeof wireItem>;
