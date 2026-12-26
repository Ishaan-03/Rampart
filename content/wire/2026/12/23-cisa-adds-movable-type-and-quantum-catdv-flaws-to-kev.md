---
title: CISA lists exploited flaws in Movable Type and Quantum CatDV Server
firstSeen: 2026-12-26T12:00:00.000Z
published: 2026-12-23T12:00:00.000Z
trust: official
stage: confirmed
relevance: 5
role:
  - cloud-security
  - devsecops
theme:
  - edge-devices
concept:
  - detect.threat
cves:
  - CVE-2026-125615
  - CVE-2026-144980
  - CVE-2026-156441
  - CVE-2026-156442
kev: true
summary: On December 23 CISA added four flaws to its Known Exploited Vulnerabilities catalog, citing active exploitation. Two are in Six Apart Movable Type, a command injection flaw and an information-leak flaw. Two are in Quantum CatDV Server, a missing-authentication flaw and an SQL injection flaw. The alert lists no due date.
whyItMatters: Missing authentication and command injection on a server facing the internet can give an attacker control of it.
whatToDo:
  - "Check whether you run Movable Type or Quantum CatDV Server, and apply the vendors' fixes."
  - "If either was reachable from the internet before patching, review it for signs of compromise."
sources:
  - id: s1
    title: CISA Adds Four Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/23/cisa-adds-four-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-23
    supports:
      - summary
      - whatToDo
story: cisa-adds-movable-type-and-quantum-catdv-flaws-to-kev
updates: []
---
