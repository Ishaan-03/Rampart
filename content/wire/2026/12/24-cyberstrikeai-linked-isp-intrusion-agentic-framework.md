---
title: AI attack framework CyberStrikeAI linked to an ISP intrusion with web shells in minutes
firstSeen: 2026-12-24T12:00:00.000Z
published: 2026-12-21T16:48:41.000Z
trust: research
stage: confirmed
relevance: 6
top: false
role:
  - cloud-security
  - devsecops
theme:
  - ai-workloads
  - edge-devices
concept:
  - detect.threat
  - secrets.store
cves: []
kev: false
summary: Microsoft says it linked infrastructure running a CyberStrikeAI console to an intrusion at an internet service provider. The actor used a public PHP application, took database credentials from config files, and placed web shells on three more servers within 13 minutes of its first observed command. Microsoft could not confirm which actions ran through the framework. Its advice is to cut exposure and guard credentials, because the techniques themselves are familiar.
whyItMatters: Automated attack tools shorten the time between first access and spread. Manual response alone may be too slow, so the basics have to be in place before the day it happens.
whatToDo:
  - "Keep a current inventory of internet-facing apps and remove services you do not need."
  - "Keep secrets out of code and config files. Use a vault or managed identities, and rotate after any compromise."
  - "Alert when a web or application process starts a shell, and limit outbound traffic to approved destinations."
  - "Watch for new SSH keys, cron jobs and web shells on servers."
sources:
  - id: s1
    title: "Beyond ARTEX: What CyberStrikeAI teaches defenders about agentic offensive frameworks"
    url: https://www.microsoft.com/en-us/security/blog/2026/12/21/beyond-artex-what-cyberstrikeai-teaches-defenders-about-agentic-offensive-frameworks
    publisher: Microsoft Security Blog
    tier: T3
    published: 2026-12-21
    supports:
      - summary
      - whatToDo
story: cyberstrikeai-linked-isp-intrusion-agentic-framework
updates:
  - { date: 2026-12-29, note: "Elastic published a follow-up on its own AWS case, which also involved CyberStrikeAI. It found three related hosts and says only one appeared in its AWS logs, so the rest is inferred. It advises hunting behaviour, such as bursts of instance user-data reads, because the hosts and indicators change fast. Source: Elastic Security Labs." }
---
