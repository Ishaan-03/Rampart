---
title: AWS says AI attack frameworks like ARTEX still win through exposed keys and old flaws
firstSeen: 2026-12-22T23:22:59.467Z
published: 2026-12-19T00:58:28.000Z
trust: official
stage: confirmed
relevance: 9
role:
  - cloud-security
  - iam
theme:
  - ai-workloads
  - identity
concept:
  - identity.workload-role
  - compute.metadata
  - detect.threat
cves: []
kev: false
summary: AWS says agentic offensive frameworks such as ARTEX use known techniques, but faster and for longer. In incidents its response team has handled since August 2026, agents got in mostly through exposed long-lived access keys (nearly half), instance metadata credentials (about a third, where IMDSv1 was allowed) and unpatched internet-facing apps. AWS advises closing those doors and correlating weak signals, for example with GuardDuty Extended Threat Detection.
whyItMatters: Basic hygiene (no long-lived keys, IMDSv2, patched edge apps) removes most of the speed an AI attacker gains.
whatToDo:
  - "Find and retire long-lived IAM user keys, especially any in public repositories or images."
  - "Require IMDSv2 on EC2 instances."
  - "Patch or remove internet-facing CI/CD servers, developer tools and CMS software."
sources:
  - id: s1
    title: How to detect and defend against ARTEX AI agent activity in your AWS environment
    url: https://aws.amazon.com/blogs/security/how-to-detect-and-defend-against-artex-ai-agent-activity-in-your-aws-environment
    publisher: AWS Security Blog
    tier: T1
    published: 2026-12-19T00:58:28.000Z
    supports:
      - summary
      - whatToDo
story: how-to-detect-and-defend-against-artex-ai-agent-activity-in-your-aws-e
---
