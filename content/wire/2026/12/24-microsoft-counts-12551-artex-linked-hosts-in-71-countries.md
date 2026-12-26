---
title: "Microsoft finds 12,551 hosts that may belong to the ARTEX attack framework"
firstSeen: 2026-12-24T12:00:00.000Z
published: 2026-12-22T02:00:00.000Z
trust: research
stage: confirmed
relevance: 7
top: false
role:
  - cloud-security
  - devsecops
theme:
  - ai-workloads
  - supply-chain
concept:
  - detect.threat
  - logging.audit-trail
cves: []
kev: false
summary: Microsoft says that between October 1 and December 21, 2026 it found 12,551 public hosts possibly linked to ARTEX and its variants in 71 countries. It says this shows where the hosting is, not how many attacks or victims there are. It also assesses that an agentic framework, possibly an ARTEX derivative, may have been used in an early-December software supply chain attack that revised credential-collection scripts quickly.
whyItMatters: Changing indicators go stale fast. Microsoft says the repeated, adapting activity still leaves patterns that defenders can detect.
whatToDo:
  - "Check exposure first: which of your internet-facing web apps are unpatched, especially ASP.NET and IIS."
  - "Base detections on behaviour, such as repeated script runs and changes, not only on indicator lists."
  - "Be ready to find and replace compromised service principal credentials quickly."
corrections:
  - { date: 2026-12-26, note: "The title said that the hosts are tied to ARTEX. Microsoft says potentially associated, so the title now says may belong." }
sources:
  - id: s1
    title: "Meeting the pace of AI-powered attacks: New agentic defenses against ARTEX"
    url: https://www.microsoft.com/en-us/security/blog/2026/12/21/meeting-the-pace-of-ai-powered-attacks-new-agentic-defenses-against-artex
    publisher: Microsoft Security Blog
    tier: T3
    published: 2026-12-22
    supports:
      - summary
      - whatToDo
story: microsoft-counts-12551-artex-linked-hosts-in-71-countries
updates: []
---
