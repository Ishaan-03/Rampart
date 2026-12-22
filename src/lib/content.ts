import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import attackData from "../../data/attack/techniques.json";
import defendData from "../../data/d3fend/techniques.json";

const yaml = <T>(file: string): T[] =>
  existsSync(file) ? ((parse(readFileSync(path.join(process.cwd(), file), "utf8")) ?? []) as T[]) : [];

export interface CloudName { name: string; url: string }
export interface Concept { id: string; name: string; plain: string; aws: CloudName[]; azure: CloudName[]; gcp: CloudName[]; watchOut?: string }
export interface Detour { id: string; title: string; trigger: string; do: string; dont: string; tell: string }

export interface Term { id: string; term: string; match: string[]; definition: string; analogy: string; concept?: string; source: { title: string; url: string } }

export const glossary = yaml<Term>("data/glossary.yaml");
export const concepts = yaml<Concept>("data/concepts.yaml");
export const detours = yaml<Detour>("data/detours.yaml");
export const conceptById = new Map(concepts.map((c) => [c.id, c]));
export const attackById = new Map(attackData.techniques.map((t) => [t.id, t]));
export const defendById = new Map(defendData.techniques.map((t) => [t.id, t]));

export { label } from "./label";
export const attackUrl = (id: string) => `https://attack.mitre.org/techniques/${id.replace(".", "/")}/`;
export const minutes = (words: number) => Math.max(1, Math.round(words / 220));
