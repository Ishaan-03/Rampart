---
title: Elastic shows how to spot AI agent abuse from NVIDIA OpenShell audit logs
firstSeen: 2026-12-26T14:00:00.000Z
published: 2026-12-22T15:20:07.000Z
trust: research
stage: confirmed
relevance: 6
top: false
role:
  - cloud-security
  - devsecops
theme:
  - ai-workloads
concept:
  - detect.threat
  - posture.cspm
cves: []
kev: false
summary: Elastic Security Labs describes a lab where a sandboxed AI agent made an allowed read to the GitHub API and then tried a write that OpenShell blocked. Elastic says its integration collects the OpenShell audit trail and ships 11 detection rules for signs of agent abuse, such as odd outbound traffic and blocked writes. It notes the blocked-write rule only fires when an endpoint is set to enforce, not the default audit mode. The integration is a technical preview.
whyItMatters: An AI agent can be steered by text it reads, so its actions need the same logging as any other account. Policy in audit mode records a violation but still lets it through.
whatToDo:
  - "If you run agents in sandboxes, confirm whether network rules are in enforce or audit mode."
  - "Send the sandbox audit logs to your SIEM and watch for blocked writes and unexpected outbound connections."
  - "Treat the integration as a preview and test it before you rely on it."
sources:
  - id: s1
    title: Hunting AI agent abuse with NVIDIA OpenShell and Elastic Security
    url: https://www.elastic.co/security-labs/threat-command/nvidia-openshell-ai-agent-abuse
    publisher: Elastic Security Labs
    tier: T3
    published: 2026-12-22
    supports:
      - summary
      - whatToDo
story: elastic-detections-for-ai-agent-abuse-in-nvidia-openshell
updates: []
---
