const NAMES: Record<string, string> = {
  iam: "IAM", devsecops: "DevSecOps", "ci-cd": "CI/CD", "saas-oauth": "SaaS and OAuth", "ai-workloads": "AI workloads",
  eu: "EU", us: "US", "cloud-platform": "Cloud platform",
};
export const label = (id: string) => NAMES[id] ?? id.replace(/[-.]/g, " ").replace(/^./, (c) => c.toUpperCase());
