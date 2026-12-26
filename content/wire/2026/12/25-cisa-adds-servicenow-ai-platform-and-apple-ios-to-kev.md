---
title: CISA lists exploited flaws in ServiceNow AI Platform and Apple iOS and iPadOS
firstSeen: 2026-12-25T12:00:00.000Z
published: 2026-12-22T12:00:00.000Z
trust: official
stage: confirmed
relevance: 6
role:
  - cloud-security
  - devsecops
theme:
  - saas-oauth
  - edge-devices
concept:
  - detect.threat
  - posture.cspm
cves:
  - CVE-2026-138442
  - CVE-2026-145459
kev: true
summary: On December 22 CISA added two flaws to its Known Exploited Vulnerabilities catalog, citing active exploitation. One is an unsafe reflection flaw in ServiceNow AI Platform. The other is an SQL injection flaw in Apple iOS and iPadOS. The alert gives no separate due date in its text.
whyItMatters: ServiceNow often holds tickets, workflows and links to other systems, so a hijacked instance can reach far.
whatToDo:
  - "Check whether you run ServiceNow AI Platform or managed Apple devices, and apply the vendors' fixes."
  - "If a ServiceNow instance was exposed before patching, review it for signs of compromise."
sources:
  - id: s1
    title: CISA Adds Two Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/22/cisa-adds-two-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-22
    supports:
      - summary
      - whatToDo
story: cisa-adds-servicenow-ai-platform-and-apple-ios-to-kev
updates:
  - date: 2026-12-26
    note: BleepingComputer reports that ServiceNow warned customers to patch the critical AI Platform zero-day, which attackers have used in the wild. SecurityWeek adds that it is a sandbox escape that could let a remote, unauthenticated attacker run code. Rampart read only the outlets' summaries, as both pages refused to open.
---
