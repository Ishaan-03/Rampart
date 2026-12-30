---
title: CISA lists exploited flaws in GLPI, a GLPI plugin, CAREL boss and Nu.Validator
published: 2026-12-29T12:00:00.000Z
firstSeen: 2026-12-30T12:00:00.000Z
trust: official
stage: confirmed
relevance: 6
top: false
role:
  - cloud-security
  - devsecops
theme:
  - edge-devices
  - identity
concept:
  - detect.threat
  - posture.cspm
cves:
  - CVE-2020-15175
  - CVE-2026-52728
  - CVE-2026-149358
  - CVE-2026-161211
kev: true
summary: On December 29 CISA added four flaws to its Known Exploited Vulnerabilities catalog, citing active exploitation. Two touch GLPI, an IT asset and help-desk tool. One is in the GenericObject plugin for GLPI, and one is in the main product. The others are weak default credentials in CAREL boss Supervisors and a code generation flaw in Nu.Validator. The CISA page gives no due date. Rampart's KEV data shows January 1, 2027 for federal agencies.
whyItMatters: Help-desk and building-control tools often hold a map of your network and many passwords. A flaw known to be used in attacks should be treated as a door that is already being tried.
whatToDo:
  - "Check whether you run GLPI, the GenericObject plugin, CAREL boss Supervisors or Nu.Validator, and apply the vendor fixes."
  - "If a GLPI server is reachable from the internet, restrict it first, then look for unknown accounts or changed files."
  - "Replace any default or weak password on CAREL boss Supervisors."
sources:
  - id: s1
    title: CISA Adds Four Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/29/cisa-adds-four-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-29
    supports:
      - summary
      - whatToDo
story: cisa-adds-glpi-carel-and-nu-validator-flaws-to-kev
updates: []
---
