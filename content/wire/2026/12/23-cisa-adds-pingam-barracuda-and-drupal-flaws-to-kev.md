---
title: CISA lists exploited flaws in Ping Identity PingAM, Barracuda ESG and Drupal
firstSeen: 2026-12-23T12:00:00.000Z
published: 2026-12-17T12:00:00.000Z
trust: official
stage: confirmed
relevance: 6
role:
  - iam
  - cloud-security
theme:
  - identity
  - edge-devices
concept:
  - detect.threat
  - posture.cspm
cves:
  - CVE-2026-133146
  - CVE-2026-151754
  - CVE-2026-154269
kev: true
summary: On December 17 CISA added three flaws to its Known Exploited Vulnerabilities catalog, citing active exploitation. They are an input-filtering flaw in Ping Identity PingAM, an OS command injection in Barracuda Email Security Gateway, and a missing authorization flaw in Drupal Core. CISA urges all organisations to prioritise KEV entries.
whyItMatters: PingAM is a sign-in system, so an exploited flaw there can open many other apps.
whatToDo:
  - "Check whether you run PingAM, Barracuda Email Security Gateway or Drupal, and apply the vendors' fixes."
  - "If they were exposed to the internet before patching, check for signs of compromise."
sources:
  - id: s1
    title: CISA Adds Three Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/17/cisa-adds-three-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-17
    supports:
      - summary
      - whatToDo
story: cisa-adds-pingam-barracuda-and-drupal-flaws-to-kev
---
