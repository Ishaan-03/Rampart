---
title: CISA lists ten exploited flaws in Mitel MiCollab and Acronis Backup
firstSeen: 2026-12-23T10:00:00.000Z
published: 2026-12-18T12:00:00.000Z
trust: official
stage: confirmed
relevance: 6
role:
  - cloud-security
  - devsecops
theme:
  - edge-devices
concept:
  - posture.cspm
  - detect.threat
cves:
  - CVE-2026-146857
  - CVE-2026-146859
  - CVE-2026-146868
  - CVE-2026-146879
  - CVE-2026-146888
  - CVE-2026-152070
  - CVE-2026-152079
  - CVE-2026-155111
  - CVE-2026-155112
  - CVE-2026-155117
kev: true
summary: On December 18 CISA added ten flaws to its Known Exploited Vulnerabilities catalog, citing evidence of active exploitation. Eight are in Mitel MiCollab or MiVoice (SQL injection, command injection, file upload, hard-coded credentials, privilege escalation). Two are in Acronis Backup (improper authorization and command injection). Federal agencies must follow BOD 26-04, and CISA urges everyone to prioritise KEV entries.
whyItMatters: Collaboration and backup servers hold wide access, so exploited flaws there are a fast path to your data.
whatToDo:
  - "Check whether you run Mitel MiCollab, MiVoice or Acronis Backup, and apply the vendors' fixes."
  - "If they were exposed to the internet before patching, check for signs of compromise."
sources:
  - id: s1
    title: CISA Adds 10 Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/18/cisa-adds-10-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-18
    supports:
      - summary
      - whatToDo
story: cisa-adds-mitel-micollab-and-acronis-backup-flaws-to-kev
---
